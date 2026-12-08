import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import {
  Home, Compass, BookHeart, HeartPulse, Wind, Eye, Brain, Timer, Zap,
  ArrowRight, ShieldCheck, HeartHandshake, Smile, BatteryLow, Flame,
  CloudRain, Cloud, CloudOff, RefreshCw, Sprout, ClipboardList,
} from 'lucide-react'
import { getSupabase, isSupabaseConfigured } from './utils/supabaseClient'
import { mergeBackup } from './utils/backup'
import {
  GUEST_SCOPE, clearScope, loadScoped, mergeLogs, mergeMoods, normalizeLog,
  normalizeLogs, removeScoped, resetScopeData, saveScoped, scopedKey, todayISO,
  isoMinusDays, calcularRacha, validateMoods,
} from './utils/storage'
import {
  createPinRecord, normalizePinRecord, recoverPinRecord, verifyPin,
  verifyRecoveryCode, withNewRecoveryCode,
} from './utils/pin'
import { deleteAccount, deleteAllCloudData, deleteCloudLogs, syncAll } from './utils/sync'
import {
  normalizeCheckins, normalizeCopingPlan, normalizeDiaryEntries,
  normalizeExamProgress, normalizeGoalsState, normalizeReminders,
  normalizeSleepLogs, normalizeWellnessPrefs,
} from './utils/wellness'
import { SensoryProvider } from './hooks/SensoryProvider'
import { useSensoryFeedback } from './hooks/sensoryContext'
import TopBar from './components/layout/TopBar'
import SplashScreen from './components/layout/SplashScreen'
import SosFloatingButton from './components/sos/SosFloatingButton'
import DoodleButton from './components/ui/DoodleButton'
import ErrorBoundary from './components/ui/ErrorBoundary'

const AuthModal = lazy(() => import('./components/layout/AuthModal'))
const SupportModal = lazy(() => import('./components/layout/SupportModal'))
const PrivacyModal = lazy(() => import('./components/layout/PrivacyModal'))
const SosTriageModal = lazy(() => import('./components/sos/SosTriageModal'))
const ScenarioSimulator = lazy(() => import('./components/scenarios/ScenarioSimulator'))
const PocketJournal = lazy(() => import('./components/journal/PocketJournal'))
const CareSpace = lazy(() => import('./components/care/CareSpace'))
const CheckinModal = lazy(() => import('./components/care/CheckinModal'))
const CopingPlanModal = lazy(() => import('./components/care/CopingPlanModal'))
const ReportModal = lazy(() => import('./components/care/ReportModal'))
const PrivacyPanelModal = lazy(() => import('./components/care/PrivacyPanelModal'))
const PinLock = lazy(() => import('./components/care/PinLock'))

const EMPTY_WELLNESS = {
  checkins: [], diary: [], sleep: [], plan: null,
  prefs: { goal: null, favorites: [] },
  exam: { startedAt: null, completedDays: [], paused: false },
  goals: { activeGoalId: null, completed: [], restDays: [] },
  capsulesRead: [], reminders: { nextPause: null, icsTime: null, icsDays: [] },
}
const WELLNESS_KEYS = {
  checkins: 'checkins', diary: 'diary', sleep: 'sleep', plan: 'coping_plan',
  prefs: 'wellness_prefs', exam: 'exam_program', goals: 'goals',
  capsulesRead: 'capsules_read', reminders: 'reminders',
}
function loadWellness(scope) {
  return {
    checkins: loadScoped(scope, 'checkins', [], normalizeCheckins),
    diary: loadScoped(scope, 'diary', [], normalizeDiaryEntries),
    sleep: loadScoped(scope, 'sleep', [], normalizeSleepLogs),
    plan: loadScoped(scope, 'coping_plan', null, normalizeCopingPlan),
    prefs: loadScoped(scope, 'wellness_prefs', EMPTY_WELLNESS.prefs, normalizeWellnessPrefs),
    exam: loadScoped(scope, 'exam_program', EMPTY_WELLNESS.exam, normalizeExamProgress),
    goals: loadScoped(scope, 'goals', EMPTY_WELLNESS.goals, normalizeGoalsState),
    capsulesRead: loadScoped(scope, 'capsules_read', [], (v) =>
      Array.isArray(v) && v.every((c) => typeof c === 'string') ? v : null),
    reminders: loadScoped(scope, 'reminders', EMPTY_WELLNESS.reminders, normalizeReminders),
  }
}
// Sin puerta de Google: la app entra directo. La cuenta opcional por correo
// solo sincroniza si Supabase está configurado y nunca bloquea el acceso.
// Los datos locales están separados por identidad (invitado o cada cuenta).

const SOS_TOOLS_SUMMARY = [
  { key: 'breathing', name: 'Respiración guiada', desc: 'Pausa corporal con guía visual y audio opcional', icon: Wind },
  { key: 'grounding', name: 'Anclaje 5-4-3-2-1', desc: 'Volver al presente con los sentidos disponibles', icon: Eye },
  { key: 'reframe', name: 'Mirar el pensamiento', desc: 'Revisar ideas difíciles sin invalidarlas', icon: Brain },
  { key: 'micro', name: 'Micro-Acción 2 Min', desc: 'Un primer paso mini, con o sin temporizador', icon: Timer },
]

const DAILY_MOODS = [
  { id: 'calm', label: 'Con calma', icon: Smile, activeBg: 'bg-mint',
    tip: 'Buen momento para entrenar en Escenarios y fortalecer recursos antes de exámenes.' },
  { id: 'tired', label: 'Con cansancio', icon: BatteryLow, activeBg: 'bg-sun',
    tip: 'Hoy ve por bloques chicos: prueba la Micro-Acción de 2 Min para no exigirte de más.' },
  { id: 'saturated', label: 'Con saturación', icon: CloudRain, activeBg: 'bg-sun',
    tip: 'Tu mente trae ruido acumulado. Un Anclaje 5-4-3-2-1 puede ayudarte a aterrizar.' },
  { id: 'anxious', label: 'Con ansiedad', icon: Flame, activeBg: 'bg-coral',
    tip: 'Primero una pausa para el cuerpo antes de resolver: toca SOS Calma o pide apoyo si lo necesitas.' },
]

function loadScopeData(scope) {
  return {
    logs: loadScoped(scope, 'logs', [], normalizeLogs),
    moods: loadScoped(scope, 'moods', {}, (v) => validateMoods(v)),
    scenarios: loadScoped(scope, 'scenarios', [], (v) =>
      Array.isArray(v) && v.every((s) => typeof s === 'string') ? v : null),
    deletedIds: loadScoped(scope, 'deleted_log_ids', [], (v) =>
      Array.isArray(v) ? v.map(String) : null),
    wellness: loadWellness(scope),
    pin: loadScoped(scope, 'pin', null, normalizePinRecord),
  }
}

function EmotiLabShell() {
  const { playPop, preferences, setPreference } = useSensoryFeedback()
  const [showSplash, setShowSplash] = useState(true)
  const [user, setUser] = useState(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authRecovery, setAuthRecovery] = useState(false)
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const [isSosOpen, setIsSosOpen] = useState(false)
  const [sosSession, setSosSession] = useState(0)
  const [sosInitialTool, setSosInitialTool] = useState(null)
  const [isSupportOpen, setIsSupportOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('home')
  const [today, setToday] = useState(todayISO())
  const [syncStatus, setSyncStatus] = useState('local')
  const [syncError, setSyncError] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [guestMergeDismissed, setGuestMergeDismissed] = useState(false)
  const [isCheckinOpen, setIsCheckinOpen] = useState(false)
  const [checkinSession, setCheckinSession] = useState(0)
  const [isPlanOpen, setIsPlanOpen] = useState(false)
  const [isReportOpen, setIsReportOpen] = useState(false)
  const [isPrivacyPanelOpen, setIsPrivacyPanelOpen] = useState(false)

  const scope = user?.id || GUEST_SCOPE
  const [dataScope, setDataScope] = useState(scope)
  const [initialData] = useState(() => loadScopeData(GUEST_SCOPE))
  const [logs, setLogs] = useState(initialData.logs)
  const [moods, setMoods] = useState(initialData.moods)
  const [scenarios, setScenarios] = useState(initialData.scenarios)
  const [deletedIds, setDeletedIds] = useState(initialData.deletedIds)
  const [wellness, setWellness] = useState(initialData.wellness)
  const [pinRecord, setPinRecord] = useState(initialData.pin)
  const [locked, setLocked] = useState(Boolean(initialData.pin))
  const stateRef = useRef({ logs, moods, deletedIds, scope })
  useEffect(() => {
    stateRef.current = { logs, moods, deletedIds, scope }
  }, [logs, moods, deletedIds, scope])

  // Al cambiar de identidad se carga solo el espacio de esa identidad.
  if (scope !== dataScope) {
    const data = loadScopeData(scope)
    setDataScope(scope)
    setLogs(data.logs)
    setMoods(data.moods)
    setScenarios(data.scenarios)
    setDeletedIds(data.deletedIds)
    setWellness(data.wellness)
    setPinRecord(data.pin)
    setLocked(Boolean(data.pin))
    setSyncStatus(user ? 'pending' : 'local')
    setGuestMergeDismissed(
      loadScoped(scope, 'guest_merge_dismissed', false, (v) => v === true),
    )
  }

  const persist = useCallback((name, value, targetScope = scope) => {
    if (!saveScoped(targetScope, name, value)) {
      window.dispatchEvent(new Event('emotilab:storage-error'))
    }
  }, [scope])

  useEffect(() => {
    const onStorageError = () => setStorageError(true)
    window.addEventListener('emotilab:storage-error', onStorageError)
    return () => window.removeEventListener('emotilab:storage-error', onStorageError)
  }, [])

  useEffect(() => { persist('logs', logs) }, [logs, persist])
  useEffect(() => { persist('moods', moods) }, [moods, persist])
  useEffect(() => { persist('scenarios', scenarios) }, [scenarios, persist])
  useEffect(() => { persist('deleted_log_ids', deletedIds) }, [deletedIds, persist])
  // v26: estos datos quedan SOLO en el dispositivo (no se suben a Supabase).
  useEffect(() => {
    Object.entries(WELLNESS_KEYS).forEach(([field, key]) => persist(key, wellness[field]))
  }, [wellness, persist])

  // Día actual correcto aunque la app quede abierta tras medianoche.
  useEffect(() => {
    const refresh = () => setToday(todayISO())
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  // Otra pestaña puede registrar datos: recargar este espacio sin pisarlo.
  useEffect(() => {
    const onStorage = (event) => {
      if (!event.key?.startsWith(scopedKey(scope, '').slice(0, -1))) return
      const data = loadScopeData(scope)
      setLogs(data.logs)
      setMoods(data.moods)
      setScenarios(data.scenarios)
      setDeletedIds(data.deletedIds)
      setWellness(data.wellness)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [scope])

  useEffect(() => {
    const onUpdate = () => setUpdateAvailable(true)
    window.addEventListener('emotilab:update-available', onUpdate)
    return () => window.removeEventListener('emotilab:update-available', onUpdate)
  }, [])

  const runSync = useCallback(async (overrides = {}) => {
    if (!user || !isSupabaseConfigured) return null
    const current = { ...stateRef.current, ...overrides }
    setSyncStatus('syncing')
    setSyncError('')
    try {
      const supabase = await getSupabase()
      const result = await syncAll(supabase, user.id, current)
      // Solo aplicar si seguimos en la misma cuenta.
      if (stateRef.current.scope === user.id) {
        setLogs(result.logs)
        setMoods(result.moods)
      }
      setSyncStatus('synced')
      return result
    } catch {
      setSyncStatus('error')
      setSyncError('No se pudo guardar en tu cuenta. Revisa tu conexión e inténtalo otra vez.')
      return null
    }
  }, [user])

  // Sesión opcional de Supabase.
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let listener
    let cancelled = false
    getSupabase().then(async (supabase) => {
      if (cancelled || !supabase) return
      const { data } = await supabase.auth.getSession()
      if (!cancelled) setUser(data?.session?.user ?? null)
      const result = supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null)
        if (event === 'PASSWORD_RECOVERY') {
          setAuthRecovery(true)
          setIsAuthOpen(true)
        }
      })
      listener = result.data
    }).catch(() => setSyncStatus('error'))
    return () => {
      cancelled = true
      listener?.subscription?.unsubscribe()
    }
  }, [])

  // Sincronizar al entrar con cuenta (tras cargar su espacio local).
  const syncedForRef = useRef(null)
  useEffect(() => {
    if (user && dataScope === user.id && syncedForRef.current !== user.id) {
      syncedForRef.current = user.id
      runSync()
    }
    if (!user) syncedForRef.current = null
  }, [user, dataScope, runSync])

  const guestData = user ? loadScopeData(GUEST_SCOPE) : null
  const hasGuestData = Boolean(user && !guestMergeDismissed &&
    (guestData.logs.length > 0 || Object.keys(guestData.moods).length > 0))

  const mergeGuestData = async () => {
    const mergedLogs = mergeLogs(logs, guestData.logs, deletedIds)
    const mergedMoods = mergeMoods(moods, guestData.moods).moods
    const mergedScenarios = [...new Set([...scenarios, ...guestData.scenarios])]
    setLogs(mergedLogs)
    setMoods(mergedMoods)
    setScenarios(mergedScenarios)
    clearScope(GUEST_SCOPE)
    setGuestMergeDismissed(true)
    persist('guest_merge_dismissed', true)
    await runSync({ logs: mergedLogs, moods: mergedMoods })
  }

  const dismissGuestMerge = () => {
    setGuestMergeDismissed(true)
    persist('guest_merge_dismissed', true)
  }

  const dailyMood = moods[today] || null
  const racha = calcularRacha(moods)

  const setDailyMood = async (moodId) => {
    playPop('tap')
    const date = todayISO()
    setToday(date)
    const nextMoods = { ...moods, [date]: moodId }
    setMoods(nextMoods)
    if (user) await runSync({ moods: nextMoods })
  }

  const handleImportBackup = async (imported) => {
    const merged = mergeBackup({ logs, moods, scenarios, wellness }, imported, deletedIds)
    setLogs(merged.logs)
    setMoods(merged.moods)
    setScenarios(merged.scenarios)
    if (merged.wellness) {
      setWellness({
        checkins: normalizeCheckins(merged.wellness.checkins) || [],
        diary: normalizeDiaryEntries(merged.wellness.diary) || [],
        sleep: normalizeSleepLogs(merged.wellness.sleep) || [],
        plan: merged.wellness.plan || null,
        prefs: merged.wellness.prefs || EMPTY_WELLNESS.prefs,
        exam: merged.wellness.exam || EMPTY_WELLNESS.exam,
        goals: merged.wellness.goals || EMPTY_WELLNESS.goals,
        capsulesRead: merged.wellness.capsulesRead || [],
        reminders: merged.wellness.reminders || EMPTY_WELLNESS.reminders,
      })
    }
    if (imported.sensory && typeof imported.sensory === 'object') {
      ;['sound', 'vibration', 'motion'].forEach((key) => {
        if (typeof imported.sensory[key] === 'boolean') setPreference(key, imported.sensory[key])
      })
    }
    if (user) await runSync({ logs: merged.logs, moods: merged.moods })
    return merged
  }

  const openSosGeneral = () => {
    setShowSplash(false)
    setSosInitialTool(null)
    setSosSession((prev) => prev + 1)
    setIsSosOpen(true)
  }

  const openSosWithTool = (toolKey) => {
    playPop('tap')
    setSosInitialTool(toolKey)
    setSosSession((prev) => prev + 1)
    setIsSosOpen(true)
  }

  const openSupport = () => {
    setShowSplash(false)
    setIsSosOpen(false)
    setIsSupportOpen(true)
  }

  const handleSaveLog = async (entry) => {
    const log = normalizeLog(entry)
    if (!log || log.demo) return
    const nextLogs = mergeLogs([log], logs, deletedIds)
    setLogs(nextLogs)
    setActiveTab('journal')
    if (user) await runSync({ logs: nextLogs })
  }

  const handleClearLogs = async () => {
    const ids = logs.map((log) => log.id)
    const nextDeleted = [...new Set([...deletedIds, ...ids])]
    setDeletedIds(nextDeleted)
    setLogs([])
    if (user && isSupabaseConfigured) {
      try {
        const supabase = await getSupabase()
        await deleteCloudLogs(supabase, user.id, ids)
        setSyncStatus('synced')
      } catch {
        setSyncStatus('error')
        setSyncError(err.message)
      }
    }
  }

  const handleDeleteLocalData = async () => {
    clearScope(scope)
    setLogs([])
    setMoods({})
    setScenarios([])
    setDeletedIds([])
    setWellness(EMPTY_WELLNESS)
    setPinRecord(null)
    setLocked(false)
  }

  const handleDeleteCloudData = async () => {
    if (!user) return
    const supabase = await getSupabase()
    await deleteAllCloudData(supabase, user.id)
    const ids = logs.map((log) => log.id)
    setDeletedIds([...new Set([...deletedIds, ...ids])])
    clearScope(scope)
    setLogs([])
    setMoods({})
    setScenarios([])
    setWellness(EMPTY_WELLNESS)
    setPinRecord(null)
    setLocked(false)
    setSyncStatus('synced')
  }

  const handleDeleteAccount = async () => {
    if (!user) return
    const supabase = await getSupabase()
    await deleteAccount(supabase, user.id)
    clearScope(scope)
    await supabase.auth.signOut()
    setUser(null)
    setActiveTab('home')
  }

  const handleSignOut = async () => {
    if (isSupabaseConfigured) {
      const supabase = await getSupabase()
      await supabase?.auth.signOut()
    }
    setUser(null)
    setActiveTab('home')
    setSyncStatus('local')
  }

  const updateWellness = useCallback((name, value) => {
    const field = { capsules_read: 'capsulesRead' }[name] || name
    setWellness((prev) => ({ ...prev, [field]: value }))
  }, [])

  const openCheckin = () => { setCheckinSession((p) => p + 1); setIsCheckinOpen(true) }
  const openPlan = () => { setShowSplash(false); setIsSosOpen(false); setIsPlanOpen(true) }

  // NIP local con código de recuperación: se guarda solo el hash con sal de
  // ambos; el código en texto plano se devuelve una vez para mostrarlo.
  const handleSetPin = async (pin) => {
    const created = await createPinRecord(pin)
    if (!created) return null
    if (!saveScoped(scope, 'pin', created.record)) return null
    setPinRecord(created.record)
    return created.recoveryCode
  }
  const handleGenerateRecovery = async (currentPin) => {
    if (!(await verifyPin(pinRecord, currentPin))) return null
    const created = await withNewRecoveryCode(pinRecord)
    if (!created) return null
    if (!saveScoped(scope, 'pin', created.record)) return null
    setPinRecord(created.record)
    return created.recoveryCode
  }
  const handleRemovePin = () => {
    removeScoped(scope, 'pin')
    setPinRecord(null)
    setLocked(false)
  }
  const tryUnlock = async (pin) => {
    if (!pinRecord) { setLocked(false); return true }
    const ok = await verifyPin(pinRecord, pin)
    if (ok) setLocked(false)
    return ok
  }
  const checkRecovery = (code) => verifyRecoveryCode(pinRecord, code)
  const handleRecoverPin = async (code, newPin) => {
    const created = await recoverPinRecord(pinRecord, code, newPin)
    if (!created) return null
    if (!saveScoped(scope, 'pin', created.record)) return null
    setPinRecord(created.record)
    return created.recoveryCode
  }
  // Reinicio seguro: borra NIP/código y datos personales locales de esta
  // identidad en este dispositivo (ver resetScopeData). No toca la cuenta,
  // la nube, otras identidades ni las preferencias sensoriales.
  const handleSecureReset = () => {
    resetScopeData(scope, { tombstoneIds: user ? logs.map((log) => log.id) : [] })
    setLogs([])
    setMoods({})
    setScenarios([])
    setDeletedIds(user ? [...new Set([...deletedIds, ...logs.map((log) => log.id)])] : [])
    setWellness(EMPTY_WELLNESS)
    setPinRecord(null)
    setLocked(false)
    setActiveTab('home')
  }

  const handleDeleteCategory = async (key) => {
    if (key === 'diary') updateWellness('diary', [])
    else if (key === 'checkins') updateWellness('checkins', [])
    else if (key === 'sleep') updateWellness('sleep', [])
    else if (key === 'plan') updateWellness('plan', null)
    else if (key === 'program') {
      updateWellness('exam', EMPTY_WELLNESS.exam)
      updateWellness('goals', EMPTY_WELLNESS.goals)
    } else if (key === 'logs') await handleClearLogs()
    else if (key === 'moods') setMoods({})
  }

  const privacyCounts = [
    { key: 'logs', label: 'Pausas SOS (bitácora)', count: logs.length },
    { key: 'moods', label: 'Termómetro diario', count: Object.keys(moods).length },
    { key: 'checkins', label: 'Check-ins', count: wellness.checkins.length },
    { key: 'diary', label: 'Diario guiado', count: wellness.diary.length },
    { key: 'sleep', label: 'Registro de sueño', count: wellness.sleep.length },
    { key: 'plan', label: 'Plan personal de calma', count: wellness.plan ? 1 : 0 },
    { key: 'program', label: 'Programa y micro-metas', count: (wellness.exam?.completedDays?.length || 0) + (wellness.goals?.completed?.length || 0) },
  ]

  const selectedMoodObj = DAILY_MOODS.find((m) => m.id === dailyMood)
  const rawName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0]
  const firstName = rawName ? rawName.split(' ')[0] : 'Estudiante'
  const ultimos7Dias = Array.from({ length: 7 }, (_, i) => isoMinusDays(today, 6 - i))
  const syncLabel = !user
    ? 'Guardado solo en tu celular'
    : syncStatus === 'synced'
      ? `Hola, ${firstName} · Guardado en tu cuenta`
      : syncStatus === 'syncing'
        ? `Hola, ${firstName} · Guardando en tu cuenta…`
        : syncStatus === 'error'
          ? `Hola, ${firstName} · Falta guardar en tu cuenta`
          : `Hola, ${firstName} · Cuenta activa`

  return (
    <div className="min-h-screen bg-dot-paper flex flex-col">
      <TopBar
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode((prev) => !prev)}
        user={user}
        onOpenAuth={isSupabaseConfigured ? () => setIsAuthOpen(true) : null}
        onSignOut={handleSignOut}
        onOpenSupport={openSupport}
        syncStatus={syncStatus}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 pb-8 space-y-6">
        <nav aria-label="Navegación principal" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <DoodleButton variant={activeTab === 'home' ? 'ink' : 'paper'} size="sm"
              ariaCurrent={activeTab === 'home' ? 'page' : undefined}
              onClick={() => setActiveTab('home')}>
              <Home className="w-4 h-4" /><span>Inicio</span>
            </DoodleButton>
            <DoodleButton variant={activeTab === 'scenarios' ? 'sun' : 'paper'} size="sm"
              ariaCurrent={activeTab === 'scenarios' ? 'page' : undefined}
              onClick={() => setActiveTab('scenarios')}>
              <Compass className="w-4 h-4" /><span>Escenarios</span>
            </DoodleButton>
            <DoodleButton variant={activeTab === 'journal' ? 'mint' : 'paper'} size="sm"
              ariaCurrent={activeTab === 'journal' ? 'page' : undefined}
              onClick={() => setActiveTab('journal')}>
              <BookHeart className="w-4 h-4" /><span>Bitácora ({logs.length})</span>
            </DoodleButton>
            <DoodleButton variant={activeTab === 'care' ? 'mint' : 'paper'} size="sm"
              ariaCurrent={activeTab === 'care' ? 'page' : undefined}
              onClick={() => setActiveTab('care')}>
              <Sprout className="w-4 h-4" /><span>Mi espacio</span>
            </DoodleButton>
            <DoodleButton variant="paper" size="sm" onClick={openSupport}>
              <HeartHandshake className="w-4 h-4" /><span>Red de Apoyo</span>
            </DoodleButton>
          </div>
          {demoMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-extrabold">
              <Zap className="w-3.5 h-3.5 fill-ink" />
              Modo presentación · lo que pruebes aquí no se guarda
            </span>
          )}
        </nav>

        {locked && (
          <Suspense fallback={<p className="text-sm font-bold text-center">Cargando tu espacio protegido…</p>}>
            <PinLock
              hasRecovery={Boolean(pinRecord?.recovery)}
              isAccount={Boolean(user)}
              onUnlock={tryUnlock}
              onCheckRecovery={checkRecovery}
              onRecover={handleRecoverPin}
              onFinishRecovery={() => setLocked(false)}
              onReset={handleSecureReset}
              onOpenSos={openSosGeneral}
              onOpenSupport={openSupport}
              onOpenPlan={openPlan}
            />
          </Suspense>
        )}

        {!locked && updateAvailable && (
          <div role="status" className="p-4 rounded-2xl bg-mint/40 border-2 border-ink flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold">Hay una nueva versión de EmotiLab lista.</p>
            <DoodleButton variant="mint" size="sm" onClick={() => window.dispatchEvent(new Event('emotilab:apply-update'))}>
              <RefreshCw className="w-4 h-4" /><span>Actualizar ahora</span>
            </DoodleButton>
          </div>
        )}

        {!locked && storageError && (
          <p role="alert" className="p-4 rounded-2xl bg-coral/30 border-2 border-ink text-sm font-bold">
            No se pudo guardar aquí: puede que tu celular o computadora ya no tenga espacio, o que estés en una ventana privada.
            Guarda una copia de respaldo desde Bitácora para no perder tu registro.
          </p>
        )}

        {!locked && syncStatus === 'error' && user && (
          <div role="alert" className="p-4 rounded-2xl bg-coral/25 border-2 border-ink flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold inline-flex items-center gap-2">
              <CloudOff className="w-4 h-4" /> {syncError || 'No se pudo guardar en tu cuenta.'} Lo tuyo sigue guardado aquí, en tu celular.
            </p>
            <DoodleButton variant="paper" size="sm" onClick={() => runSync()}>
              <RefreshCw className="w-4 h-4" /><span>Reintentar</span>
            </DoodleButton>
          </div>
        )}

        {!locked && hasGuestData && (
          <section className="p-4 rounded-2xl bg-sun/35 border-2 border-ink space-y-3">
            <h2 className="font-doodle text-2xl font-bold">Hay cosas guardadas aquí de cuando entraste sin cuenta</h2>
            <p className="text-sm font-semibold text-ink/85">
              Puedes pasarlas a tu cuenta para verlas también en otro celular o computadora, o dejarlas aparte, como están. Nada se mezcla sin tu permiso.
            </p>
            <div className="flex flex-wrap gap-2">
              <DoodleButton variant="mint" size="sm" onClick={mergeGuestData}>
                <Cloud className="w-4 h-4" /><span>Mover a mi cuenta</span>
              </DoodleButton>
              <DoodleButton variant="paper" size="sm" onClick={dismissGuestMerge}>
                <span>Mantener separados</span>
              </DoodleButton>
            </div>
          </section>
        )}

        {!locked && activeTab === 'home' && (
          <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }} className="space-y-6">
            <motion.section variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } } }} className="doodle-card p-6 sm:p-8 relative overflow-hidden">
              <span aria-hidden="true" className="doodle-float absolute right-5 top-5 text-2xl select-none">✨</span>
              <span aria-hidden="true" className="doodle-float absolute right-14 bottom-6 text-xl select-none" style={{ animationDelay: '1.2s' }}>🌿</span>
              <div className="max-w-2xl space-y-4 relative">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-alt border-2 border-ink text-xs font-bold">
                    <ShieldCheck className="w-4 h-4 doodle-breathe" />
                    <span>Espacio universitario de regulación emocional</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-dashed border-ink text-xs font-bold">
                    <Cloud className="w-3.5 h-3.5" />{syncLabel}
                  </span>
                </div>

                <h1 className="font-doodle text-4xl sm:text-5xl font-bold leading-tight">
                  Menos saturación académica, más calma para avanzar.
                </h1>
                <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
                  <strong>EmotiLab</strong> te acompaña en dos momentos: cuando la ansiedad aparece de golpe
                  antes de un examen o exposición, y cuando quieres practicar cómo responder a conflictos
                  universitarios antes de que pasen.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <DoodleButton variant="coral" size="lg" onClick={openSosGeneral}>
                    <HeartPulse className="w-5 h-5" /><span>Necesito calma ahora (SOS)</span>
                  </DoodleButton>
                  <DoodleButton variant="sun" size="lg" onClick={() => setActiveTab('scenarios')}>
                    <Compass className="w-5 h-5" /><span>Entrenar en Escenarios</span>
                  </DoodleButton>
                  <DoodleButton variant="paper" size="lg" onClick={openSupport}>
                    <HeartHandshake className="w-5 h-5" /><span>Ayuda urgente</span>
                  </DoodleButton>
                </div>

                {isSupabaseConfigured && !user && (
                  <p className="text-[11px] font-semibold text-ink/75">
                    ¿Quieres ver tu bitácora también en otro celular o computadora? Puedes crear una cuenta con tu correo desde «Mi cuenta». Es opcional, y nunca te pedimos entrar con Google.
                  </p>
                )}
              </div>
            </motion.section>

            <motion.section variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } } }} className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="font-doodle text-2xl font-bold leading-none">Termómetro rápido: ¿cómo llegas hoy?</h2>
                <span className="text-[11px] font-bold text-ink/75">
                  {racha > 0 ? `${racha} ${racha === 1 ? 'día' : 'días'} seguidos registrados` : 'Elige una opción para recibir una sugerencia'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DAILY_MOODS.map((mood) => {
                  const Icon = mood.icon
                  const isSelected = dailyMood === mood.id
                  return (
                    <motion.button key={mood.id} type="button" whileTap={{ scale: 0.96 }}
                      onClick={() => setDailyMood(mood.id)} aria-pressed={isSelected}
                      className={`min-h-11 p-3 rounded-xl border-2 border-ink flex items-center gap-2 font-bold text-xs sm:text-sm cursor-pointer shadow-[2px_2px_0px_#1A1A1A] transition-colors ${isSelected ? mood.activeBg : 'bg-paper hover:bg-paper-alt'}`}>
                      <Icon className="w-4 h-4 shrink-0" /><span>{mood.label}</span>
                      {isSelected && <span className="pop-in text-[11px] font-extrabold">✓</span>}
                    </motion.button>
                  )
                })}
              </div>
              {selectedMoodObj && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-paper-alt border-2 border-dashed border-ink text-xs font-semibold">
                  💬 {selectedMoodObj.tip}
                </motion.div>
              )}
              <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="Últimos 7 días">
                <span className="text-[11px] font-bold text-ink/75 mr-1">Últimos 7 días:</span>
                {ultimos7Dias.map((iso) => {
                  const mood = DAILY_MOODS.find((m) => m.id === moods[iso])
                  const Icon = mood?.icon
                  return (
                    <span key={iso} title={`${iso.slice(5)}: ${mood ? mood.label : 'sin registro'}`}
                      className={`pop-in w-7 h-7 rounded-full border-2 border-ink inline-flex items-center justify-center text-[11px] font-extrabold ${mood ? mood.activeBg : 'bg-paper text-ink/70'}`}>
                      {Icon ? <Icon className="w-3.5 h-3.5" /> : iso.slice(8)}
                    </span>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <DoodleButton variant="mint" size="sm" onClick={openCheckin}>
                  <ClipboardList className="w-4 h-4" /><span>Check-in de 20 segundos</span>
                </DoodleButton>
                <DoodleButton variant="paper" size="sm" onClick={openPlan}>
                  <ShieldCheck className="w-4 h-4" /><span>Mi plan de calma</span>
                </DoodleButton>
                <DoodleButton variant="paper" size="sm" onClick={() => setActiveTab('care')}>
                  <Sprout className="w-4 h-4" /><span>Mi espacio: diario, sueño y más</span>
                </DoodleButton>
              </div>
            </motion.section>

            <motion.section variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } } }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.button type="button" whileHover={{ y: -3, rotate: 0 }} whileTap={{ x: 2, y: 2 }}
                onClick={openSosGeneral}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-coral/15 transition-colors cursor-pointer -rotate-1 group">
                <div className="w-10 h-10 rounded-xl bg-coral border-2 border-ink flex items-center justify-center mb-3 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">1. Auxilio SOS</h2>
                <p className="text-xs text-ink/80 leading-relaxed mb-3">
                  Elige tu situación y sigue un ejercicio guiado, registrando cómo te sientes antes y después.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Abrir botiquín <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>

              <motion.button type="button" whileHover={{ y: -3, rotate: 0 }} whileTap={{ x: 2, y: 2 }}
                onClick={() => setActiveTab('scenarios')}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-sun/20 transition-colors cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink flex items-center justify-center mb-3 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110">
                  <Compass className="w-5 h-5" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">2. Viñetas Preventivas</h2>
                <p className="text-xs text-ink/80 leading-relaxed mb-3">
                  Toma decisiones en 10 historietas de equipo, exposiciones, sueño, dinero, redes y más. Sin respuesta perfecta.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Explorar historias <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>

              <motion.button type="button" whileHover={{ y: -3, rotate: 0 }} whileTap={{ x: 2, y: 2 }}
                onClick={() => setActiveTab('journal')}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-mint/25 transition-colors cursor-pointer rotate-1 group">
                <div className="w-10 h-10 rounded-xl bg-mint border-2 border-ink flex items-center justify-center mb-3 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110">
                  <BookHeart className="w-5 h-5" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">3. Bitácora Visual</h2>
                <p className="text-xs text-ink/80 leading-relaxed mb-3">
                  Llevas <strong>{logs.length}</strong> {logs.length === 1 ? 'pausa registrada' : 'pausas registradas'} {user ? 'en tu cuenta' : 'en tu celular'}.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Ver libreta <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            </motion.section>

            <motion.section variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } } }} className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-doodle text-2xl font-bold">Atajo directo al botiquín SOS</h3>
                <span className="text-[11px] font-bold text-ink/75">Toca cualquier tarjeta para iniciar</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[...SOS_TOOLS_SUMMARY].sort((a, b) => (wellness.prefs?.favorites?.includes(b.key) ? 1 : 0) - (wellness.prefs?.favorites?.includes(a.key) ? 1 : 0)).map((tool) => {
                  const Icon = tool.icon
                  return (
                    <motion.button key={tool.key} type="button" whileHover={{ y: -2 }} whileTap={{ x: 2, y: 2 }}
                      onClick={() => openSosWithTool(tool.key)}
                      className="min-h-11 text-left p-3 rounded-xl bg-paper border-2 border-ink shadow-[2px_2px_0px_#1A1A1A] active:shadow-none hover:bg-mint/25 transition-colors cursor-pointer flex items-start gap-2.5">
                      <div className="p-2 rounded-lg bg-white border border-ink shrink-0"><Icon className="w-4 h-4" /></div>
                      <div>
                        <p className="font-bold text-xs">{tool.name}</p>
                        <p className="text-[11px] text-ink/80 leading-snug mt-0.5">{tool.desc}</p>
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </motion.section>
          </motion.div>
        )}

        {!locked && (
        <Suspense fallback={<p role="status" className="text-sm font-bold">Cargando…</p>}>
          <div className={activeTab === 'scenarios' ? 'block' : 'hidden'}>
            <ScenarioSimulator
              key={scope}
              storageScope={scope}
              completedScenarios={scenarios}
              onCompletedChange={setScenarios}
              onOpenSos={openSosGeneral}
              onOpenSupport={openSupport}
            />
          </div>

          {activeTab === 'journal' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <PocketJournal
                logs={logs}
                moods={moods}
                backupData={{ logs, moods, scenarios, sensory: preferences, wellness }}
                user={user}
                onClearLogs={handleClearLogs}
                onDeleteLocalData={handleDeleteLocalData}
                onDeleteCloudData={handleDeleteCloudData}
                onDeleteAccount={handleDeleteAccount}
                onOpenSos={openSosGeneral}
                onImportBackup={handleImportBackup}
                onOpenPrivacy={() => setIsPrivacyOpen(true)}
              />
            </motion.div>
          )}

          {activeTab === 'care' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <CareSpace
                data={wellness}
                logs={logs}
                moods={moods}
                today={today}
                onChange={updateWellness}
                onOpenSosTool={openSosWithTool}
                onOpenSupport={openSupport}
                onOpenCheckin={openCheckin}
                onOpenPlan={openPlan}
                onOpenReport={() => setIsReportOpen(true)}
                onOpenPrivacyPanel={() => setIsPrivacyPanelOpen(true)}
              />
            </motion.div>
          )}
        </Suspense>
        )}
      </main>

      <footer className="paper-strip mt-2 pt-5 pb-24 px-4 text-center text-xs font-semibold text-ink/80 border-t-2 border-dashed border-ink/25 space-y-1">
        <p>EmotiLab • Creado por Psic. Nayely M. Stamatio Contreras</p>
        <p className="text-[11px] text-ink/75">
          Herramienta psicoeducativa — no sustituye acompañamiento profesional ni atención de urgencia.{' '}
          <button type="button" onClick={openSupport} className="min-h-11 underline font-bold cursor-pointer hover:text-ink">
            Ayuda urgente / Red de apoyo
          </button>{' · '}
          <button type="button" onClick={() => setIsPrivacyOpen(true)} className="min-h-11 underline font-bold cursor-pointer hover:text-ink">
            Privacidad
          </button>
        </p>
      </footer>

      <SosFloatingButton isHidden={isSosOpen || showSplash || isSupportOpen} onClick={openSosGeneral} />

      <Suspense fallback={null}>
        <SosTriageModal
          key={sosSession}
          isOpen={isSosOpen}
          onClose={() => setIsSosOpen(false)}
          demoMode={demoMode}
          onSaveLog={handleSaveLog}
          initialTool={sosInitialTool}
          onOpenSupport={openSupport}
          onOpenPlan={openPlan}
        />
        <CheckinModal
          key={checkinSession}
          isOpen={isCheckinOpen}
          onClose={() => setIsCheckinOpen(false)}
          onSave={(entry) => updateWellness('checkins', [entry, ...wellness.checkins])}
        />
        <CopingPlanModal
          isOpen={isPlanOpen}
          onClose={() => setIsPlanOpen(false)}
          plan={wellness.plan}
          onSave={(plan) => updateWellness('plan', plan)}
          onOpenSosTool={(tool) => { setIsPlanOpen(false); openSosWithTool(tool) }}
          onOpenSupport={openSupport}
        />
        <ReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          logs={logs}
          moods={moods}
          checkins={wellness.checkins}
          diary={wellness.diary}
          sleep={wellness.sleep}
        />
        <PrivacyPanelModal
          isOpen={isPrivacyPanelOpen}
          onClose={() => setIsPrivacyPanelOpen(false)}
          counts={privacyCounts}
          onDeleteCategory={handleDeleteCategory}
          pinSet={Boolean(pinRecord)}
          pinHasRecovery={Boolean(pinRecord?.recovery)}
          onSetPin={handleSetPin}
          onGenerateRecovery={handleGenerateRecovery}
          onRemovePin={handleRemovePin}
        />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => { setIsAuthOpen(false); setAuthRecovery(false) }}
          recoveryMode={authRecovery}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
        />
        <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} user={user} storageScope={scope} />
        <PrivacyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
      </Suspense>

      <AnimatePresence>
        {showSplash && (
          <SplashScreen
            onFinish={() => setShowSplash(false)}
            onOpenSos={openSosGeneral}
            onOpenSupport={openSupport}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function ThemedShell() {
  const { preferences } = useSensoryFeedback()
  return (
    <MotionConfig reducedMotion={preferences.motion ? 'user' : 'always'}>
      <EmotiLabShell />
    </MotionConfig>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <SensoryProvider>
        <ThemedShell />
      </SensoryProvider>
    </ErrorBoundary>
  )
}
