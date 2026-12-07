// Sincronización observable con Supabase.
// Requiere el esquema y RLS de supabase/schema.sql. Cada operación revisa
// `error`: la interfaz nunca debe afirmar que sincronizó si no fue así.

import { isUUID, mergeLogs, mergeMoods, newId, normalizeLogs, validateMoods } from './storage.js'

function ensure(result, action) {
  if (result?.error) {
    throw new Error(`No se pudo ${action}: ${result.error.message}`)
  }
  return result?.data
}

function logToRow(log, userId) {
  return {
    id: log.id,
    user_id: userId,
    situation: log.situation,
    tool: log.tool,
    before_score: log.before,
    after_score: log.after,
    completed: log.completed,
    created_at: log.createdAt || new Date().toISOString(),
    updated_at: log.updatedAt || log.createdAt || new Date().toISOString(),
  }
}

function rowToLog(row) {
  return {
    id: row.id,
    situation: row.situation,
    tool: row.tool,
    before: row.before_score,
    after: row.after_score,
    completed: row.completed !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
    syncStatus: 'synced',
  }
}

// Sube pausas pendientes (o todas) y devuelve la lista con IDs UUID
// estables y estado de sincronización actualizado.
export async function uploadLogs(supabase, userId, logs) {
  const prepared = (normalizeLogs(logs) || []).map((log) =>
    isUUID(log.id) ? log : { ...log, id: newId(), syncStatus: 'pending' },
  )
  const pending = prepared.filter((log) => log.syncStatus !== 'synced')
  if (pending.length === 0) return prepared
  ensure(
    await supabase.from('sos_logs').upsert(pending.map((log) => logToRow(log, userId)), {
      onConflict: 'id',
    }),
    'subir la bitácora',
  )
  const pendingIds = new Set(pending.map((log) => log.id))
  return prepared.map((log) =>
    pendingIds.has(log.id) ? { ...log, syncStatus: 'synced' } : log,
  )
}

export async function downloadLogs(supabase, userId) {
  const data = ensure(
    await supabase
      .from('sos_logs')
      .select('id,situation,tool,before_score,after_score,completed,created_at,updated_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1000),
    'descargar la bitácora',
  )
  return normalizeLogs((data || []).map(rowToLog)) || []
}

export async function deleteCloudLogs(supabase, userId, ids) {
  const uuidIds = ids.filter(isUUID)
  if (uuidIds.length === 0) return
  ensure(
    await supabase.from('sos_logs').delete().eq('user_id', userId).in('id', uuidIds),
    'borrar pausas de la nube',
  )
}

export async function uploadMoods(supabase, userId, moods) {
  const valid = validateMoods(moods) || {}
  const rows = Object.entries(valid).map(([date, mood]) => ({
    user_id: userId,
    mood_date: date,
    mood,
    updated_at: new Date().toISOString(),
  }))
  if (rows.length === 0) return
  ensure(
    await supabase.from('user_moods').upsert(rows, { onConflict: 'user_id,mood_date' }),
    'subir el termómetro',
  )
}

export async function downloadMoods(supabase, userId) {
  const data = ensure(
    await supabase
      .from('user_moods')
      .select('mood_date,mood')
      .eq('user_id', userId)
      .order('mood_date', { ascending: false })
      .limit(1000),
    'descargar el termómetro',
  )
  const moods = {}
  for (const row of data || []) moods[row.mood_date] = row.mood
  return validateMoods(moods) || {}
}

// Sincronización completa de bitácora + termómetro.
// Devuelve datos fusionados; los borrados locales (tombstones) ganan.
export async function syncAll(supabase, userId, { logs, moods, deletedIds = [] }) {
  await deleteCloudLogs(supabase, userId, deletedIds)
  const uploaded = await uploadLogs(supabase, userId, logs)
  const cloudLogs = await downloadLogs(supabase, userId)
  const mergedLogs = mergeLogs(uploaded, cloudLogs, deletedIds)

  await uploadMoods(supabase, userId, moods)
  const cloudMoods = await downloadMoods(supabase, userId)
  const mergedMoods = mergeMoods(moods, cloudMoods).moods

  return { logs: mergedLogs, moods: mergedMoods }
}

export async function getCloudContact(supabase, userId) {
  const data = ensure(
    await supabase
      .from('user_preferences')
      .select('trusted_contact_name,trusted_contact_phone')
      .eq('user_id', userId)
      .maybeSingle(),
    'leer el contacto de confianza',
  )
  if (!data) return null
  return {
    name: data.trusted_contact_name || '',
    phone: data.trusted_contact_phone || '',
  }
}

export async function saveCloudContact(supabase, userId, contact) {
  ensure(
    await supabase.from('user_preferences').upsert(
      {
        user_id: userId,
        trusted_contact_name: contact.name,
        trusted_contact_phone: contact.phone,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    ),
    'guardar el contacto de confianza',
  )
}

export async function deleteCloudContact(supabase, userId) {
  ensure(
    await supabase.from('user_preferences').delete().eq('user_id', userId),
    'borrar el contacto de confianza de la nube',
  )
}

export async function deleteAllCloudData(supabase, userId) {
  ensure(await supabase.from('sos_logs').delete().eq('user_id', userId), 'borrar la bitácora de la nube')
  ensure(await supabase.from('user_moods').delete().eq('user_id', userId), 'borrar el termómetro de la nube')
  await deleteCloudContact(supabase, userId)
}

export async function deleteAccount(supabase, userId) {
  await deleteAllCloudData(supabase, userId)
  const { error } = await supabase.rpc('delete_my_account')
  if (error) {
    throw new Error(
      'Tus datos se borraron, pero la cuenta no pudo eliminarse automáticamente. ' +
      'Revisa que supabase/schema.sql esté aplicado o pide la baja a la administradora.',
    )
  }
}
