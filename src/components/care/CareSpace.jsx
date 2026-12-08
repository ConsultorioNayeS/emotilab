import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlarmClock, BookHeart, CalendarDays, Check, ChevronDown, Download,
  FileText, Flower2, GraduationCap, HeartHandshake, HeartPulse, MoonStar,
  NotebookPen, Pause, Play, ShieldCheck, Sparkles, Star, Trash2,
  TrendingUp, Volume2, Square, Wind, Eye, Brain, Timer,
} from 'lucide-react'
import DoodleButton from '../ui/DoodleButton'
import SleepSounds from './SleepSounds'
import { newId, todayISO } from '../../utils/storage'
import {
  CAPSULES, CONTEXT_TAGS, DIARY_PROMPTS, EXAM_PROGRAM, MICRO_GOALS,
  PERSONAL_GOALS, buildICS, examDayStatus, gardenCount, promptForDate,
  weeklyReview,
} from '../../utils/wellness'

// «Mi espacio»: autocuidado cotidiano sin culpa. Todo lo que se guarda aquí
// vive en el dispositivo (o en la cuenta si la persona activó sincronización)
// y ninguna sección se oculta: favoritos y objetivo solo reordenan accesos.

const SOS_TOOL_KEYS = ['breathing', 'grounding', 'reframe', 'micro']

const TOOL_META = {
  breathing: { label: 'Respiración guiada', icon: Wind },
  grounding: { label: 'Anclaje 5-4-3-2-1', icon: Eye },
  reframe: { label: 'Mirar el pensamiento', icon: Brain },
  micro: { label: 'Micro-acción 2 min', icon: Timer },
  checkin: { label: 'Check-in de 20 s', icon: HeartPulse },
  diary: { label: 'Diario guiado', icon: NotebookPen },
  sleep: { label: 'Dormir y desconectar', icon: MoonStar },
  exam: { label: 'Semana de exámenes', icon: GraduationCap },
}
const FAVORITE_KEYS = Object.keys(TOOL_META)

const SECTION_IDS = {
  diary: 'care-diary',
  sleep: 'care-sleep',
  exam: 'care-exam',
  garden: 'care-garden',
  capsules: 'care-capsules',
}

// Días como enteros 0-6 (convención JS getDay: 0 = domingo), que es lo que
// esperan buildICS y el normalizador de recordatorios de wellness.js.
const WEEK_DAYS = [
  { value: 1, code: 'MO', label: 'Lun', long: 'lunes' },
  { value: 2, code: 'TU', label: 'Mar', long: 'martes' },
  { value: 3, code: 'WE', label: 'Mié', long: 'miércoles' },
  { value: 4, code: 'TH', label: 'Jue', long: 'jueves' },
  { value: 5, code: 'FR', label: 'Vie', long: 'viernes' },
  { value: 6, code: 'SA', label: 'Sáb', long: 'sábado' },
  { value: 0, code: 'SU', label: 'Dom', long: 'domingo' },
]
// Acepta también códigos iCal o nombres, por si vienen de otra versión.
function normalizeDayValue(value) {
  if (Number.isInteger(value) && value >= 0 && value <= 6) return value
  if (typeof value === 'string') {
    const upper = value.trim().toUpperCase()
    const byCode = WEEK_DAYS.find((d) => d.code === upper)
    if (byCode) return byCode.value
    const byName = WEEK_DAYS.find((d) =>
      d.long.startsWith(value.trim().toLowerCase().slice(0, 3)))
    if (byName) return byName.value
  }
  return null
}

const asArray = (v) => (Array.isArray(v) ? v : [])
const asObject = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

function promptText(value) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    return value.prompt || value.text || value.title || ''
  }
  return ''
}

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const heading = el.querySelector('h2, h3')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

function formatDateLabel(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const date = new Date(`${iso.slice(0, 10)}T12:00:00`)
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10)
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

function sleepDuration(bedtime, wakeTime) {
  if (!bedtime || !wakeTime) return null
  const [bh, bm] = bedtime.split(':').map(Number)
  const [wh, wm] = wakeTime.split(':').map(Number)
  if ([bh, bm, wh, wm].some(Number.isNaN)) return null
  let minutes = (wh * 60 + wm) - (bh * 60 + bm)
  if (minutes <= 0) minutes += 24 * 60
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

// --- Adaptadores defensivos para las formas de wellness.js ---
function normalizeReview(raw) {
  const r = asObject(raw)
  const n = [r.n, r.count, r.total, r.checkinsCount, r.entries]
    .find((v) => Number.isFinite(v)) ?? 0
  const listOf = (...candidates) => {
    for (const c of candidates) if (Array.isArray(c) && c.length) return c
    return []
  }
  const labelOf = (item) => {
    if (typeof item === 'string') return item
    if (!item || typeof item !== 'object') return ''
    const base = item.label || item.word || item.tag || item.name || item.id || item.context || ''
    const context = CONTEXT_TAGS.find((t) => t.id === base)
    const name = context ? context.label : base
    return Number.isFinite(item.count) ? `${name} (${item.count})` : String(name)
  }
  const averagesSource = asObject(r.averages || r.avg || r.means)
  const averages = Object.entries(averagesSource)
    .filter(([, v]) => Number.isFinite(v))
    .map(([key, v]) => ({ key, value: Math.round(v * 10) / 10 }))
  const namedAverages = [
    ['energía', r.avgEnergy ?? r.energyAvg],
    ['agrado del momento', r.avgPleasantness ?? r.pleasantnessAvg],
    ['ánimo', r.avgMood ?? r.moodAvg],
    ['calma', r.avgCalm ?? r.calmAvg],
    ['calidad de sueño', r.avgSleepQuality ?? r.sleepQualityAvg],
    ['intensidad antes de la pausa', r.avgBefore],
    ['intensidad después de la pausa', r.avgAfter],
  ].filter(([, v]) => Number.isFinite(v))
    .map(([key, value]) => ({ key, value: Math.round(value * 10) / 10 }))
  return {
    n,
    words: listOf(r.topWords, r.frequentWords, r.words, r.topEmotions, r.emotions)
      .map(labelOf).filter(Boolean),
    contexts: listOf(r.topTags, r.topContexts, r.frequentContexts, r.contexts, r.tags)
      .map(labelOf).filter(Boolean),
    averages: averages.length ? averages : namedAverages,
    insights: listOf(r.insights, r.messages, r.notes, r.highlights)
      .filter((s) => typeof s === 'string'),
  }
}

function normalizeGarden(raw) {
  if (Number.isFinite(raw)) return Math.max(0, Math.floor(raw))
  const obj = asObject(raw)
  const value = [obj.total, obj.count, obj.flowers, obj.stars, obj.value]
    .find((v) => Number.isFinite(v))
  return value === undefined ? 0 : Math.max(0, Math.floor(value))
}

function normalizeExamStatus(raw, exam) {
  const completed = new Set(asArray(exam.completedDays).map(Number))
  let currentDay = null
  if (Number.isFinite(raw)) currentDay = raw
  else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    currentDay = [raw.currentDay, raw.nextDay, raw.day, raw.today]
      .find((v) => Number.isFinite(v)) ?? null
  }
  if (currentDay === null) {
    const next = EXAM_PROGRAM.find((item, i) => !completed.has(item.day ?? i + 1))
    currentDay = next ? (next.day ?? EXAM_PROGRAM.indexOf(next) + 1) : null
  }
  return { completed, currentDay }
}

function Section({ id, icon: Icon, title, intro, children, tone = 'bg-mint' }) {
  const headingId = `${id}-title`
  return (
    <motion.section id={id} aria-labelledby={headingId}
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      className="doodle-card p-5 sm:p-6 space-y-4 scroll-mt-6 min-w-0">
      <div className="flex items-start gap-3 min-w-0">
        <div className={`doodle-breathe w-10 h-10 shrink-0 rounded-xl ${tone} border-2 border-ink flex items-center justify-center`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 id={headingId} className="font-doodle text-2xl sm:text-3xl font-bold leading-tight break-words">
            {title}
          </h2>
          {intro && <p className="text-sm text-ink/85 leading-relaxed mt-1">{intro}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  )
}

const inputClass = 'w-full min-h-11 px-3 py-2 rounded-xl border-2 border-ink bg-paper text-sm font-semibold min-w-0'
const chipClass = (active) =>
  `min-h-11 px-3 py-2 rounded-xl border-2 border-ink font-bold text-sm cursor-pointer shadow-[2px_2px_0px_#1A1A1A] active:shadow-none break-words transition-transform duration-150 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${active ? 'bg-mint' : 'bg-paper hover:bg-paper-alt'}`

export default function CareSpace({
  data, logs, moods, today, onChange, onOpenSosTool, onOpenSupport,
  onOpenCheckin, onOpenPlan, onOpenReport, onOpenPrivacyPanel,
}) {
  const safeData = asObject(data)
  const checkins = asArray(safeData.checkins)
  const diary = asArray(safeData.diary)
  const sleep = asArray(safeData.sleep)
  const prefs = asObject(safeData.prefs)
  const favorites = asArray(prefs.favorites).filter((k) => FAVORITE_KEYS.includes(k))
  const exam = asObject(safeData.exam)
  const goals = asObject(safeData.goals)
  const goalsCompleted = asArray(goals.completed)
  const restDays = asArray(goals.restDays)
  const capsulesRead = asArray(safeData.capsulesRead).map(String)
  const reminders = asObject(safeData.reminders)
  const todayStr = today || todayISO()
  const safeLogs = asArray(logs)
  const safeMoods = asObject(moods)
  const change = (name, value) => { if (onChange) onChange(name, value) }

  const openTool = (tool) => {
    if (!tool) return
    if (SOS_TOOL_KEYS.includes(tool)) onOpenSosTool?.(tool)
    else if (tool === 'checkin') onOpenCheckin?.()
    else if (SECTION_IDS[tool]) scrollToSection(SECTION_IDS[tool])
    else onOpenSosTool?.(tool)
  }

  // 2. Revisión semanal
  let review
  try {
    review = normalizeReview(weeklyReview(
      { checkins, moods: safeMoods, logs: safeLogs, sleep }, todayStr,
    ))
  } catch {
    review = normalizeReview(null)
  }

  // 3. Diario guiado
  const [promptState, setPromptState] = useState(() => {
    let initial = ''
    try { initial = promptText(promptForDate(todayStr)) } catch { initial = '' }
    return { date: todayStr, prompt: initial }
  })
  // Si cambia el día con la vista abierta, se ofrece el prompt nuevo.
  if (promptState.date !== todayStr) {
    let next = ''
    try { next = promptText(promptForDate(todayStr)) } catch { next = '' }
    setPromptState({ date: todayStr, prompt: next })
  }
  const prompt = promptState.prompt
  const setPrompt = (value) => setPromptState({ date: todayStr, prompt: value })
  const [diaryText, setDiaryText] = useState('')
  const [diaryMessage, setDiaryMessage] = useState('')
  const [diarySkipped, setDiarySkipped] = useState(false)
  const anotherPrompt = () => {
    const options = asArray(DIARY_PROMPTS).map(promptText).filter(Boolean)
    if (!options.length) return
    const others = options.filter((p) => p !== prompt)
    setPrompt(others[Math.floor(Math.random() * others.length)] || options[0])
  }
  const saveDiary = () => {
    const text = diaryText.trim()
    if (!text) {
      setDiaryMessage('Si quieres, escribe aunque sea una frase cortita. Y si hoy no sale, también está bien.')
      return
    }
    const entry = {
      id: newId(), date: todayStr, prompt: prompt || null, text,
      createdAt: new Date().toISOString(),
    }
    change('diary', [entry, ...diary])
    setDiaryText('')
    setDiaryMessage('Guardado solo en tu celular. Gracias por darte estos dos minutos. 🌿')
  }

  // 4. Programa semana de exámenes
  let examStatus
  try { examStatus = normalizeExamStatus(examDayStatus(exam), exam) }
  catch { examStatus = normalizeExamStatus(null, exam) }
  const examStarted = Boolean(exam.startedAt)
  const examPaused = exam.paused === true
  const toggleExamDay = (day) => {
    const completed = new Set(asArray(exam.completedDays).map(Number))
    if (completed.has(day)) completed.delete(day)
    else completed.add(day)
    change('exam', { ...exam, completedDays: [...completed].sort((a, b) => a - b) })
  }

  // 5. Dormir
  const [routine, setRoutine] = useState({})
  const [bedtime, setBedtime] = useState('')
  const [wakeTime, setWakeTime] = useState('')
  const [sleepQuality, setSleepQuality] = useState(null)
  const [sleepMessage, setSleepMessage] = useState('')
  const saveSleep = () => {
    if (!bedtime || !wakeTime) {
      setSleepMessage('Anota la hora en que te acostaste y la de despertar, aunque sean aproximadas.')
      return
    }
    const entry = {
      id: newId(), date: todayStr, bedtime, wake: wakeTime,
      quality: sleepQuality,
    }
    change('sleep', [entry, ...sleep.filter((s) => s?.date !== todayStr)])
    setSleepMessage('Registro guardado. Es solo información para conocerte, sin nota ni juicio. 🌙')
  }
  const recentSleep = [...sleep]
    .filter((s) => s && typeof s === 'object')
    .sort((a, b) => String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || '')))
    .slice(0, 7)

  // 6. Recordatorios
  const icsDays = asArray(reminders.icsDays).map(normalizeDayValue).filter((d) => d !== null)
  const updateReminders = (patch) => change('reminders', { ...reminders, ...patch })
  const toggleIcsDay = (value) => {
    const next = icsDays.includes(value)
      ? icsDays.filter((d) => d !== value)
      : [...icsDays, value].sort((a, b) => a - b)
    updateReminders({ icsDays: next })
  }
  const [icsMessage, setIcsMessage] = useState('')
  const downloadIcs = () => {
    if (!reminders.icsTime || !icsDays.length) {
      setIcsMessage('Elige una hora y al menos un día, y luego guarda el aviso para tu calendario.')
      return
    }
    try {
      const content = buildICS({
        title: 'Pausa amable · EmotiLab',
        time: reminders.icsTime,
        days: icsDays,
        description: 'Un momento breve para respirar y revisar cómo estás. Si hoy no se puede, no pasa nada.',
      })
      const blob = new Blob([String(content)], { type: 'text/calendar;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'emotilab-pausa-amable.ics'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setIcsMessage('¡Listo! Abre el aviso que se guardó para agregarlo a tu calendario. Puedes borrarlo ahí cuando quieras.')
    } catch {
      setIcsMessage('No se pudo preparar el aviso aquí. Tu próxima pausa sigue guardada aquí abajo.')
    }
  }
  const nextPauseInputValue = (() => {
    if (!reminders.nextPause) return ''
    const date = new Date(reminders.nextPause)
    if (Number.isNaN(date.getTime())) return ''
    const pad = (num) => String(num).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
      `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  })()
  const nextPauseLabel = reminders.nextPause
    ? new Date(reminders.nextPause).toLocaleString('es-MX', {
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
    })
    : ''

  // 7. Jardín y micro-metas
  let gardenTotal = 0
  try {
    gardenTotal = normalizeGarden(gardenCount({
      checkins, diary, logs: safeLogs, exam, goals,
    }))
  } catch { gardenTotal = 0 }
  const [gardenMessage, setGardenMessage] = useState('')
  const activeGoal = asArray(MICRO_GOALS).find((g) => g.id === goals.activeGoalId)
  const restedToday = restDays.includes(todayStr)
  const completeActiveGoal = () => {
    if (!activeGoal) return
    change('goals', {
      ...goals,
      activeGoalId: null,
      completed: [...goalsCompleted, { id: activeGoal.id, date: todayStr }],
    })
    setGardenMessage('¡Hecho! Una flor más en tu jardín. 🌸')
  }
  const restToday = () => {
    if (!restedToday) {
      change('goals', { ...goals, restDays: [...restDays, todayStr] })
    }
    setGardenMessage('Descansar también cuenta, y también suma a tu jardín. Nada se pierde por pausar. ✨')
  }

  // 8. Personalización
  const toggleFavorite = (key) => {
    const next = favorites.includes(key)
      ? favorites.filter((k) => k !== key)
      : [...favorites, key]
    change('prefs', { ...prefs, favorites: next })
  }
  const selectedGoal = asArray(PERSONAL_GOALS).find((g) => g.id === prefs.goal)

  // 9. Microcápsulas
  const [openCapsule, setOpenCapsule] = useState(null)
  const [speakingId, setSpeakingId] = useState(null)
  const utteranceRef = useRef(null)
  const stopSpeaking = () => {
    try { window.speechSynthesis?.cancel() } catch { /* sin síntesis */ }
    utteranceRef.current = null
    setSpeakingId(null)
  }
  useEffect(() => () => {
    try { window.speechSynthesis?.cancel() } catch { /* sin síntesis */ }
  }, [])
  const speakCapsule = (capsule) => {
    if (!('speechSynthesis' in window)) return
    stopSpeaking()
    const utterance = new SpeechSynthesisUtterance(
      `${capsule.title}. ${capsule.body}`,
    )
    utterance.lang = 'es-MX'
    const voice = window.speechSynthesis.getVoices()
      .find((v) => v.lang?.toLowerCase().startsWith('es-mx'))
      || window.speechSynthesis.getVoices()
        .find((v) => v.lang?.toLowerCase().startsWith('es'))
    if (voice) utterance.voice = voice
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    utteranceRef.current = utterance
    setSpeakingId(capsule.id)
    window.speechSynthesis.speak(utterance)
  }
  const toggleCapsuleRead = (id) => {
    const next = capsulesRead.includes(String(id))
      ? capsulesRead.filter((c) => c !== String(id))
      : [...capsulesRead, String(id)]
    change('capsules_read', next)
  }

  const routineItems = [
    { id: 'screens', label: 'Bajar el brillo y alejar pantallas un rato' },
    { id: 'tomorrow', label: 'Dejar anotado lo de mañana, para soltarlo por hoy' },
    { id: 'body', label: 'Agua, baño y ropa cómoda' },
    { id: 'breath', label: 'Tres respiraciones lentas, sin exigirme dormir ya' },
  ]

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Encabezado con acceso rápido */}
      <section aria-labelledby="care-home-title" className="doodle-card p-5 sm:p-8 space-y-4 min-w-0">
        <div className="space-y-2 min-w-0">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-alt border-2 border-ink text-xs font-bold">
            <Flower2 className="w-4 h-4" aria-hidden="true" />
            Tu rincón de autocuidado
          </span>
          <h2 id="care-home-title" className="font-doodle text-4xl sm:text-5xl font-bold leading-tight break-words">
            Mi espacio 🌿
          </h2>
          <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
            Aquí no hay rachas que cuidar ni puntos que perder. Solo herramientas
            cortitas para conocerte y bajar el ritmo, a tu manera y sin culpa.
          </p>
          {selectedGoal && (
            <p className="p-3 rounded-xl bg-mint/30 border-2 border-dashed border-ink text-sm font-semibold break-words">
              🎯 Tu objetivo elegido: <strong>{selectedGoal.label}</strong>.
              Puedes cambiarlo o quitarlo cuando quieras, más abajo.
            </p>
          )}
        </div>

        {favorites.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-doodle text-xl font-bold inline-flex items-center gap-2">
              <Star className="w-5 h-5" aria-hidden="true" /> Tus favoritas primero
            </h3>
            <div className="flex flex-wrap gap-2">
              {favorites.map((key) => {
                const Icon = TOOL_META[key].icon
                return (
                  <DoodleButton key={key} variant="sun" size="sm" onClick={() => openTool(key)}>
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{TOOL_META[key].label}</span>
                  </DoodleButton>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <DoodleButton variant="mint" size="lg" onClick={() => onOpenCheckin?.()}>
            <HeartPulse className="w-5 h-5" aria-hidden="true" />
            <span>Check-in de 20 s</span>
          </DoodleButton>
          <DoodleButton variant="sun" size="lg" onClick={() => onOpenPlan?.()}>
            <BookHeart className="w-5 h-5" aria-hidden="true" />
            <span>Mi plan de calma</span>
          </DoodleButton>
          <DoodleButton variant="coral" size="lg" onClick={() => onOpenSupport?.()}>
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            <span>Ayuda urgente</span>
          </DoodleButton>
        </div>
      </section>

      {/* 2. Revisión semanal */}
      <Section
        id="care-review"
        icon={TrendingUp}
        tone="bg-mint"
        title="Tu semana, en resumen"
        intro="Una mirada amable a tus últimos registros. Son asociaciones para conocerte, no causas ni diagnósticos."
      >
        {review.n < 5 ? (
          <p className="p-4 rounded-xl bg-paper-alt border-2 border-dashed border-ink text-sm font-semibold leading-relaxed">
            Todavía hay poquitos registros esta semana ({review.n}).
            Con unos cuantos check-ins más, aquí verás qué palabras y contextos
            coincidieron con tus días. Sin prisa: cada registro suma cuando puedas. 🌱
          </p>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              Esta semana reuniste <strong>{review.n} registros</strong>. Gracias
              por darte esos momentos de pausa.
            </p>
            {review.words.length > 0 && (
              <p className="break-words">
                Las palabras que más coincidieron con tu semana:{' '}
                <strong>{review.words.join(', ')}</strong>.
              </p>
            )}
            {review.contexts.length > 0 && (
              <p className="break-words">
                Los contextos que coincidieron con esos días:{' '}
                <strong>{review.contexts.join(', ')}</strong>. Que coincidan no
                significa que sean la causa; solo es una pista para observarte
                con curiosidad.
              </p>
            )}
            {review.averages.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {review.averages.map(({ key, value }) => (
                  <li key={key} className="p-3 rounded-xl bg-paper border-2 border-ink font-semibold break-words">
                    Promedio de {key}: <strong>{value}</strong>
                  </li>
                ))}
              </ul>
            )}
            {review.insights.map((insight) => (
              <p key={insight} className="p-3 rounded-xl bg-mint/25 border-2 border-dashed border-ink font-semibold break-words">
                {insight}
              </p>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <DoodleButton variant="paper" size="sm" onClick={() => onOpenCheckin?.()}>
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
            <span>Hacer un check-in ahora</span>
          </DoodleButton>
        </div>
      </Section>

      {/* 3. Diario guiado */}
      <Section
        id={SECTION_IDS.diary}
        icon={NotebookPen}
        tone="bg-sun"
        title="Diario guiado · 2 minutos"
        intro="Una pregunta cortita al día. Escribe lo que salga, sin corregir ni hacerlo bonito."
      >
        {diarySkipped ? (
          <div className="space-y-3">
            <p className="p-4 rounded-xl bg-paper-alt border-2 border-dashed border-ink text-sm font-semibold">
              Hoy no, y está perfecto. El diario te espera mañana, sin reclamos. 💛
            </p>
            <DoodleButton variant="paper" size="sm" onClick={() => setDiarySkipped(false)}>
              <span>Mejor sí quiero escribir</span>
            </DoodleButton>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="p-4 rounded-xl bg-sun/25 border-2 border-ink font-doodle text-xl leading-snug break-words">
              {prompt || '¿Qué necesitas hoy, aunque sea algo chiquito?'}
            </p>
            <div className="space-y-1">
              <label htmlFor="care-diary-text" className="text-sm font-bold">
                Tu respuesta de hoy
              </label>
              <textarea
                id="care-diary-text"
                value={diaryText}
                onChange={(e) => setDiaryText(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Escribe con confianza… esto queda solo en tu celular."
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <DoodleButton variant="mint" size="sm" onClick={saveDiary}>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Guardar entrada</span>
              </DoodleButton>
              <DoodleButton variant="paper" size="sm" onClick={anotherPrompt}>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Otro prompt</span>
              </DoodleButton>
              <DoodleButton
                variant="paper"
                size="sm"
                onClick={() => {
                  setDiaryText('')
                  setDiaryMessage('Listo, se borró de la pantalla sin guardarse. A veces escribir y soltar es suficiente. 🍃')
                }}
              >
                <span>Escribir sin guardar</span>
              </DoodleButton>
              <DoodleButton
                variant="paper"
                size="sm"
                onClick={() => { setDiaryText(''); setDiarySkipped(true); setDiaryMessage('') }}
              >
                <span>Hoy no</span>
              </DoodleButton>
            </div>
            {diaryMessage && (
              <p role="status" className="text-sm font-semibold text-ink/85">{diaryMessage}</p>
            )}
          </div>
        )}

        {diary.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-doodle text-xl font-bold">Tus últimas entradas</h3>
            <ul className="space-y-2">
              {diary.slice(0, 5).map((entry) => (
                <li key={entry.id || entry.createdAt} className="p-3 rounded-xl bg-paper border-2 border-ink space-y-1 min-w-0">
                  <p className="text-xs font-extrabold text-ink/75">
                    {formatDateLabel(entry.date || entry.createdAt)}
                    {entry.prompt ? ` · ${entry.prompt}` : ''}
                  </p>
                  <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{entry.text}</p>
                  <button
                    type="button"
                    onClick={() => change('diary', diary.filter((d) => d !== entry))}
                    aria-label={`Borrar entrada del ${formatDateLabel(entry.date || entry.createdAt)}`}
                    className="min-h-11 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-bold text-xs underline decoration-2 cursor-pointer hover:bg-coral/25"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Borrar esta entrada
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* 4. Programa semana de exámenes */}
      <Section
        id={SECTION_IDS.exam}
        icon={GraduationCap}
        tone="bg-coral"
        title="Semana de exámenes · 7 días"
        intro="Un programa de autocuidado de máximo 5 minutos al día. No es terapia ni sustituye apoyo profesional; es compañía práctica para una semana pesada. Puedes pausarlo o retomarlo cuando quieras, sin perder lo avanzado."
      >
        <div className="flex flex-wrap gap-2">
          {!examStarted && (
            <DoodleButton
              variant="mint"
              size="sm"
              onClick={() => change('exam', { startedAt: new Date().toISOString(), completedDays: [], paused: false })}
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Empezar el programa</span>
            </DoodleButton>
          )}
          {examStarted && !examPaused && (
            <DoodleButton variant="paper" size="sm" onClick={() => change('exam', { ...exam, paused: true })}>
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Pausar programa</span>
            </DoodleButton>
          )}
          {examStarted && examPaused && (
            <DoodleButton variant="mint" size="sm" onClick={() => change('exam', { ...exam, paused: false })}>
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Retomar programa</span>
            </DoodleButton>
          )}
          <DoodleButton variant="coral" size="sm" onClick={() => onOpenSosTool?.()}>
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
            <span>SOS Calma ahora</span>
          </DoodleButton>
          <DoodleButton variant="paper" size="sm" onClick={() => onOpenSupport?.()}>
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            <span>Red de Apoyo</span>
          </DoodleButton>
        </div>
        {examStarted && examPaused && (
          <p role="status" className="text-sm font-semibold">
            Programa en pausa. Tu avance se queda guardado tal cual. 💛
          </p>
        )}
        {examStarted && examStatus.currentDay === null && (
          <p role="status" className="p-3 rounded-xl bg-mint/30 border-2 border-dashed border-ink text-sm font-semibold">
            Completaste los 7 días. Sea como haya salido la semana, te acompañaste
            en el camino, y eso cuenta mucho. 🌸
          </p>
        )}

        {examStarted && (
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold mb-1">
              <span>Tu avance</span>
              <span>{examStatus.completed.size} de 7 días 🌿</span>
            </div>
            <div className="h-4 rounded-full border-2 border-ink bg-white overflow-hidden" role="progressbar"
              aria-valuenow={examStatus.completed.size} aria-valuemin={0} aria-valuemax={7}
              aria-label="Días completados del programa">
              <motion.div className="h-full bg-mint progress-alive rounded-full"
                initial={false}
                animate={{ width: `${(examStatus.completed.size / 7) * 100}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
            </div>
          </div>
        )}
        <ol className="space-y-3">
          {asArray(EXAM_PROGRAM).map((item, index) => {
            const day = item.day ?? index + 1
            const done = examStatus.completed.has(day)
            const isCurrent = examStarted && !examPaused && examStatus.currentDay === day
            return (
              <li
                key={day}
                className={`p-4 rounded-xl border-2 border-ink space-y-2 min-w-0 ${done ? 'bg-mint/25' : isCurrent ? 'bg-sun/25' : 'bg-paper'}`}
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-white border-2 border-ink font-extrabold text-sm">
                    {done ? <span className="pop-in inline-block">✓</span> : day}
                  </span>
                  <h3 className="font-doodle text-xl font-bold leading-tight break-words min-w-0">
                    Día {day}: {item.title}
                  </h3>
                  {Number.isFinite(item.minutes) && (
                    <span className="text-xs font-extrabold px-2 py-1 rounded-full bg-white border-2 border-ink">
                      {item.minutes} min
                    </span>
                  )}
                  {isCurrent && (
                    <span className="text-xs font-extrabold px-2 py-1 rounded-full bg-sun border-2 border-ink">
                      Te toca hoy, si quieres
                    </span>
                  )}
                </div>
                {asArray(item.steps).length > 0 && (
                  <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed">
                    {item.steps.map((step) => (
                      <li key={step} className="break-words">{step}</li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {item.tool && (
                    <DoodleButton variant="paper" size="sm" onClick={() => openTool(item.tool)}>
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>
                        Abrir herramienta: {TOOL_META[item.tool]?.label || item.tool}
                      </span>
                    </DoodleButton>
                  )}
                  <button
                    type="button"
                    aria-pressed={done}
                    onClick={() => toggleExamDay(day)}
                    className={chipClass(done)}
                  >
                    {done ? '✓ Día hecho (toca para desmarcar)' : 'Marcar día como hecho'}
                  </button>
                </div>
              </li>
            )
          })}
        </ol>
      </Section>

      {/* 5. Dormir */}
      <Section
        id={SECTION_IDS.sleep}
        icon={MoonStar}
        tone="bg-mint"
        title="Dormir y desconectar"
        intro="Una rutina breve para bajar revoluciones y un registro sencillo de tu sueño. Solo para conocerte: no hay horas «correctas» ni calificaciones."
      >
        <fieldset className="space-y-2">
          <legend className="font-doodle text-xl font-bold">Rutina de desconexión de hoy</legend>
          <p className="text-xs font-semibold text-ink/75">
            Esta lista no se guarda; es solo una guía para esta noche.
          </p>
          <ul className="space-y-2">
            {routineItems.map((item) => (
              <li key={item.id}>
                <label className="flex items-center gap-3 min-h-11 p-3 rounded-xl bg-paper border-2 border-ink cursor-pointer font-semibold text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(routine[item.id])}
                    onChange={(e) => setRoutine((prev) => ({ ...prev, [item.id]: e.target.checked }))}
                    className="w-5 h-5 shrink-0 accent-[#1A1A1A] cursor-pointer"
                  />
                  <span className="break-words">{item.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        <div className="space-y-3">
          <h3 className="font-doodle text-xl font-bold">Registro de sueño</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 min-w-0">
              <label htmlFor="care-sleep-bedtime" className="text-sm font-bold">
                Hora en que te acostaste
              </label>
              <input
                id="care-sleep-bedtime"
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1 min-w-0">
              <label htmlFor="care-sleep-wake" className="text-sm font-bold">
                Hora en que despertaste
              </label>
              <input
                id="care-sleep-wake"
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-bold">¿Cómo sentiste tu descanso? (1 a 5)</legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={sleepQuality === value}
                  aria-label={`Calidad de descanso ${value} de 5`}
                  onClick={() => setSleepQuality(sleepQuality === value ? null : value)}
                  className={`${chipClass(sleepQuality === value)} min-w-11`}
                >
                  {value}
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-ink/75">
              1 = muy inquieto · 5 = reparador. Puedes saltarte este paso.
            </p>
          </fieldset>
          <DoodleButton variant="mint" size="sm" onClick={saveSleep}>
            <MoonStar className="w-4 h-4" aria-hidden="true" />
            <span>Guardar registro de hoy</span>
          </DoodleButton>
          {sleepMessage && (
            <p role="status" className="text-sm font-semibold text-ink/85">{sleepMessage}</p>
          )}
          {recentSleep.length > 0 && (
            <ul className="space-y-2">
              {recentSleep.map((entry) => {
                const duration = sleepDuration(entry.bedtime, entry.wake || entry.wakeTime)
                return (
                  <li key={entry.id || entry.date} className="p-3 rounded-xl bg-paper border-2 border-ink text-sm font-semibold break-words">
                    {formatDateLabel(entry.date)} · {entry.bedtime || '—'} → {entry.wake || entry.wakeTime || '—'}
                    {duration ? ` · aprox. ${duration}` : ''}
                    {Number.isFinite(entry.quality) ? ` · descanso ${entry.quality}/5` : ''}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="font-doodle text-xl font-bold">Sonidos para acompañar la noche</h3>
          <SleepSounds />
        </div>
      </Section>

      {/* 6. Recordatorios sin servidor */}
      <Section
        id="care-reminders"
        icon={AlarmClock}
        tone="bg-sun"
        title="Recordatorios amables"
        intro="Tú decides si agregas un aviso a tu calendario: EmotiLab no te manda mensajes ni avisos por su cuenta. El texto del aviso es neutro y apagarlo es tan fácil como borrarlo de tu calendario."
      >
        <div className="space-y-3">
          <div className="space-y-1 max-w-xs">
            <label htmlFor="care-ics-time" className="text-sm font-bold">
              Hora de tu pausa
            </label>
            <input
              id="care-ics-time"
              type="time"
              value={reminders.icsTime || ''}
              onChange={(e) => updateReminders({ icsTime: e.target.value || null })}
              className={inputClass}
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-bold">Días de la pausa</legend>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => (
                <button
                  key={day.code}
                  type="button"
                  aria-pressed={icsDays.includes(day.value)}
                  aria-label={`Pausa los ${day.long}s`}
                  onClick={() => toggleIcsDay(day.value)}
                  className={`${chipClass(icsDays.includes(day.value))} min-w-11`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <DoodleButton variant="mint" size="sm" onClick={downloadIcs}>
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Guardar aviso en mi calendario</span>
            </DoodleButton>
          </div>
          {icsMessage && (
            <p role="status" className="text-sm font-semibold text-ink/85">{icsMessage}</p>
          )}
        </div>

        <div className="space-y-2 p-4 rounded-xl bg-paper border-2 border-dashed border-ink">
          <div className="space-y-1">
            <label htmlFor="care-next-pause" className="text-sm font-bold inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              Mi próxima pausa
            </label>
            <input
              id="care-next-pause"
              type="datetime-local"
              value={nextPauseInputValue}
              onChange={(e) => updateReminders({
                nextPause: e.target.value ? new Date(e.target.value).toISOString() : null,
              })}
              className={inputClass}
            />
          </div>
          <p className="text-sm font-semibold text-ink/85">
            {nextPauseLabel
              ? `Tu próxima pausa quedó para el ${nextPauseLabel}. Si se mueve, no pasa nada: la ajustas y ya.`
              : 'Si quieres, aparta un momento concreto para tu próxima pausa. Solo queda guardado aquí.'}
          </p>
        </div>

        <DoodleButton
          variant="paper"
          size="sm"
          onClick={() => {
            change('reminders', { nextPause: null, icsTime: null, icsDays: [] })
            setIcsMessage('Recordatorios borrados. Puedes volver a crearlos cuando quieras, o no.')
          }}
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>Borrar mis recordatorios</span>
        </DoodleButton>
      </Section>

      {/* 7. Jardín amable y micro-metas */}
      <Section
        id={SECTION_IDS.garden}
        icon={Flower2}
        tone="bg-mint"
        title="Tu jardín amable"
        intro="Cada pausa, entrada o descanso hace crecer tu jardín. Aquí nada baja, nada se marchita y nada se pierde por faltar un día."
      >
        <div className="p-4 rounded-xl bg-paper border-2 border-ink space-y-2">
          <p className="font-doodle text-2xl font-bold">
            {gardenTotal} {gardenTotal === 1 ? 'flor y estrella' : 'flores y estrellas'} en tu jardín
          </p>
          {gardenTotal > 0 ? (
            <>
              <div aria-hidden="true" className="flex flex-wrap gap-1 text-xl leading-none">
                {Array.from({ length: Math.min(gardenTotal, 60) }, (_, i) => (
                  <span key={i} className="pop-in inline-block" style={{ animationDelay: `${Math.min(i, 24) * 45}ms` }}>{i % 2 === 0 ? '🌸' : '✨'}</span>
                ))}
              </div>
              {gardenTotal > 60 && (
                <p className="text-xs font-bold text-ink/75">
                  Se muestran 60; tu jardín completo suma {gardenTotal}. 🌸✨
                </p>
              )}
            </>
          ) : (
            <p className="text-sm font-semibold text-ink/85">
              Tu jardín está listo para su primera flor: un check-in, una
              entrada de diario o un descanso de hoy ya cuentan. 🌱
            </p>
          )}
          <p className="text-xs font-semibold text-ink/75">
            Micro-metas completadas: {goalsCompleted.length} · Días de descanso
            registrados: {restDays.length}
          </p>
        </div>

        <fieldset className="space-y-2">
          <legend className="font-doodle text-xl font-bold">
            Elige una micro-meta para hoy
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {asArray(MICRO_GOALS).map((goal) => (
              <button
                key={goal.id}
                type="button"
                aria-pressed={goals.activeGoalId === goal.id}
                onClick={() => change('goals', {
                  ...goals,
                  activeGoalId: goals.activeGoalId === goal.id ? null : goal.id,
                })}
                className={`${chipClass(goals.activeGoalId === goal.id)} text-left`}
              >
                {goals.activeGoalId === goal.id ? '✓ ' : ''}{goal.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-2">
          <DoodleButton variant="mint" size="sm" disabled={!activeGoal} onClick={completeActiveGoal}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{activeGoal ? `Marcar hecha: ${activeGoal.label}` : 'Elige una micro-meta primero'}</span>
          </DoodleButton>
          <DoodleButton variant="sun" size="sm" onClick={restToday} ariaPressed={restedToday}>
            <MoonStar className="w-4 h-4" aria-hidden="true" />
            <span>{restedToday ? 'Hoy ya descansas ✓' : 'Hoy descanso'}</span>
          </DoodleButton>
        </div>
        {gardenMessage && (
          <p role="status" className="text-sm font-semibold text-ink/85">{gardenMessage}</p>
        )}
      </Section>

      {/* 8. Personalización */}
      <Section
        id="care-personalize"
        icon={Star}
        tone="bg-sun"
        title="Hazlo a tu manera"
        intro="Esto solo reordena tu inicio y queda guardado solo en tu celular. No te pone etiquetas ni esconde nada: todas las secciones siguen aquí."
      >
        <fieldset className="space-y-2">
          <legend className="font-doodle text-xl font-bold">
            Un objetivo para ti (opcional)
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {asArray(PERSONAL_GOALS).map((goal) => (
              <button
                key={goal.id}
                type="button"
                aria-pressed={prefs.goal === goal.id}
                onClick={() => change('prefs', {
                  ...prefs,
                  goal: prefs.goal === goal.id ? null : goal.id,
                })}
                className={`${chipClass(prefs.goal === goal.id)} text-left`}
              >
                {prefs.goal === goal.id ? '✓ ' : ''}{goal.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <DoodleButton
              variant="paper"
              size="sm"
              onClick={() => change('prefs', { ...prefs, goal: null })}
            >
              <span>{prefs.goal ? 'Quitar mi objetivo' : 'Saltar por ahora'}</span>
            </DoodleButton>
          </div>
          <p className="text-xs font-semibold text-ink/75">
            Sin objetivo también está perfecto; puedes elegir uno después o nunca.
          </p>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="font-doodle text-xl font-bold">
            Herramientas favoritas
          </legend>
          <p className="text-xs font-semibold text-ink/75">
            Las que marques aparecen primero como accesos rápidos en esta vista.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FAVORITE_KEYS.map((key) => {
              const Icon = TOOL_META[key].icon
              return (
                <li key={key}>
                  <label className="flex items-center gap-3 min-h-11 p-3 rounded-xl bg-paper border-2 border-ink cursor-pointer font-semibold text-sm">
                    <input
                      type="checkbox"
                      checked={favorites.includes(key)}
                      onChange={() => toggleFavorite(key)}
                      className="w-5 h-5 shrink-0 accent-[#1A1A1A] cursor-pointer"
                    />
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="break-words">{TOOL_META[key].label}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
      </Section>

      {/* 9. Microcápsulas */}
      <Section
        id={SECTION_IDS.capsules}
        icon={BookHeart}
        tone="bg-coral"
        title="Microcápsulas para leer o escuchar"
        intro="Textos breves con su fuente, para cuando quieras entender un poquito más. Léelas a tu ritmo; marcarlas como leídas es solo para ti."
      >
        <ul className="space-y-3">
          {asArray(CAPSULES).map((capsule) => {
            const isOpen = openCapsule === capsule.id
            const isRead = capsulesRead.includes(String(capsule.id))
            const panelId = `care-capsule-${capsule.id}`
            return (
              <li key={capsule.id} className="rounded-xl border-2 border-ink bg-paper min-w-0 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenCapsule(isOpen ? null : capsule.id)}
                  className="w-full min-h-11 flex items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-paper-alt"
                >
                  <span className="font-doodle text-xl font-bold leading-tight break-words min-w-0">
                    {capsule.title}
                    {isRead && (
                      <span className="ml-2 align-middle text-xs font-sans font-extrabold px-2 py-1 rounded-full bg-mint border-2 border-ink">
                        Leída ✓
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div id={panelId} className="px-4 pb-4 space-y-3">
                    <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                      {capsule.body}
                    </p>
                    <p className="text-xs font-semibold text-ink/80 break-words">
                      {capsule.author && <>Autoría: {capsule.author}. </>}
                      {capsule.date && <>Fecha: {formatDateLabel(capsule.date) || capsule.date}. </>}
                      {capsule.source && (
                        <>
                          Fuente:{' '}
                          {capsule.sourceUrl ? (
                            <a
                              href={capsule.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-2 font-bold break-all"
                            >
                              {capsule.source}
                            </a>
                          ) : capsule.source}
                        </>
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {speakingId === capsule.id ? (
                        <DoodleButton variant="coral" size="sm" onClick={stopSpeaking}>
                          <Square className="w-4 h-4" aria-hidden="true" />
                          <span>Detener lectura</span>
                        </DoodleButton>
                      ) : (
                        <DoodleButton variant="paper" size="sm" onClick={() => speakCapsule(capsule)}>
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          <span>Escuchar cápsula</span>
                        </DoodleButton>
                      )}
                      <button
                        type="button"
                        aria-pressed={isRead}
                        onClick={() => toggleCapsuleRead(capsule.id)}
                        className={chipClass(isRead)}
                      >
                        {isRead ? '✓ Leída (toca para desmarcar)' : 'Marcar como leída'}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {asArray(CAPSULES).length === 0 && (
          <p className="text-sm font-semibold text-ink/85">
            Pronto habrá cápsulas nuevas por aquí. 🌿
          </p>
        )}
      </Section>

      {/* 10. Cierre */}
      <section aria-labelledby="care-close-title" className="doodle-card p-5 sm:p-6 space-y-4 min-w-0">
        <h2 id="care-close-title" className="font-doodle text-2xl sm:text-3xl font-bold leading-tight">
          Para llevar contigo
        </h2>
        <p className="text-sm text-ink/85 leading-relaxed">
          Si vas a terapia o quieres revisar tus datos, desde aquí llegas directo.
          Tú decides qué compartes y qué se queda solo en tu celular.
        </p>
        <div className="flex flex-wrap gap-3">
          <DoodleButton variant="mint" size="lg" onClick={() => onOpenReport?.()}>
            <FileText className="w-5 h-5" aria-hidden="true" />
            <span>Informe para terapia</span>
          </DoodleButton>
          <DoodleButton variant="paper" size="lg" onClick={() => onOpenPrivacyPanel?.()}>
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            <span>Privacidad y mis datos</span>
          </DoodleButton>
          <DoodleButton variant="coral" size="lg" onClick={() => onOpenSupport?.()}>
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            <span>Ayuda urgente</span>
          </DoodleButton>
        </div>
      </section>
    </div>
  )
}
