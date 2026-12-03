import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home,
  Compass,
  BookHeart,
  HeartPulse,
  Wind,
  Eye,
  Brain,
  Timer,
  Zap,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Smile,
  BatteryLow,
  Flame,
  CloudRain,
  Cloud,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from './utils/supabaseClient'
import { calcularRacha, isoMinusDays, mergeBackup, todayISO } from './utils/backup'
import { SensoryProvider, useSensoryFeedback } from './hooks/useSensoryFeedback'
import TopBar from './components/layout/TopBar'
import SplashScreen from './components/layout/SplashScreen'
import AuthModal from './components/layout/AuthModal'
import SupportModal from './components/layout/SupportModal'
import SosFloatingButton from './components/sos/SosFloatingButton'
import SosTriageModal from './components/sos/SosTriageModal'
import ScenarioSimulator from './components/scenarios/ScenarioSimulator'
import PocketJournal from './components/journal/PocketJournal'
import DoodleButton from './components/ui/DoodleButton'

// v23: sin puerta de Google. La app entra directo como invitado y
// guarda todo en este dispositivo. La cuenta (correo, opcional, vía
// AuthModal) solo sirve para sincronizar si Supabase está configurado;
// nunca bloquea el acceso.

const SOS_TOOLS_SUMMARY = [
  { key: 'breathing', name: 'Respiración Box', desc: 'Baja pulsaciones con guía visual y audio suave', icon: Wind },
  { key: 'grounding', name: 'Anclaje 5-4-3-2-1', desc: 'Regresa al presente usando tus 5 sentidos', icon: Eye },
  { key: 'reframe', name: 'Sin Catastrofismo', desc: 'Desarma pensamientos extremos en 3 pasos', icon: Brain },
  { key: 'micro', name: 'Micro-Acción 2 Min', desc: 'Rompe la parálisis con un primer paso mini', icon: Timer },
]

const DAILY_MOODS = [
  {
    id: 'calm',
    label: 'Tranquilo/a',
    icon: Smile,
    activeBg: 'bg-mint',
    tip: 'Buen momento para entrenar en Escenarios y fortalecer recursos antes de exámenes.',
  },
  {
    id: 'tired',
    label: 'Cansado/a',
    icon: BatteryLow,
    activeBg: 'bg-sun',
    tip: 'Hoy ve por bloques chicos: prueba la Micro-Acción de 2 Min para no exigirte de más.',
  },
  {
    id: 'saturated',
    label: 'Saturado/a',
    icon: CloudRain,
    activeBg: 'bg-sun',
    tip: 'Tu mente trae ruido acumulado. Un Anclaje 5-4-3-2-1 te ayuda a aterrizar.',
  },
  {
    id: 'anxious',
    label: 'Ansioso/a',
    icon: Flame,
    activeBg: 'bg-coral',
    tip: 'Primero regula el cuerpo antes de resolver: toca SOS Calma para respirar juntos.',
  },
]

function loadJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Silencio seguro (modo privado, almacenamiento lleno, etc.)
  }
}

function EmotiLabShell() {
  const { playPop } = useSensoryFeedback()

  const [showSplash, setShowSplash] = useState(true)
  const [user, setUser] = useState(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  const [demoMode, setDemoMode] = useState(false)
  const [isSosOpen, setIsSosOpen] = useState(false)
  const [sosInitialTool, setSosInitialTool] = useState(null)
  const [isSupportOpen, setIsSupportOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('home')

  // Termómetro diario: { '2026-12-03': 'calm', ... } en localStorage.
  // Antes solo vivía en memoria y se perdía al recargar.
  const [moods, setMoods] = useState(() => loadJSON('emotilab_moods', {}))
  const hoyISO = todayISO()
  const dailyMood = moods[hoyISO] || null
  const racha = calcularRacha(moods)

  const [logs, setLogs] = useState(() => loadJSON('emotilab_logs', []))

  // Sesión opcional de Supabase (correo). No bloquea nada: si no hay
  // llaves, supabase es null y la app sigue 100% local.
  useEffect(() => {
    if (!supabase) return

    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      listener?.subscription?.unsubscribe()
    }
  }, [])

  // Bitácora: lo local es la fuente de verdad y siempre se persiste.
  // Si hay cuenta, la nube se fusiona (sin duplicar ni borrar lo local).
  useEffect(() => {
    async function loadLogs() {
      if (!user || !supabase) return
      const { data, error } = await supabase
        .from('sos_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (!error && data) {
        const nube = data.map((row) => ({
          id: row.id,
          situation: row.situation,
          tool: row.tool,
          before: row.before_score,
          after: row.after_score,
          dateLabel: row.date_label,
        }))
        setLogs((prev) => {
          const ids = new Set(prev.map((l) => l.id))
          const faltantes = nube.filter((l) => !ids.has(l.id))
          return faltantes.length ? [...prev, ...faltantes] : prev
        })
      }
    }

    loadLogs()
  }, [user])

  useEffect(() => {
    saveJSON('emotilab_logs', logs)
  }, [logs])

  useEffect(() => {
    saveJSON('emotilab_moods', moods)
  }, [moods])

  const setDailyMood = (moodId) => {
    playPop('tap')
    setMoods((prev) => ({ ...prev, [hoyISO]: moodId }))
  }

  const handleImportBackup = (imported) => {
    const merged = mergeBackup({ logs, moods }, imported)
    setLogs(merged.logs)
    setMoods(merged.moods)
    return merged.nuevosLogs
  }

  const openSosGeneral = () => {
    setSosInitialTool(null)
    setIsSosOpen(true)
  }

  const openSosWithTool = (toolKey) => {
    playPop('tap')
    setSosInitialTool(toolKey)
    setIsSosOpen(true)
  }

  const handleSaveLog = async (entry) => {
    setLogs((prev) => [entry, ...prev])
    setActiveTab('journal')

    if (user && supabase) {
      const { data } = await supabase
        .from('sos_logs')
        .insert({
          user_id: user.id,
          situation: entry.situation,
          tool: entry.tool,
          before_score: entry.before,
          after_score: entry.after,
          date_label: entry.dateLabel,
        })
        .select()
        .single()

      if (data) {
        setLogs((prev) =>
          prev.map((item) => (item.id === entry.id ? { ...item, id: data.id } : item))
        )
      }
    }
  }

  const handleClearLogs = async () => {
    setLogs([])
    if (user && supabase) {
      await supabase.from('sos_logs').delete().eq('user_id', user.id)
    }
  }

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setActiveTab('home')
  }

  // Solo la Splash Screen retiene la entrada; ya no hay puerta de login.
  if (showSplash) {
    return (
      <div className="min-h-screen bg-dot-paper">
        <AnimatePresence>
          {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
        </AnimatePresence>
      </div>
    )
  }

  const selectedMoodObj = DAILY_MOODS.find((m) => m.id === dailyMood)
  const rawName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0]
  const firstName = rawName ? rawName.split(' ')[0] : 'Estudiante'
  const ultimos7Dias = Array.from({ length: 7 }, (_, i) => isoMinusDays(hoyISO, 6 - i))

  return (
    <div className="min-h-screen bg-dot-paper flex flex-col">
      <TopBar
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode((prev) => !prev)}
        user={user}
        onOpenAuth={isSupabaseConfigured ? () => setIsAuthOpen(true) : null}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 pb-8 space-y-6">
        <nav
          aria-label="Navegación principal"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <DoodleButton
              variant={activeTab === 'home' ? 'ink' : 'paper'}
              size="sm"
              onClick={() => setActiveTab('home')}
            >
              <Home className="w-4 h-4" />
              <span>Inicio</span>
            </DoodleButton>

            <DoodleButton
              variant={activeTab === 'scenarios' ? 'sun' : 'paper'}
              size="sm"
              onClick={() => setActiveTab('scenarios')}
            >
              <Compass className="w-4 h-4" />
              <span>Escenarios</span>
            </DoodleButton>

            <DoodleButton
              variant={activeTab === 'journal' ? 'mint' : 'paper'}
              size="sm"
              onClick={() => setActiveTab('journal')}
            >
              <BookHeart className="w-4 h-4" />
              <span>Bitácora ({logs.length})</span>
            </DoodleButton>

            <DoodleButton
              variant="paper"
              size="sm"
              onClick={() => setIsSupportOpen(true)}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Red de Apoyo</span>
            </DoodleButton>
          </div>

          {demoMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-extrabold">
              <Zap className="w-3.5 h-3.5 fill-ink" />
              Modo Presentación Activo (5-8 seg)
            </span>
          )}
        </nav>

        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Portada principal Doodle */}
            <section className="doodle-card p-6 sm:p-8 relative overflow-hidden">
              <div className="max-w-2xl space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-alt border-2 border-ink text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Espacio universitario de regulación emocional</span>
                  </div>

                  {user ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint/60 border-2 border-ink text-xs font-bold">
                      <Cloud className="w-3.5 h-3.5" />
                      Hola, {firstName} (Sincronizado)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-dashed border-ink text-xs font-bold">
                      <Cloud className="w-3.5 h-3.5" />
                      Guardado en este dispositivo
                    </span>
                  )}
                </div>

                <h1 className="font-doodle text-4xl sm:text-5xl font-bold leading-tight">
                  Menos saturación académica, más calma para avanzar.
                </h1>

                <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
                  <strong>EmotiLab</strong> te acompaña en dos momentos: cuando la ansiedad aparece de golpe
                  antes de un examen o exposición, y cuando quieres practicar cómo responder a conflictos
                  universitarios antes de que pasen.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <DoodleButton
                    variant="coral"
                    size="lg"
                    hapticType="alert"
                    onClick={openSosGeneral}
                  >
                    <HeartPulse className="w-5 h-5" />
                    <span>Necesito calma ahora (SOS)</span>
                  </DoodleButton>

                  <DoodleButton
                    variant="sun"
                    size="lg"
                    onClick={() => setActiveTab('scenarios')}
                  >
                    <Compass className="w-5 h-5" />
                    <span>Entrenar en Escenarios</span>
                  </DoodleButton>
                </div>

                {isSupabaseConfigured && !user && (
                  <p className="text-[11px] font-semibold text-ink/60">
                    ¿Quieres sincronizar entre dispositivos? Puedes crear una cuenta
                    con correo desde el botón “Sincronizar” de arriba. Es opcional.
                  </p>
                )}
              </div>
            </section>

            {/* Termómetro Diario */}
            <section className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="font-doodle text-2xl font-bold leading-none">
                  Termómetro rápido: ¿cómo llegas hoy?
                </h2>
                <span className="text-[11px] font-bold text-ink/60">
                  {racha > 0
                    ? `Racha: ${racha} ${racha === 1 ? 'día' : 'días'} seguidos`
                    : 'Elige una opción para recibir una sugerencia'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DAILY_MOODS.map((mood) => {
                  const Icon = mood.icon
                  const isSelected = dailyMood === mood.id
                  return (
                    <motion.button
                      key={mood.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setDailyMood(mood.id)}
                      aria-pressed={isSelected}
                      className={`
                        p-3 rounded-xl border-2 border-ink flex items-center gap-2 font-bold text-xs sm:text-sm
                        cursor-pointer shadow-[2px_2px_0px_#1A1A1A] transition-colors
                        ${isSelected ? mood.activeBg : 'bg-paper hover:bg-paper-alt'}
                      `}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{mood.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              {selectedMoodObj && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-paper-alt border-2 border-dashed border-ink text-xs font-semibold"
                >
                  💬 {selectedMoodObj.tip}
                </motion.div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="Últimos 7 días">
                <span className="text-[11px] font-bold text-ink/60 mr-1">Últimos 7 días:</span>
                {ultimos7Dias.map((iso) => {
                  const moodId = moods[iso]
                  const mood = DAILY_MOODS.find((m) => m.id === moodId)
                  const Icon = mood?.icon
                  return (
                    <span
                      key={iso}
                      title={`${iso.slice(5)}: ${mood ? mood.label : 'sin registro'}`}
                      className={`w-7 h-7 rounded-full border-2 border-ink inline-flex items-center justify-center text-[10px] font-extrabold ${
                        mood ? mood.activeBg : 'bg-paper text-ink/40'
                      }`}
                    >
                      {Icon ? <Icon className="w-3.5 h-3.5" /> : iso.slice(8)}
                    </span>
                  )
                })}
              </div>
            </section>

            {/* 3 Pilares interactivos */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -3, rotate: 0 }}
                whileTap={{ x: 2, y: 2 }}
                onClick={openSosGeneral}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-coral/15 transition-colors cursor-pointer -rotate-1"
              >
                <div className="w-10 h-10 rounded-xl bg-coral border-2 border-ink flex items-center justify-center mb-3">
                  <HeartPulse className="w-5 h-5 text-ink" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">1. Auxilio SOS</h2>
                <p className="text-xs text-ink/75 leading-relaxed mb-3">
                  Elige tu situación urgente y sigue un ejercicio guiado con medición antes y después.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Abrir botiquín <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -3, rotate: 0 }}
                whileTap={{ x: 2, y: 2 }}
                onClick={() => setActiveTab('scenarios')}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-sun/20 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink flex items-center justify-center mb-3">
                  <Compass className="w-5 h-5 text-ink" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">2. Viñetas Preventivas</h2>
                <p className="text-xs text-ink/75 leading-relaxed mb-3">
                  Toma decisiones en 5 historietas de equipo, exposiciones, notas bajas y tesis.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Explorar historias <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -3, rotate: 0 }}
                whileTap={{ x: 2, y: 2 }}
                onClick={() => setActiveTab('journal')}
                className="text-left p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] active:shadow-none hover:bg-mint/25 transition-colors cursor-pointer rotate-1"
              >
                <div className="w-10 h-10 rounded-xl bg-mint border-2 border-ink flex items-center justify-center mb-3">
                  <BookHeart className="w-5 h-5 text-ink" />
                </div>
                <h2 className="font-doodle text-2xl font-bold mb-1">3. Bitácora Visual</h2>
                <p className="text-xs text-ink/75 leading-relaxed mb-3">
                  Llevas <strong>{logs.length}</strong> {logs.length === 1 ? 'pausa guardada' : 'pausas guardadas'} {user ? 'en tu nube personal' : 'en este dispositivo'}.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold underline decoration-2">
                  Ver libreta <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            </section>

            {/* Atajo directo a los 4 ejercicios */}
            <section className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-doodle text-2xl font-bold">
                  Atajo directo al botiquín SOS
                </h3>
                <span className="text-[11px] font-bold text-ink/60">
                  Toca cualquier tarjeta para iniciar
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SOS_TOOLS_SUMMARY.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <motion.button
                      key={tool.key}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ x: 2, y: 2 }}
                      onClick={() => openSosWithTool(tool.key)}
                      className="text-left p-3 rounded-xl bg-paper border-2 border-ink shadow-[2px_2px_0px_#1A1A1A] active:shadow-none hover:bg-mint/25 transition-colors cursor-pointer flex items-start gap-2.5"
                    >
                      <div className="p-2 rounded-lg bg-white border border-ink shrink-0">
                        <Icon className="w-4 h-4 text-ink" />
                      </div>
                      <div>
                        <p className="font-bold text-xs">{tool.name}</p>
                        <p className="text-[11px] text-ink/70 leading-snug mt-0.5">
                          {tool.desc}
                        </p>
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </section>
          </motion.div>
        )}

        <div className={activeTab === 'scenarios' ? 'block' : 'hidden'}>
          <ScenarioSimulator />
        </div>

        {activeTab === 'journal' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <PocketJournal
              logs={logs}
              moods={moods}
              onClearLogs={handleClearLogs}
              onOpenSos={openSosGeneral}
              onImportBackup={handleImportBackup}
            />
          </motion.div>
        )}
      </main>

      <footer className="pt-5 pb-24 px-4 text-center text-xs font-semibold text-ink/65 border-t-2 border-dashed border-ink/15 space-y-1">
        <p>EmotiLab • Creado por Psic. Nayely M. Stamatio Contreras</p>
        <p className="text-[11px] text-ink/55">
          Herramienta psicoeducativa — no sustituye acompañamiento profesional.{' '}
          <button
            type="button"
            onClick={() => setIsSupportOpen(true)}
            className="underline font-bold cursor-pointer hover:text-ink"
          >
            Agendar terapia / Red de apoyo
          </button>
        </p>
      </footer>

      <SosFloatingButton
        isHidden={isSosOpen || showSplash || isSupportOpen}
        onClick={openSosGeneral}
      />

      <SosTriageModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        demoMode={demoMode}
        onSaveLog={handleSaveLog}
        initialTool={sosInitialTool}
        onOpenSupport={() => setIsSupportOpen(true)}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        user={user}
      />
    </div>
  )
}

export default function App() {
  return (
    <SensoryProvider>
      <EmotiLabShell />
    </SensoryProvider>
  )
}
