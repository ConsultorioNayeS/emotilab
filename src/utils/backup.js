// Respaldo local de EmotiLab (v23).
// Todo vive en este dispositivo por defecto. Este módulo permite
// exportar e importar la bitácora + el termómetro diario en JSON,
// para no perder el historial al borrar caché o cambiar de móvil.
// No sube nada a ningún servidor: la descarga la genera el navegador.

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

// Racha de días consecutivos con termómetro registrado.
// Cuenta hacia atrás desde hoy; si hoy aún no se registró,
// cuenta desde ayer (la racha no se rompe por no haberlo
// hecho todavía hoy).
export function calcularRacha(moods = {}) {
  const hoy = todayISO()
  let cursor = moods[hoy] ? hoy : isoMinusDays(hoy, 1)
  let racha = 0
  while (moods[cursor]) {
    racha += 1
    cursor = isoMinusDays(cursor, 1)
  }
  return racha
}

export function buildBackup({ logs = [], moods = {} } = {}) {
  return {
    app: 'EmotiLab',
    version: 1,
    exportedAt: new Date().toISOString(),
    logs: Array.isArray(logs) ? logs : [],
    moods: moods && typeof moods === 'object' ? moods : {},
  }
}

export function downloadBackup({ logs, moods }) {
  const backup = buildBackup({ logs, moods })
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `emotilab-respaldo-${todayISO()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return backup.logs.length
}

// Valida y normaliza un respaldo importado. Lanza Error con
// mensaje en español si el archivo no es un respaldo válido.
export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Ese archivo no es un JSON válido.')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Ese archivo no es un respaldo de EmotiLab.')
  }
  if (data.app && data.app !== 'EmotiLab') {
    throw new Error('Ese archivo es de otra app, no de EmotiLab.')
  }
  const logs = Array.isArray(data.logs) ? data.logs : []
  const moods = data.moods && typeof data.moods === 'object' && !Array.isArray(data.moods)
    ? data.moods
    : {}
  const logsValidos = logs.filter(
    (l) => l && typeof l === 'object' && (l.id || l.situation) && typeof l.before === 'number'
  )
  return { logs: logsValidos, moods }
}

// Fusiona un respaldo con los datos actuales: no duplica pausas
// con el mismo id y el termómetro importado gana en su fecha.
export function mergeBackup(current, imported) {
  const seen = new Set((current.logs || []).map((l) => l.id))
  const nuevos = (imported.logs || []).filter((l) => !seen.has(l.id))
  return {
    logs: [...(current.logs || []), ...nuevos],
    moods: { ...(current.moods || {}), ...(imported.moods || {}) },
    nuevosLogs: nuevos.length,
  }
}
