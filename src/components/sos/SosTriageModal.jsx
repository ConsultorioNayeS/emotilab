import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Mic,
  GraduationCap,
  Users,
  Layers,
  Wind,
  Eye,
  Brain,
  Timer,
  ArrowLeft,
  ArrowRight,
  TrendingDown,
  CheckCircle2,
  Zap,
  HeartHandshake,
} from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import { newId } from '../../utils/storage'
import DoodleButton from '../ui/DoodleButton'
import BoxBreathing from './BoxBreathing'
import Grounding54321 from './Grounding54321'
import ThoughtReframer from './ThoughtReframer'
import MicroActionTimer from './MicroActionTimer'

const SITUATIONS = [
  {
    id: 'presentation',
    title: 'Expongo en unos minutos',
    subtitle: 'Corazón acelerado o miedo a quedarme en blanco',
    empathy: 'Es normal sentir adrenalina antes de hablar. Este ejercicio puede ayudar a bajar la activación, a tu ritmo.',
    recommendedTool: 'breathing',
    icon: Mic,
    tilt: '-rotate-1',
  },
  {
    id: 'exam',
    title: 'Examen en un rato / mañana',
    subtitle: 'Siento que se me olvidó todo y voy a reprobar',
    empathy: 'Es comprensible que aparezca el peor escenario. Vamos a poner ese miedo en perspectiva, sin invalidar lo que sientes.',
    recommendedTool: 'reframe',
    icon: GraduationCap,
    tilt: 'rotate-1',
  },
  {
    id: 'team',
    title: 'Conflicto en equipo',
    subtitle: 'Tensión, enojo o bloqueo con tu equipo',
    empathy: 'Antes de responder desde el agobio, volvamos al presente usando los sentidos que te resulten cómodos.',
    recommendedTool: 'grounding',
    icon: Users,
    tilt: 'rotate-1',
  },
  {
    id: 'overwhelmed',
    title: 'Saturación por entregas',
    subtitle: 'Tengo tanto pendiente que no sé ni por dónde empezar',
    empathy: 'No tienes que terminar todo hoy: vamos a dar un primer paso de 2 minutos.',
    recommendedTool: 'micro',
    icon: Layers,
    tilt: '-rotate-1',
  },
]

const TOOLS_INFO = {
  breathing: { name: 'Respiración Box', icon: Wind },
  grounding: { name: 'Anclaje 5-4-3-2-1', icon: Eye },
  reframe: { name: 'Desmontar Catastrofismo', icon: Brain },
  micro: { name: 'Micro-Acción 2 Min', icon: Timer },
}

function AnxietyScale({ value, onChange, label = 'Nivel de ansiedad de 1 a 10' }) {
  const { playPop } = useSensoryFeedback()

  const getColorClass = (num, selected) => {
    if (!selected) return 'bg-white hover:bg-paper-alt text-ink'
    if (num <= 3) return 'bg-mint text-ink'
    if (num <= 6) return 'bg-sun text-ink'
    return 'bg-coral text-ink'
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
          const selected = value === num
          return (
            <motion.button
              key={num}
              type="button"
              whileTap={{ scale: 0.9 }}
              aria-pressed={selected}
              aria-label={`${num} de 10${selected ? ', elegido' : ''}`}
              onClick={() => {
                playPop('tap')
                onChange(num)
              }}
              className={`
                min-h-11 py-2.5 rounded-xl border-2 border-ink font-doodle text-xl font-bold focus-visible:outline-3 focus-visible:outline-offset-2
                cursor-pointer shadow-[2px_2px_0px_#1A1A1A] transition-colors
                ${getColorClass(num, selected)}
              `}
            >
              {num}
            </motion.button>
          )
        })}
      </div>
      <div className="flex justify-between text-xs font-bold text-ink/70 px-1">
        <span>1 = Muy en calma</span>
        <span>10 = Saturación al límite</span>
      </div>
    </div>
  )
}

export default function SosTriageModal({
  isOpen,
  onClose,
  demoMode,
  onSaveLog,
  initialTool = null,
  onOpenSupport,
  onOpenPlan,
}) {
  const { playPop, playClick, playSuccess } = useSensoryFeedback()

  // App remonta este modal en cada apertura (key por sesión), así que el
  // estado inicial ya refleja si se abrió desde una tarjeta de Inicio.
  const [stage, setStage] = useState(initialTool ? 'before' : 'triage')
  const [selectedSituation, setSelectedSituation] = useState(null)
  const [selectedTool, setSelectedTool] = useState(initialTool)
  const [beforeScore, setBeforeScore] = useState(null)
  const [afterScore, setAfterScore] = useState(null)
  const [exerciseCompleted, setExerciseCompleted] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const savedRef = useRef(false)

  const resetAndClose = useCallback(() => {
    setStage('triage')
    setSelectedSituation(null)
    setSelectedTool(null)
    onClose()
  }, [onClose])

  const dialogRef = useAccessibleModal(isOpen, resetAndClose)

  const handleSelectSituation = (sit) => {
    playPop('tap')
    setSelectedSituation(sit)
    setSelectedTool(sit.recommendedTool)
    setStage('before')
  }

  const handleSelectDirectTool = (toolKey) => {
    playPop('tap')
    setSelectedSituation(null)
    setSelectedTool(toolKey)
    setStage('before')
  }

  const saveLogOnce = async () => {
    if (demoMode || savedRef.current || beforeScore === null || afterScore === null) {
      return false
    }
    savedRef.current = true
    setIsSaving(true)
    setSaveError('')
    const now = new Date()
    try {
      await onSaveLog?.({
        id: newId(),
        situation: selectedSituation ? selectedSituation.title : 'Acceso rápido SOS',
        tool: TOOLS_INFO[selectedTool]?.name || 'Ejercicio SOS',
        before: beforeScore,
        after: afterScore,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        dateLabel: now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
        completed: exerciseCompleted,
        demo: demoMode,
      })
      return true
    } catch {
      savedRef.current = false
      setSaveError('No se pudo guardar en la bitácora. Puedes intentarlo de nuevo.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  const handleFinishAndSave = async () => {
    if (afterScore === null || isSaving) return
    if (demoMode) {
      // En demo nunca se guarda: el aviso visible lo explica antes de cerrar.
      playSuccess()
      resetAndClose()
      return
    }
    const saved = await saveLogOnce()
    if (saved || savedRef.current) {
      playSuccess()
      resetAndClose()
    }
  }

  const handleOpenSupport = () => {
    resetAndClose()
    onOpenSupport?.()
  }

  const handleOpenSupportFromAfter = async () => {
    if (isSaving) return
    // Primero guardar (una sola vez) y después abrir apoyo: buscar ayuda
    // no debe hacer perder el registro de la pausa.
    try {
      await saveLogOnce()
    } finally {
      handleOpenSupport()
    }
  }

  const handleExerciseComplete = (result) => {
    setExerciseCompleted(result?.completed !== false)
    setStage('after')
  }

  const activeTool = selectedTool ? TOOLS_INFO[selectedTool] : null
  const delta = beforeScore === null || afterScore === null ? null : beforeScore - afterScore

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sos-title"
            tabIndex={-1}
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-xl bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Cabecera del Modal SOS */}
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-coral border-2 border-ink text-xs font-extrabold">
                  SOS
                </span>
                <h2 id="sos-title" className="font-doodle text-2xl font-bold leading-none">
                  {activeTool ? activeTool.name : 'Respiro de emergencia'}
                </h2>
                {demoMode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sun border border-ink text-[11px] font-bold">
                    <Zap className="w-3 h-3 fill-ink" />
                    Demo · no se guarda
                  </span>
                )}
              </div>

              <button
                type="button"
                data-autofocus
                onClick={() => {
                  playClick('tap')
                  resetAndClose()
                }}
                aria-label="Cerrar ventana SOS"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-5 overflow-y-auto">
              {stage === 'triage' && (
                <>
                  {onOpenSupport && (
                    <button
                      type="button"
                      onClick={handleOpenSupport}
                      className="w-full min-h-11 text-left p-4 mb-4 bg-coral/35 border-2 border-ink rounded-2xl shadow-[3px_3px_0px_#1A1A1A] hover:bg-coral/50 transition-colors cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
                    >
                      <span className="flex items-center gap-2 font-doodle text-xl font-bold leading-tight">
                        <HeartHandshake className="w-5 h-5 shrink-0" />
                        Necesito ayuda urgente / no me siento a salvo
                      </span>
                      <span className="block text-xs font-semibold text-ink/80 mt-1">
                        Ir directo a la Red de Apoyo y la Línea de la Vida 24/7, sin hacer ningún ejercicio.
                      </span>
                    </button>
                  )}

                  {onOpenPlan && (
                    <button
                      type="button"
                      onClick={onOpenPlan}
                      className="w-full min-h-11 text-left p-4 mb-4 bg-mint/35 border-2 border-ink rounded-2xl shadow-[3px_3px_0px_#1A1A1A] hover:bg-mint/55 transition-colors cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
                    >
                      <span className="flex items-center gap-2 font-doodle text-xl font-bold leading-tight">
                        <HeartHandshake className="w-5 h-5 shrink-0" />
                        Mi plan de calma
                      </span>
                      <span className="block text-xs font-semibold text-ink/80 mt-1">
                        Tus señales, estrategias y personas de apoyo, en un toque.
                      </span>
                    </button>
                  )}

                  <p className="text-sm font-semibold text-ink/85 mb-4">
                    ¿Qué está pasando en este momento? Elige la tarjeta que más se parezca a tu situación:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                    {SITUATIONS.map((sit) => {
                      const Icon = sit.icon
                      return (
                        <motion.button
                          key={sit.id}
                          type="button"
                          onClick={() => handleSelectSituation(sit)}
                          whileHover={{ y: -2, rotate: 0 }}
                          whileTap={{ x: 2, y: 2 }}
                          className={`
                            text-left p-4 bg-white border-2 border-ink rounded-2xl
                            shadow-[3px_3px_0px_#1A1A1A] active:shadow-none
                            hover:bg-paper-alt transition-colors cursor-pointer
                            ${sit.tilt}
                          `}
                        >
                          <div className="w-9 h-9 rounded-xl bg-coral/40 border-2 border-ink flex items-center justify-center mb-2.5">
                            <Icon className="w-5 h-5 text-ink" />
                          </div>
                          <h3 className="font-doodle text-xl font-bold leading-tight mb-1">
                            {sit.title}
                          </h3>
                          <p className="text-xs text-ink/75 leading-snug">
                            {sit.subtitle}
                          </p>
                        </motion.button>
                      )
                    })}
                  </div>

                  <div className="pt-3 border-t-2 border-dashed border-ink/25">
                    <p className="text-xs font-bold text-ink/70 mb-2.5">
                      O ve directo al ejercicio que prefieras:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(TOOLS_INFO).map(([key, info]) => {
                        const ToolIcon = info.icon
                        return (
                          <DoodleButton
                            key={key}
                            size="sm"
                            variant="paper"
                            onClick={() => handleSelectDirectTool(key)}
                          >
                            <ToolIcon className="w-3.5 h-3.5" />
                            <span>{info.name}</span>
                          </DoodleButton>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}

              {stage === 'before' && (
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => {
                      playClick('tap')
                      setStage('triage')
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Ver todas las situaciones</span>
                  </button>

                  {selectedSituation && (
                    <div className="p-3.5 rounded-xl bg-white border-2 border-ink shadow-[2px_2px_0px_#1A1A1A]">
                      <p className="text-sm font-medium text-ink">
                        “{selectedSituation.empathy}”
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="font-doodle text-2xl font-bold">
                      Antes de empezar, ¿qué tan fuerte sientes la ansiedad ahorita?
                    </h3>
                    <AnxietyScale value={beforeScore} onChange={setBeforeScore} label="Ansiedad antes del ejercicio, de 1 a 10" />
                  </div>

                  {beforeScore !== null && beforeScore >= 9 && onOpenSupport && (
                    <div className="p-4 rounded-2xl bg-coral/25 border-2 border-ink space-y-2" role="alert">
                      <p className="text-sm font-bold leading-relaxed">
                        Marcaste {beforeScore}/10. Si necesitas apoyo ahora, no tienes que terminar el ejercicio primero.
                      </p>
                      <DoodleButton variant="paper" size="sm" onClick={handleOpenSupport}>
                        <HeartHandshake className="w-4 h-4" />
                        <span>Ver ayuda urgente</span>
                      </DoodleButton>
                    </div>
                  )}

                  {beforeScore === null && (
                    <p className="text-xs font-bold text-ink/70">
                      Elige un número para registrar cómo empiezas; no hay respuesta correcta.
                    </p>
                  )}

                  <div className="flex justify-end pt-2">
                    <DoodleButton
                      variant="mint"
                      size="lg"
                      disabled={beforeScore === null}
                      onClick={() => setStage('exercise')}
                    >
                      <span>Iniciar {activeTool?.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </DoodleButton>
                  </div>
                </div>
              )}

              {stage === 'exercise' && (
                <div className="space-y-4">
                  {selectedTool === 'breathing' && (
                    <BoxBreathing demoMode={demoMode} onComplete={handleExerciseComplete} />
                  )}
                  {selectedTool === 'grounding' && (
                    <Grounding54321 demoMode={demoMode} onComplete={handleExerciseComplete} />
                  )}
                  {selectedTool === 'reframe' && (
                    <ThoughtReframer onComplete={handleExerciseComplete} onOpenSupport={handleOpenSupport} />
                  )}
                  {selectedTool === 'micro' && (
                    <MicroActionTimer key={demoMode ? 'demo' : 'normal'} demoMode={demoMode} onComplete={handleExerciseComplete} />
                  )}
                </div>
              )}

              {stage === 'after' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <h3 className="font-doodle text-3xl font-bold">
                      ¿Cómo sientes la ansiedad después del ejercicio?{' '}
                      <span aria-hidden="true" className="pop-in inline-block">🌿</span>
                    </h3>
                    <p className="text-sm font-semibold text-ink/80">
                      Te diste esta pausa, y eso ya cuenta. Sea cual sea el número, está bien.
                    </p>
                    <AnxietyScale value={afterScore} onChange={setAfterScore} label="Ansiedad después del ejercicio, de 1 a 10" />
                  </div>

                  {/* Tarjeta de impacto comparativo */}
                  <div className="p-4 rounded-2xl bg-mint/40 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-ink/70 block">
                        Cambio registrado
                      </span>
                      <p className="font-doodle text-2xl font-bold">
                        {delta === null ? (
                          <span className="text-base font-sans font-bold">
                            Elige un número para registrar el cambio; no hay respuesta correcta.
                          </span>
                        ) : (
                          <>
                            {beforeScore} → {afterScore}{' '}
                            <span className="text-base font-sans font-bold">
                              {delta > 0
                                ? `(Bajó ${delta} ${delta === 1 ? 'punto' : 'puntos'})`
                                : delta === 0
                                  ? '(Se mantuvo estable)'
                                  : '(Subió un poco — y está bien pedir apoyo)'}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-white border-2 border-ink flex items-center justify-center shrink-0">
                      <TrendingDown className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Canalización ética automática si el malestar sigue alto */}
                  {afterScore !== null && afterScore >= 8 && onOpenSupport && (
                    <div className="p-4 rounded-2xl bg-coral/25 border-2 border-ink space-y-2">
                      <p className="text-xs font-bold text-ink leading-relaxed">
                        Notamos que la tensión sigue alta ({afterScore}/10). No tienes que cargar con esto en soledad: hablar con un profesional o alguien de confianza puede ayudar.
                      </p>
                      <DoodleButton
                        variant="paper"
                        size="sm"
                        disabled={isSaving}
                        onClick={handleOpenSupportFromAfter}
                      >
                        <HeartHandshake className="w-4 h-4" />
                        <span>Ver Red de Apoyo (Línea 24/7)</span>
                      </DoodleButton>
                    </div>
                  )}

                  {demoMode && (
                    <p className="p-3 rounded-xl bg-sun/40 border-2 border-ink text-xs font-bold" role="status">
                      Modo presentación: esta pausa de prueba no se guarda en tu bitácora.
                    </p>
                  )}

                  {saveError && (
                    <p className="p-3 rounded-xl bg-coral/25 border-2 border-ink text-xs font-bold" role="alert">
                      {saveError}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <DoodleButton
                      variant="mint"
                      size="lg"
                      soundType="none"
                      disabled={afterScore === null || isSaving}
                      onClick={handleFinishAndSave}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>
                        {isSaving
                          ? 'Guardando…'
                          : demoMode
                            ? 'Terminar la prueba sin guardar'
                            : 'Guardar en mi Bitácora'}
                      </span>
                    </DoodleButton>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
