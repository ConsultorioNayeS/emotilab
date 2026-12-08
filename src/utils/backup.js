// Respaldo local de EmotiLab (formato v3, compatible con v1/v2 al importar).
// Exporta bitácora, termómetro, escenarios, preferencias sensoriales y los
// datos locales v26 (check-ins, diario, sueño, plan, programa, metas).
// No exporta contacto de confianza, NIP, código de recuperación ni credenciales:
// historial emocional y debe guardarse en un lugar privado.

import {
  calcularRacha,
  isoMinusDays,
  mergeLogs,
  mergeMoods,
  normalizeLog,
  todayISO,
  validateMoods,
} from './storage.js'
import {
  normalizeCheckins, normalizeCopingPlan, normalizeDiaryEntries,
  normalizeExamProgress, normalizeGoalsState, normalizeReminders,
  normalizeSleepLogs, normalizeWellnessPrefs,
} from './wellness.js'

export { calcularRacha, isoMinusDays, todayISO }

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024

export function buildBackup({ logs = [], moods = {}, scenarios = [], sensory = null, wellness = null } = {}) {
  return {
    app: 'EmotiLab',
    version: 3,
    exportedAt: new Date().toISOString(),
    logs: (Array.isArray(logs) ? logs : []).filter((log) => !log.demo),
    moods: validateMoods(moods) || {},
    scenarios: Array.isArray(scenarios) ? scenarios.filter((s) => typeof s === 'string') : [],
    sensory: sensory && typeof sensory === 'object' ? sensory : null,
    wellness: wellness && typeof wellness === 'object' ? {
      checkins: normalizeCheckins(wellness.checkins) || [],
      diary: normalizeDiaryEntries(wellness.diary) || [],
      sleep: normalizeSleepLogs(wellness.sleep) || [],
      plan: normalizeCopingPlan(wellness.plan) || null,
      prefs: normalizeWellnessPrefs(wellness.prefs) || null,
      exam: normalizeExamProgress(wellness.exam) || null,
      goals: normalizeGoalsState(wellness.goals) || null,
      capsulesRead: Array.isArray(wellness.capsulesRead)
        ? wellness.capsulesRead.filter((c) => typeof c === 'string') : [],
      reminders: normalizeReminders(wellness.reminders) || null,
    } : null,
  }
}

export function downloadBackup(data) {
  const backup = buildBackup(data)
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `emotilab-respaldo-${todayISO()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return backup.logs.length
}

export function parseBackup(text) {
  if (typeof text !== 'string' || text.length > MAX_BACKUP_BYTES) {
    throw new Error('Ese archivo es demasiado grande para ser un respaldo de EmotiLab.')
  }
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Ese archivo no se pudo leer como respaldo de EmotiLab.')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.app !== 'EmotiLab') {
    throw new Error('Ese archivo no es un respaldo de EmotiLab.')
  }
  if (![1, 2, 3].includes(data.version)) {
    throw new Error('Ese respaldo es de una versión no compatible de EmotiLab.')
  }
  if (!Array.isArray(data.logs)) {
    throw new Error('Esa copia de respaldo no trae una bitácora que podamos leer.')
  }
  const logs = []
  const seen = new Set()
  for (const raw of data.logs) {
    const log = normalizeLog(raw)
    if (!log) throw new Error('Esa copia de respaldo trae una pausa que no pudimos leer.')
    if (seen.has(log.id)) continue
    seen.add(log.id)
    logs.push({ ...log, syncStatus: 'pending' })
  }
  const moods = validateMoods(data.moods ?? {})
  if (moods === null) {
    throw new Error('Esa copia de respaldo trae fechas o ánimos que no pudimos leer.')
  }
  const scenarios = data.scenarios === undefined ? [] : data.scenarios
  if (!Array.isArray(scenarios) || scenarios.some((s) => typeof s !== 'string' || s.length > 80)) {
    throw new Error('Esa copia de respaldo trae escenarios que no pudimos leer.')
  }
  let wellness = null
  if (data.wellness !== undefined && data.wellness !== null) {
    if (typeof data.wellness !== 'object' || Array.isArray(data.wellness)) {
      throw new Error('Esa copia de respaldo trae registros que no pudimos leer.')
    }
    const w = data.wellness
    wellness = {
      checkins: normalizeCheckins(w.checkins ?? []),
      diary: normalizeDiaryEntries(w.diary ?? []),
      sleep: normalizeSleepLogs(w.sleep ?? []),
      plan: w.plan ? normalizeCopingPlan(w.plan) : null,
      prefs: w.prefs ? normalizeWellnessPrefs(w.prefs) : null,
      exam: w.exam ? normalizeExamProgress(w.exam) : null,
      goals: w.goals ? normalizeGoalsState(w.goals) : null,
      capsulesRead: Array.isArray(w.capsulesRead)
        ? w.capsulesRead.filter((c) => typeof c === 'string' && c.length <= 80) : [],
      reminders: w.reminders ? normalizeReminders(w.reminders) : null,
    }
    if (wellness.checkins === null || wellness.diary === null || wellness.sleep === null) {
      throw new Error('Esa copia de respaldo trae registros que no pudimos leer.')
    }
  }
  return { logs, moods, scenarios, sensory: data.sensory ?? null, wellness }
}

export function mergeBackup(current, imported, deletedIds = []) {
  const beforeIds = new Set((current.logs || []).map((log) => log.id))
  const logs = mergeLogs(current.logs || [], imported.logs || [], deletedIds)
  const moodResult = mergeMoods(current.moods || {}, imported.moods || {})
  const scenarios = [...new Set([...(current.scenarios || []), ...(imported.scenarios || [])])]
  // Bienestar v26: fusionar listas por id; objetos únicos solo si no hay local.
  const mergeById = (cur = [], inc = []) => {
    const byId = new Map(cur.map((item) => [item.id, item]))
    inc.forEach((item) => { if (!byId.has(item.id)) byId.set(item.id, item) })
    return [...byId.values()]
  }
  const cw = current.wellness || {}
  const iw = imported.wellness || {}
  const wellness = {
    checkins: mergeById(cw.checkins, iw.checkins),
    diary: mergeById(cw.diary, iw.diary),
    sleep: mergeById(cw.sleep, iw.sleep),
    plan: cw.plan?.signals || cw.plan?.peoplePlaces ? cw.plan : (iw.plan || cw.plan || null),
    prefs: cw.prefs?.goal || cw.prefs?.favorites?.length ? cw.prefs : (iw.prefs || cw.prefs || null),
    exam: (cw.exam?.completedDays?.length ? cw.exam : (iw.exam || cw.exam || null)),
    goals: (cw.goals?.completed?.length ? cw.goals : (iw.goals || cw.goals || null)),
    capsulesRead: [...new Set([...(cw.capsulesRead || []), ...(iw.capsulesRead || [])])],
    reminders: cw.reminders?.nextPause ? cw.reminders : (iw.reminders || cw.reminders || null),
  }
  return {
    logs,
    moods: moodResult.moods,
    scenarios,
    nuevosLogs: logs.filter((log) => !beforeIds.has(log.id)).length,
    nuevosMoods: moodResult.added,
    conflictosMoods: moodResult.conflicts,
    wellness,
  }
}
