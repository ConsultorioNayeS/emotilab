import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BODY_SENSATIONS, CAPSULES, CONTEXT_TAGS, DIARY_PROMPTS, EMOTION_WORDS,
  EXAM_PROGRAM, MICRO_GOALS, PERSONAL_GOALS, buildICS, examDayStatus,
  gardenCount, normalizeCheckins, normalizeCopingPlan, normalizeDiaryEntries,
  normalizeExamProgress, normalizeGoalsState, normalizeReminders,
  normalizeSleepLogs, normalizeWellnessPrefs, promptForDate, weeklyReview,
} from './wellness.js'

const checkin = (overrides = {}) => ({
  id: 'c1', createdAt: '2026-12-07T10:00:00.000Z', date: '2026-12-07',
  energy: 3, pleasantness: 4, words: ['calma', 'alivio'],
  body: 'tensión en hombros', tags: ['examen'],
  ...overrides,
})

test('constantes con los tamaños e ids esperados', () => {
  assert.equal(EMOTION_WORDS.length, 32)
  assert.equal(new Set(EMOTION_WORDS).size, 32)
  assert.ok(BODY_SENSATIONS.length >= 8 && BODY_SENSATIONS.length <= 10)
  assert.deepEqual(CONTEXT_TAGS.map((t) => t.id), [
    'dormi_mal', 'examen', 'cafe', 'conflicto', 'ejercicio', 'menstruacion',
    'entrega', 'familia', 'dinero', 'transporte',
  ])
  assert.equal(DIARY_PROMPTS.length, 14)
  assert.deepEqual(PERSONAL_GOALS.map((g) => g.id), [
    'examenes', 'sueno', 'ansiedad_social', 'concentracion', 'animo', 'calma',
  ])
  assert.equal(MICRO_GOALS.length, 10)
  assert.ok(MICRO_GOALS.some((g) => g.id === 'descansar'))
  assert.ok(MICRO_GOALS.every((g) => g.id && g.label && g.kind))
})

test('normalizeCheckins filtra inválidos, deduplica y ordena desc', () => {
  const older = checkin({ id: 'a', createdAt: '2026-12-01T10:00:00.000Z', date: '2026-12-01' })
  const newer = checkin({ id: 'b' })
  const result = normalizeCheckins([
    older, newer, newer,
    checkin({ id: 'c', energy: 99 }),
    checkin({ id: 'd', date: '2026-02-30' }),
    checkin({ id: 'e', createdAt: 'no-es-fecha' }),
    null, 'texto',
  ])
  assert.deepEqual(result.map((item) => item.id), ['b', 'a'])
  assert.equal(normalizeCheckins('no-es-lista'), null)
  assert.equal(normalizeCheckins(null), null)
})

test('normalizeCheckins limita palabras a 2 válidas y tags a ids válidos', () => {
  const [item] = normalizeCheckins([checkin({
    words: ['calma', 'inventada', 'alivio', 'enojo'],
    tags: ['examen', 'inventado', 'examen'],
    energy: null, pleasantness: null, body: null,
  })])
  assert.deepEqual(item.words, ['calma', 'alivio'])
  assert.deepEqual(item.tags, ['examen'])
  assert.equal(item.energy, null)
})

test('normalizeDiaryEntries y normalizeSleepLogs validan y deduplican', () => {
  const diary = normalizeDiaryEntries([
    { id: 'd1', createdAt: '2026-12-07T10:00:00.000Z', date: '2026-12-07', prompt: 'Hola', text: 'Hoy fue un día tranquilo.' },
    { id: 'd1', createdAt: '2026-12-07T10:00:00.000Z', date: '2026-12-07', prompt: 'Hola', text: 'Duplicado.' },
    { id: 'd2', createdAt: '2026-12-07T10:00:00.000Z', date: '2026-12-07', prompt: 'Hola', text: '   ' },
    { id: 'd3', createdAt: 'mala', date: '2026-12-07', prompt: '', text: 'Texto.' },
  ])
  assert.deepEqual(diary.map((item) => item.id), ['d1'])
  assert.equal(normalizeDiaryEntries({}), null)

  const sleep = normalizeSleepLogs([
    { id: 's1', date: '2026-12-06', bedtime: '23:30', wake: '07:00', quality: 4 },
    { id: 's2', date: '2026-12-07', bedtime: null, wake: null, quality: null },
    { id: 's2', date: '2026-12-07', bedtime: '22:00', wake: '06:00', quality: 5 },
    { id: 's3', date: '2026-12-07', bedtime: '25:00', wake: '07:00', quality: 3 },
    { id: 's4', date: '2026-12-07', bedtime: '23:00', wake: '07:00', quality: 9 },
  ])
  assert.deepEqual(sleep.map((item) => item.id), ['s2', 's1'])
  assert.equal(normalizeSleepLogs(42), null)
})

test('normalizadores de objetos devuelven null si son inválidos', () => {
  assert.equal(normalizeCopingPlan(null), null)
  assert.equal(normalizeCopingPlan({ signals: 123 }), null)
  const plan = normalizeCopingPlan({
    signals: '  hombros tensos  ',
    strategies: ['respirar lento', '', 'caminar', 'escribir', 'extra'],
    peoplePlaces: 'mi cuarto', meansSafety: 'guardar objetos con una amistad',
    updatedAt: '2026-12-07T10:00:00.000Z',
  })
  assert.equal(plan.signals, 'hombros tensos')
  assert.deepEqual(plan.strategies, ['respirar lento', 'caminar', 'escribir'])

  assert.equal(normalizeWellnessPrefs({ goal: 'inventado', favorites: [] }), null)
  assert.deepEqual(
    normalizeWellnessPrefs({ goal: 'sueno', favorites: ['a', 'a', ' b '] }),
    { goal: 'sueno', favorites: ['a', 'b'] },
  )

  assert.equal(normalizeExamProgress('texto'), null)
  assert.deepEqual(
    normalizeExamProgress({ startedAt: null, completedDays: [3, 1, 3, 9, 0], paused: true }),
    { startedAt: null, completedDays: [1, 3], paused: true },
  )

  assert.equal(normalizeGoalsState([]), null)
  const goals = normalizeGoalsState({
    activeGoalId: 'descansar',
    completed: [
      { id: 'descansar', date: '2026-12-07' },
      { id: 'descansar', date: '2026-12-07' },
      { id: 'descansar', date: '2026-12-06' },
      { id: 'x', date: 'no-es-fecha' },
    ],
    restDays: ['2026-12-07', '2026-12-07', 'mala'],
  })
  assert.equal(goals.completed.length, 2)
  assert.deepEqual(goals.restDays, ['2026-12-07'])

  assert.equal(normalizeReminders({ icsTime: '99:99' }), null)
  assert.deepEqual(
    normalizeReminders({ nextPause: null, icsTime: '18:00', icsDays: [5, 1, 1, 9] }),
    { nextPause: null, icsTime: '18:00', icsDays: [1, 5] },
  )
})

test('weeklyReview con pocos registros explica sin culpa', () => {
  const review = weeklyReview({
    checkins: [checkin(), checkin({ id: 'c2', date: '2026-11-01', createdAt: '2026-11-01T10:00:00.000Z' })],
  }, '2026-12-07')
  assert.equal(review.n, 1)
  assert.equal(review.enoughData, false)
  assert.match(review.message, /pocos|1 registro/)
  assert.doesNotMatch(review.message, /porque|causa|provoca|debido a|diagn/i)
})

test('weeklyReview con datos suficientes resume sin lenguaje causal', () => {
  const checkins = [1, 2, 3, 4, 5].map((day) => checkin({
    id: `c${day}`,
    date: `2026-12-0${day + 2}`,
    createdAt: `2026-12-0${day + 2}T10:00:00.000Z`,
    words: ['calma'], tags: ['ejercicio'], energy: 4, pleasantness: 5,
  }))
  checkins.push(checkin({ id: 'viejo', date: '2026-11-20', createdAt: '2026-11-20T10:00:00.000Z' }))
  const review = weeklyReview({
    checkins,
    moods: { '2026-12-07': 'calm' },
    logs: [
      { id: 'l1', createdAt: '2026-12-07T12:00:00.000Z' },
      { id: 'l2', createdAt: '2026-12-07T13:00:00.000Z', demo: true },
    ],
    sleep: [
      { id: 's1', date: '2026-12-06', bedtime: '23:00', wake: '07:00', quality: 4 },
      { id: 's2', date: '2026-12-07', bedtime: '23:30', wake: '07:30', quality: 2 },
    ],
  }, '2026-12-07')
  assert.equal(review.n, 5)
  assert.equal(review.enoughData, true)
  assert.deepEqual(review.topWords[0], { word: 'calma', count: 5 })
  assert.deepEqual(review.topTags[0], { tag: 'ejercicio', count: 5 })
  assert.equal(review.avgEnergy, 4)
  assert.equal(review.avgPleasantness, 5)
  assert.equal(review.pauses, 1)
  assert.equal(review.sleepNights, 2)
  assert.equal(review.avgSleepQuality, 3)
  assert.doesNotMatch(review.message, /porque|causa|provoca|debido a|diagn|trastorno/i)
})

test('promptForDate es estable y rota entre días', () => {
  assert.equal(promptForDate('2026-12-07'), promptForDate('2026-12-07'))
  assert.ok(DIARY_PROMPTS.includes(promptForDate('2026-12-07')))
  const prompts = new Set(
    Array.from({ length: 14 }, (_, i) => promptForDate(`2026-12-${String(i + 1).padStart(2, '0')}`)),
  )
  assert.equal(prompts.size, 14)
})

test('buildICS genera un iCalendar semanal válido y neutro', () => {
  const ics = buildICS({ time: '18:00', days: [1, 3, 5] })
  assert.match(ics, /BEGIN:VCALENDAR/)
  assert.match(ics, /BEGIN:VEVENT/)
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR/)
  assert.match(ics, /DTSTART:\d{8}T180000/)
  assert.match(ics, /SUMMARY:Pausa EmotiLab/)
  assert.match(ics, /END:VCALENDAR/)
  const defaults = buildICS()
  assert.match(defaults, /BYDAY=MO,TU,WE,TH,FR/)
})

test('gardenCount suma registros, programa, metas y descansos', () => {
  assert.equal(gardenCount({}), 0)
  assert.equal(gardenCount(), 0)
  const count = gardenCount({
    checkins: [checkin(), checkin({ id: 'c2' })],
    diary: [{ id: 'd1' }],
    logs: [{ id: 'l1' }, { id: 'l2', demo: true }],
    exam: { completedDays: [1, 2, 2] },
    goals: {
      completed: [{ id: 'descansar', date: '2026-12-07' }],
      restDays: ['2026-12-07', '2026-12-06'],
    },
  })
  assert.equal(count, 2 + 1 + 1 + 2 + 1 + 2)
})

test('examDayStatus indica el siguiente día y el cierre', () => {
  assert.deepEqual(examDayStatus(null), { nextDay: 1, done: false, completedCount: 0 })
  assert.deepEqual(
    examDayStatus({ startedAt: null, completedDays: [1, 2, 4], paused: false }),
    { nextDay: 3, done: false, completedCount: 3 },
  )
  assert.deepEqual(
    examDayStatus({ startedAt: null, completedDays: [1, 2, 3, 4, 5, 6, 7], paused: false }),
    { nextDay: null, done: true, completedCount: 7 },
  )
})

test('EXAM_PROGRAM tiene 7 días de máximo 5 minutos', () => {
  assert.equal(EXAM_PROGRAM.length, 7)
  assert.deepEqual(EXAM_PROGRAM.map((d) => d.day), [1, 2, 3, 4, 5, 6, 7])
  for (const day of EXAM_PROGRAM) {
    assert.ok(day.minutes <= 5)
    assert.equal(day.steps.length, 3)
    assert.ok(['breathing', 'grounding', 'reframe', 'micro', 'checkin', 'diary', 'sleep'].includes(day.tool))
    assert.ok(day.title)
  }
})

test('CAPSULES trae fuente oficial, autoría y lectura breve', () => {
  assert.equal(CAPSULES.length, 12)
  for (const capsule of CAPSULES) {
    assert.equal(capsule.author, 'Psic. Nayely M. Stamatio Contreras')
    assert.equal(capsule.date, 'diciembre 2026')
    assert.ok(capsule.source)
    assert.match(capsule.sourceUrl, /^https:\/\//)
    const words = capsule.body.trim().split(/\s+/).length
    assert.ok(words >= 130 && words <= 180, `${capsule.id}: ${words} palabras`)
  }
})
