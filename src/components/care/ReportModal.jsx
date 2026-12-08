import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, Printer } from 'lucide-react'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import DoodleButton from '../ui/DoodleButton'
import { todayISO, isoMinusDays } from '../../utils/storage'
import { CONTEXT_TAGS } from '../../utils/wellness'

const MOOD_LABELS = {
  calm: 'Con calma',
  tired: 'Con cansancio',
  saturated: 'Con saturación',
  anxious: 'Con ansiedad',
}

const SECTIONS = [
  { key: 'logs', label: 'Pausas SOS (bitácora)' },
  { key: 'moods', label: 'Termómetro diario' },
  { key: 'checkins', label: 'Check-ins' },
  { key: 'diary', label: 'Diario' },
  { key: 'sleep', label: 'Sueño' },
]

// Todo texto que venga de la persona se escapa antes de entrar al HTML
// imprimible: el informe nunca debe ejecutar ni renderizar marcado suyo.
function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function entryDate(entry) {
  if (!entry || typeof entry !== 'object') return null
  if (typeof entry.date === 'string' && entry.date) return entry.date.slice(0, 10)
  if (typeof entry.createdAt === 'string' && entry.createdAt) return entry.createdAt.slice(0, 10)
  return null
}

function inRange(entry, from, to) {
  const date = entryDate(entry)
  if (!date) return true // sin fecha: se incluye y se marca como tal, no se pierde
  return date >= from && date <= to
}

function byDateAsc(a, b) {
  return String(entryDate(a) || '').localeCompare(String(entryDate(b) || ''))
}

function formatDate(iso) {
  if (!iso) return 'sin fecha'
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function average(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (nums.length === 0) return null
  return nums.reduce((sum, v) => sum + v, 0) / nums.length
}

function fmtAvg(value) {
  return value === null ? '—' : value.toFixed(1)
}

// Horas dormidas a partir de `hours` si existe, o de bedtime/wake ("HH:MM"),
// cruzando medianoche cuando hace falta.
function sleepHours(entry) {
  if (typeof entry?.hours === 'number' && Number.isFinite(entry.hours)) return entry.hours
  const toMinutes = (time) => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(time || ''))
    return match ? Number(match[1]) * 60 + Number(match[2]) : null
  }
  const bed = toMinutes(entry?.bedtime)
  const wake = toMinutes(entry?.wake ?? entry?.wakeTime)
  if (bed === null || wake === null) return null
  const diff = wake > bed ? wake - bed : wake + 24 * 60 - bed
  return diff / 60
}

function tagLabel(id) {
  return CONTEXT_TAGS.find((tag) => tag.id === id)?.label || id
}

// Descripción genérica y segura para diario/sueño: usa los campos conocidos
// si existen y, si no, lista los valores simples del registro. Así ningún
// dato se pierde aunque la forma exacta del registro evolucione.
function describeEntry(entry, knownFields) {
  const parts = []
  for (const [field, label] of knownFields) {
    const value = entry?.[field]
    if (value === null || value === undefined || value === '') continue
    parts.push(label ? `${label}: ${value}` : String(value))
  }
  if (parts.length > 0) return parts.join(' · ')
  return Object.entries(entry || {})
    .filter(
      ([key, value]) =>
        !['id', 'createdAt', 'updatedAt', 'date'].includes(key) &&
        (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'),
    )
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ')
}

function buildReportHtml({ include, from, to, logs, moods, checkins, diary, sleep }) {
  const rangeLogs = (logs || []).filter((log) => inRange(log, from, to)).sort(byDateAsc)
  const rangeMoods = Object.entries(moods || {})
    .filter(([date]) => date >= from && date <= to)
    .sort(([a], [b]) => a.localeCompare(b))
  const rangeCheckins = (checkins || [])
    .filter((entry) => inRange(entry, from, to))
    .sort(byDateAsc)
  const rangeDiary = (diary || []).filter((entry) => inRange(entry, from, to)).sort(byDateAsc)
  const rangeSleep = (sleep || []).filter((entry) => inRange(entry, from, to)).sort(byDateAsc)

  const generatedAt = new Date().toLocaleString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const summary = []
  if (include.logs) {
    summary.push(`Pausas SOS registradas: ${rangeLogs.length}`)
    if (rangeLogs.length > 0) {
      summary.push(
        `Intensidad promedio antes de la pausa: ${fmtAvg(average(rangeLogs.map((l) => l.before)))} de 10 · después: ${fmtAvg(average(rangeLogs.map((l) => l.after)))} de 10`,
      )
    }
  }
  if (include.moods) summary.push(`Días con termómetro: ${rangeMoods.length}`)
  if (include.checkins) {
    summary.push(`Check-ins: ${rangeCheckins.length}`)
    const wordCounts = new Map()
    rangeCheckins.forEach((entry) => {
      ;(entry.words || []).forEach((word) => {
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1)
      })
    })
    const frequent = [...wordCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => `${word} (${count})`)
    if (frequent.length > 0) summary.push(`Palabras más frecuentes: ${frequent.join(', ')}`)
    const energyAvg = average(rangeCheckins.map((entry) => entry.energy))
    const pleasantAvg = average(rangeCheckins.map((entry) => entry.pleasantness))
    if (energyAvg !== null || pleasantAvg !== null) {
      summary.push(
        `Energía promedio: ${fmtAvg(energyAvg)} de 5 · agrado promedio: ${fmtAvg(pleasantAvg)} de 5`,
      )
    }
  }
  if (include.diary) summary.push(`Entradas de diario: ${rangeDiary.length}`)
  if (include.sleep) {
    summary.push(`Noches de sueño registradas: ${rangeSleep.length}`)
    const hoursAvg = average(rangeSleep.map(sleepHours))
    if (hoursAvg !== null) summary.push(`Horas de sueño promedio: ${fmtAvg(hoursAvg)}`)
    const qualityAvg = average(rangeSleep.map((entry) => entry.quality))
    if (qualityAvg !== null) {
      summary.push(`Calidad de sueño promedio: ${fmtAvg(qualityAvg)} de 5`)
    }
  }

  const list = (items) =>
    items.length > 0
      ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`
      : '<p>Sin registros en este periodo.</p>'

  const sections = []
  if (include.logs) {
    sections.push(
      `<h2>Pausas SOS (bitácora)</h2>${list(
        rangeLogs.map(
          (log) =>
            `<strong>${escapeHtml(formatDate(entryDate(log)))}</strong> — ${escapeHtml(log.situation)} · Herramienta: ${escapeHtml(log.tool)} · Antes: ${escapeHtml(log.before)}/10 → Después: ${escapeHtml(log.after)}/10`,
        ),
      )}`,
    )
  }
  if (include.moods) {
    sections.push(
      `<h2>Termómetro diario</h2>${list(
        rangeMoods.map(
          ([date, mood]) =>
            `<strong>${escapeHtml(formatDate(date))}</strong> — ${escapeHtml(MOOD_LABELS[mood] || mood)}`,
        ),
      )}`,
    )
  }
  if (include.checkins) {
    sections.push(
      `<h2>Check-ins</h2>${list(
        rangeCheckins.map((entry) => {
          const parts = []
          if (entry.energy != null) parts.push(`Energía ${entry.energy}/5`)
          if (entry.pleasantness != null) parts.push(`Agrado ${entry.pleasantness}/5`)
          if (entry.words?.length) parts.push(`Palabras: ${entry.words.join(', ')}`)
          if (entry.body) parts.push(`Cuerpo: ${entry.body}`)
          if (entry.tags?.length) parts.push(`Contexto: ${entry.tags.map(tagLabel).join(', ')}`)
          return `<strong>${escapeHtml(formatDate(entryDate(entry)))}</strong> — ${escapeHtml(parts.join(' · ') || 'sin respuestas')}`
        }),
      )}`,
    )
  }
  if (include.diary) {
    sections.push(
      `<h2>Diario</h2>${list(
        rangeDiary.map(
          (entry) =>
            `<strong>${escapeHtml(formatDate(entryDate(entry)))}</strong> — ${escapeHtml(
              describeEntry(entry, [
                ['title', ''],
                ['prompt', 'Pregunta'],
                ['text', ''],
                ['body', ''],
                ['content', ''],
                ['note', ''],
              ]),
            )}`,
        ),
      )}`,
    )
  }
  if (include.sleep) {
    sections.push(
      `<h2>Sueño</h2>${list(
        rangeSleep.map(
          (entry) =>
            `<strong>${escapeHtml(formatDate(entryDate(entry)))}</strong> — ${escapeHtml(
              describeEntry(entry, [
                ['hours', 'Horas'],
                ['quality', 'Calidad'],
                ['bedtime', 'Se durmió'],
                ['wakeTime', 'Despertó'],
                ['wake', 'Despertó'],
                ['note', 'Nota'],
                ['text', 'Nota'],
              ]),
            )}`,
        ),
      )}`,
    )
  }

  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<title>Informe personal EmotiLab</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; color: #1a1a1a; margin: 2.2cm; line-height: 1.5; }
  h1 { font-size: 20pt; margin-bottom: 0.2em; }
  h2 { font-size: 13pt; margin-top: 1.4em; border-bottom: 1px solid #999; padding-bottom: 0.15em; }
  ul { padding-left: 1.2em; }
  li { margin-bottom: 0.35em; overflow-wrap: anywhere; }
  .meta, .note { color: #444; font-size: 10.5pt; }
  .note { margin-top: 2em; border-top: 1px solid #999; padding-top: 0.6em; }
</style>
</head>
<body>
<h1>Informe personal de EmotiLab</h1>
<p class="meta">Periodo: ${escapeHtml(formatDate(from))} a ${escapeHtml(formatDate(to))} · Generado el ${escapeHtml(generatedAt)}</p>
<h2>Resumen descriptivo</h2>
${list(summary.map((line) => escapeHtml(line)))}
${sections.join('\n')}
<p class="note">Este documento es un registro personal generado por la propia persona en EmotiLab. Es material descriptivo de autorregistro: no es un diagnóstico ni una evaluación clínica.</p>
</body>
</html>`
}

// Informe imprimible para compartir con una terapeuta o terapeuta. Nada se
// envía automáticamente: se genera en un iframe oculto y la persona decide
// imprimir, guardar como PDF y con quién compartirlo.
export default function ReportModal({ isOpen, onClose, logs, moods, checkins, diary, sleep }) {
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)
  const iframeRef = useRef(null)

  const [include, setInclude] = useState({
    logs: true,
    moods: true,
    checkins: true,
    diary: false,
    sleep: true,
  })
  const [from, setFrom] = useState(() => isoMinusDays(todayISO(), 29))
  const [to, setTo] = useState(() => todayISO())
  const [error, setError] = useState('')

  const nothingIncluded = !Object.values(include).some(Boolean)
  const invalidRange = !from || !to || from > to

  const toggleSection = (key) => {
    setInclude((current) => ({ ...current, [key]: !current[key] }))
  }

  const handlePrint = () => {
    if (nothingIncluded) {
      setError('Elige al menos una sección para incluir en el informe.')
      return
    }
    if (invalidRange) {
      setError('Revisa las fechas: la fecha de inicio debe ser anterior o igual a la de fin.')
      return
    }
    setError('')
    const html = buildReportHtml({ include, from, to, logs, moods, checkins, diary, sleep })
    const iframe = iframeRef.current
    if (!iframe) {
      setError('No se pudo preparar el informe. Inténtalo de nuevo.')
      return
    }
    iframe.srcdoc = html
    // Esperar a que el documento del iframe cargue antes de imprimir; si el
    // navegador no dispara `load` con srcdoc, el respaldo imprime igual.
    let printed = false
    const doPrint = () => {
      if (printed) return
      printed = true
      try {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
      } catch {
        setError('No se pudo abrir la impresión. Inténtalo de nuevo.')
      }
    }
    iframe.onload = doPrint
    setTimeout(doPrint, 600)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-ink/45 backdrop-blur-[2px]"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="report-title" className="font-doodle text-2xl font-bold leading-tight">
                  Informe para tu terapeuta
                </h2>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                aria-label="Cerrar informe"
                className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-ink">
              <p className="text-sm leading-relaxed text-ink/85">
                Arma un resumen de tus registros para llevar a sesión. Tú eliges qué entra y de
                qué fechas.
              </p>
              <p className="text-sm font-bold bg-sun/40 border-2 border-ink rounded-xl px-3 py-2">
                Ojo: si imprimes este informe o lo compartes, esa información sale de tu
                celular. Nada se envía solo; tú decides si lo compartes, con
                quién y por dónde.
              </p>

              <fieldset>
                <legend className="font-bold text-sm">¿Qué quieres incluir?</legend>
                <div className="space-y-1.5 mt-2">
                  {SECTIONS.map(({ key, label }) => (
                    <label
                      key={key}
                      htmlFor={`report-include-${key}`}
                      className="flex items-center gap-2.5 min-h-11 px-3 rounded-xl border-2 border-ink bg-white cursor-pointer text-sm font-bold"
                    >
                      <input
                        id={`report-include-${key}`}
                        type="checkbox"
                        checked={include[key]}
                        onChange={() => toggleSection(key)}
                        className="w-5 h-5 shrink-0 accent-ink cursor-pointer"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-bold text-sm">Periodo</legend>
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 mt-2">
                  <div>
                    <label htmlFor="report-from" className="text-sm font-bold block mb-1">
                      Desde
                    </label>
                    <input
                      id="report-from"
                      type="date"
                      value={from}
                      max={to || undefined}
                      onChange={(event) => setFrom(event.target.value)}
                      className="w-full min-w-0 min-h-11 rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ink/40"
                    />
                  </div>
                  <div>
                    <label htmlFor="report-to" className="text-sm font-bold block mb-1">
                      Hasta
                    </label>
                    <input
                      id="report-to"
                      type="date"
                      value={to}
                      min={from || undefined}
                      onChange={(event) => setTo(event.target.value)}
                      className="w-full min-w-0 min-h-11 rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ink/40"
                    />
                  </div>
                </div>
                <p className="text-xs text-ink/70 mt-1.5">
                  Por defecto, los últimos 30 días. El diario viene desmarcado porque suele ser
                  lo más íntimo; actívalo solo si quieres compartirlo.
                </p>
              </fieldset>

              {error && (
                <p role="alert" className="text-sm font-bold text-red-800 bg-coral/30 border-2 border-ink rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
              {nothingIncluded && !error && (
                <p className="text-xs text-ink/70">
                  Elige al menos una sección para poder generar el informe.
                </p>
              )}
              {invalidRange && !error && (
                <p className="text-xs text-ink/70">
                  Revisa las fechas: «desde» debe ser anterior o igual a «hasta».
                </p>
              )}
            </div>

            <div className="px-4 sm:px-5 py-4 bg-white border-t-2 border-ink">
              <div className="flex flex-wrap gap-2 justify-end">
                <DoodleButton variant="paper" onClick={onClose} className="min-h-11">
                  Cancelar
                </DoodleButton>
                <DoodleButton
                  variant="mint"
                  onClick={handlePrint}
                  disabled={nothingIncluded || invalidRange}
                  className="min-h-11"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  Imprimir / guardar PDF
                </DoodleButton>
              </div>
            </div>

            <iframe
              ref={iframeRef}
              title="Informe imprimible de EmotiLab"
              aria-hidden="true"
              tabIndex={-1}
              className="hidden"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
