// Respaldo local de EmotiLab (formato v2, compatible con v1 al importar).
// Exporta bitácora, termómetro, escenarios completados y preferencias
// sensoriales. No exporta contacto de confianza ni credenciales: es un
// archivo con historial emocional y debe guardarse en un lugar privado.

import {
  calcularRacha,
  isoMinusDays,
  mergeLogs,
  mergeMoods,
  normalizeLog,
  todayISO,
  validateMoods,
} from './storage.js'

export { calcularRacha, isoMinusDays, todayISO }

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024

export function buildBackup({ logs = [], moods = {}, scenarios = [], sensory = null } = {}) {
  return {
    app: 'EmotiLab',
    version: 2,
    exportedAt: new Date().toISOString(),
    logs: (Array.isArray(logs) ? logs : []).filter((log) => !log.demo),
    moods: validateMoods(moods) || {},
    scenarios: Array.isArray(scenarios) ? scenarios.filter((s) => typeof s === 'string') : [],
    sensory: sensory && typeof sensory === 'object' ? sensory : null,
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
    throw new Error('Ese archivo no es un JSON válido.')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.app !== 'EmotiLab') {
    throw new Error('Ese archivo no es un respaldo de EmotiLab.')
  }
  if (![1, 2].includes(data.version)) {
    throw new Error('Ese respaldo es de una versión no compatible de EmotiLab.')
  }
  if (!Array.isArray(data.logs)) {
    throw new Error('El respaldo no contiene una bitácora válida.')
  }
  const logs = []
  const seen = new Set()
  for (const raw of data.logs) {
    const log = normalizeLog(raw)
    if (!log) throw new Error('El respaldo contiene una pausa con datos inválidos.')
    if (seen.has(log.id)) continue
    seen.add(log.id)
    logs.push({ ...log, syncStatus: 'pending' })
  }
  const moods = validateMoods(data.moods ?? {})
  if (moods === null) {
    throw new Error('El respaldo contiene fechas o estados de ánimo inválidos.')
  }
  const scenarios = data.scenarios === undefined ? [] : data.scenarios
  if (!Array.isArray(scenarios) || scenarios.some((s) => typeof s !== 'string' || s.length > 80)) {
    throw new Error('El respaldo contiene escenarios inválidos.')
  }
  return { logs, moods, scenarios, sensory: data.sensory ?? null }
}

export function mergeBackup(current, imported, deletedIds = []) {
  const beforeIds = new Set((current.logs || []).map((log) => log.id))
  const logs = mergeLogs(current.logs || [], imported.logs || [], deletedIds)
  const moodResult = mergeMoods(current.moods || {}, imported.moods || {})
  const scenarios = [...new Set([...(current.scenarios || []), ...(imported.scenarios || [])])]
  return {
    logs,
    moods: moodResult.moods,
    scenarios,
    nuevosLogs: logs.filter((log) => !beforeIds.has(log.id)).length,
    nuevosMoods: moodResult.added,
    conflictosMoods: moodResult.conflicts,
  }
}
