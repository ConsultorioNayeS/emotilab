// Persistencia local validada y separada por identidad.
// Invitada/o y cada cuenta tienen claves distintas: cerrar sesión nunca
// deja visible la bitácora de otra persona en un dispositivo compartido.

export const VALID_MOODS = ['calm', 'tired', 'saturated', 'anxious']
export const GUEST_SCOPE = 'guest'

export function todayISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isoMinusDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() - days)
  return todayISO(date)
}

export function isValidISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export function isUUID(value) {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `log-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function cleanText(value, max = 160) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function validScore(value) {
  return Number.isInteger(value) && value >= 1 && value <= 10
}

export function normalizeLog(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const situation = cleanText(raw.situation)
  const tool = cleanText(raw.tool)
  if (!situation || !tool || !validScore(raw.before) || !validScore(raw.after)) return null

  let createdAt = null
  if (raw.createdAt) {
    const parsed = new Date(raw.createdAt)
    if (Number.isNaN(parsed.getTime())) return null
    createdAt = parsed.toISOString()
  }
  let updatedAt = createdAt
  if (raw.updatedAt) {
    const parsed = new Date(raw.updatedAt)
    if (!Number.isNaN(parsed.getTime())) updatedAt = parsed.toISOString()
  }

  return {
    id: raw.id === undefined || raw.id === null || raw.id === '' ? newId() : String(raw.id),
    situation,
    tool,
    before: raw.before,
    after: raw.after,
    createdAt,
    updatedAt,
    dateLabel: cleanText(raw.dateLabel, 40) || null,
    completed: raw.completed !== false,
    demo: raw.demo === true,
    syncStatus: ['pending', 'synced', 'error'].includes(raw.syncStatus)
      ? raw.syncStatus
      : 'pending',
  }
}

export function normalizeLogs(value) {
  if (!Array.isArray(value)) return null
  const byId = new Map()
  for (const raw of value) {
    const log = normalizeLog(raw)
    if (!log || log.demo) continue
    const previous = byId.get(log.id)
    if (!previous || String(log.updatedAt || '') >= String(previous.updatedAt || '')) {
      byId.set(log.id, log)
    }
  }
  return sortLogs([...byId.values()])
}

export function sortLogs(logs) {
  return [...logs].sort((a, b) => {
    if (!a.createdAt && !b.createdAt) return 0
    if (!a.createdAt) return 1
    if (!b.createdAt) return -1
    return b.createdAt.localeCompare(a.createdAt)
  })
}

export function mergeLogs(current = [], incoming = [], deletedIds = []) {
  const deleted = new Set(deletedIds.map(String))
  const merged = normalizeLogs([...current, ...incoming]) || []
  return merged.filter((log) => !deleted.has(log.id))
}

export function validateMoods(value, { allowFuture = false } = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const today = todayISO()
  const moods = {}
  for (const [date, mood] of Object.entries(value)) {
    if (!isValidISODate(date) || !VALID_MOODS.includes(mood)) return null
    if (!allowFuture && date > today) return null
    moods[date] = mood
  }
  return moods
}

export function mergeMoods(current = {}, incoming = {}) {
  const moods = { ...current }
  let added = 0
  let conflicts = 0
  for (const [date, mood] of Object.entries(incoming)) {
    if (!(date in moods)) {
      moods[date] = mood
      added += 1
    } else if (moods[date] !== mood) {
      conflicts += 1 // se conserva el registro local actual
    }
  }
  return { moods, added, conflicts }
}

export function calcularRacha(moods = {}) {
  const valid = validateMoods(moods) || {}
  const hoy = todayISO()
  let cursor = valid[hoy] ? hoy : isoMinusDays(hoy, 1)
  let racha = 0
  while (valid[cursor]) {
    racha += 1
    cursor = isoMinusDays(cursor, 1)
  }
  return racha
}

export function scopedKey(scope, name) {
  const safeScope = scope === GUEST_SCOPE ? GUEST_SCOPE : `user_${String(scope).replace(/[^a-zA-Z0-9_-]/g, '')}`
  return `emotilab_${safeScope}_${name}`
}

const LEGACY_KEYS = {
  logs: 'emotilab_logs',
  moods: 'emotilab_moods',
  trusted_contact: 'emotilab_trusted_contact',
}

export function loadScoped(scope, name, fallback, validator = (v) => v) {
  try {
    const key = scopedKey(scope, name)
    let raw = localStorage.getItem(key)

    // Migración única: los datos anteriores a la separación por identidad
    // pertenecen al espacio invitado, nunca a una cuenta que inicie después.
    if (raw === null && scope === GUEST_SCOPE && LEGACY_KEYS[name]) {
      raw = localStorage.getItem(LEGACY_KEYS[name])
      if (raw !== null) {
        localStorage.setItem(key, raw)
        localStorage.removeItem(LEGACY_KEYS[name])
      }
    }
    if (raw === null) return fallback

    const parsed = JSON.parse(raw)
    const validated = validator(parsed)
    if (validated === null || validated === undefined) {
      // Conservar copia de recuperación en vez de sobrescribir en silencio.
      try {
        localStorage.setItem(`${key}_recovery_${Date.now()}`, raw)
      } catch { /* sin espacio: se devuelve el fallback igualmente */ }
      return fallback
    }
    return validated
  } catch {
    return fallback
  }
}

export function saveScoped(scope, name, value) {
  try {
    localStorage.setItem(scopedKey(scope, name), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeScoped(scope, name) {
  try {
    localStorage.removeItem(scopedKey(scope, name))
    return true
  } catch {
    return false
  }
}

// Datos personales locales de una identidad. Es exactamente lo que borra
// el reinicio seguro de «Olvidé mi NIP» (ver resetScopeData).
export const PERSONAL_SCOPE_NAMES = [
  'logs', 'moods', 'trusted_contact',
  'scenarios', 'scenario_progress',
  // v26 «primero + rápidas»: todo local, separado por identidad.
  'checkins', 'diary', 'sleep', 'coping_plan', 'wellness_prefs',
  'exam_program', 'goals', 'capsules_read', 'reminders', 'pin',
]

export function clearScope(scope) {
  const names = [...PERSONAL_SCOPE_NAMES, 'deleted_log_ids', 'guest_merge_dismissed']
  names.forEach((name) => removeScoped(scope, name))
  if (scope === GUEST_SCOPE) {
    Object.values(LEGACY_KEYS).forEach((key) => {
      try { localStorage.removeItem(key) } catch { /* noop */ }
    })
  }
}

// Reinicio seguro tras olvidar el NIP y el código de recuperación: borra el
// PIN/código y los datos personales locales DE ESA identidad en este
// dispositivo. No toca otras identidades, las preferencias sensoriales
// (sonido/vibración/movimiento), la cuenta ni los datos en la nube.
// Con cuenta, `tombstoneIds` conserva solo los ids de las pausas borradas
// para que la sincronización no las resucite desde la nube (sin contenido).
export function resetScopeData(scope, { tombstoneIds = [] } = {}) {
  PERSONAL_SCOPE_NAMES.forEach((name) => removeScoped(scope, name))
  if (scope === GUEST_SCOPE) {
    Object.values(LEGACY_KEYS).forEach((key) => {
      try { localStorage.removeItem(key) } catch { /* noop */ }
    })
    removeScoped(scope, 'deleted_log_ids')
  } else if (tombstoneIds.length > 0) {
    const previous = loadScoped(scope, 'deleted_log_ids', [], (v) =>
      Array.isArray(v) ? v.map(String) : null)
    saveScoped(scope, 'deleted_log_ids', [...new Set([...previous, ...tombstoneIds.map(String)])])
  } else {
    removeScoped(scope, 'deleted_log_ids')
  }
}

export function formatLogDate(log) {
  if (log?.createdAt) {
    return new Date(log.createdAt).toLocaleString('es-MX', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }
  return log?.dateLabel ? `Registro anterior · ${log.dateLabel}` : 'Registro anterior'
}
