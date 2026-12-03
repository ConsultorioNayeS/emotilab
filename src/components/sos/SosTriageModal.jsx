import { useState, useEffect } from 'react'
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
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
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
    empathy: 'Es normal sentir adrenalina antes de hablar. Vamos a bajar las pulsaciones en segundos.',
    recommendedTool: 'breathing',
    icon: Mic,
    tilt: '-rotate-1',
  },
  {
    id: 'exam',
    title: 'Examen en un rato / mañana',
    subtitle: 'Siento que se me olvidó todo y voy a reprobar',
    empathy: 'Tu mente está exagerando el peor escenario. Vamos a poner ese miedo en perspectiva.',
    recommendedTool: 'reframe',
    icon: GraduationCap,
    tilt: 'rotate-1',
  },
  {
    id: 'team',
    title: 'Conflicto en equipo',
    subtitle: 'Tensión, enojo o bloqueo con compañeros',
    empathy: 'Antes de responder desde el agobio, volvamos al presente usando tus 5 sentidos.',
    recommendedTool: 'grounding',
    icon: Users,
    tilt: 'rotate-1',
  },
  {
    id: 'overwhelmed',
    title: 'Abrumado por entregas',
    subtitle: 'Tengo tanto pendiente que no sé ni por dónde empezar',
    empathy: 'No tienes que terminar todo hoy: solo vamos a romper la parálisis con 2 minutos.',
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

function AnxietyScale({ value, onChange }) {
  const { playPop } = useSensoryFeedback()

  const getColorClass = (num, selected) => {
    if (!selected) return 'bg-white hover:bg-paper-alt text-ink'
    if (num <= 3) return 'bg-mint text-ink'
    if (num <= 6) return 'bg-sun text-ink'
    return 'bg-coral text-ink'
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
          const selected = value === num
          return (
            <motion.button
              key={num}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                playPop('tap')
                onChange(num)
              }}
              className={`
                py-2.5 rounded-xl border-2 border-ink font-doodle text-xl font-bold
                cursor-pointer shadow-[2px_2px_0px_#1A1A1A] transition-colors
                ${getColorClass(num, selected)}
              `}
            >
              {num}
            </motion.button>
          )
        })}
      </div>
      <div className="flex justify-between text-[11px] font-bold text-ink/60 px-1">
        <span>1 = Muy tranquilo</span>
        <span>10 = Saturado al límite</span>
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
}) {
  const { playPop, playClick, playSuccess } = useSensoryFeedback()

  const [stage, setStage] = useState('triage')
  const [selectedSituation, setSelectedSituation] = useState(null)
  const [selectedTool, setSelectedTool] = useState(null)
  const [beforeScore, setBeforeScore] = useState(7)
  const [afterScore, setAfterScore] = useState(4)

  // Si abrimos desde una de las 4 tarjetas de Inicio, salta directo al ejercicio elegido
  useEffect(() => {
    if (isOpen) {
      if (initialTool) {
        setSelectedSituation(null)
        setSelectedTool(initialTool)
        setStage('before')
      } else {
        setSelectedSituation(null)
        setSelectedTool(null)
        setStage('triage')
      }
      setBeforeScore(7)
      setAfterScore(4)
    }
  }, [isOpen, initialTool])

  const resetAndClose = () => {
    setStage('triage')
    setSelectedSituation(null)
    setSelectedTool(null)
    onClose()
  }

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

  const handleFinishAndSave = () => {
    playSuccess()
    if (onSaveLog) {
      onSaveLog({
        id: Date.now(),
        situation: selectedSituation ? selectedSituation.title : 'Acceso rápido SOS',
        tool: TOOLS_INFO[selectedTool]?.name || 'Ejercicio SOS',
        before: beforeScore,
        after: afterScore,
        dateLabel: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      })
    }
    resetAndClose()
  }

  const activeTool = selectedTool ? TOOLS_INFO[selectedTool] : null
  const delta = beforeScore - afterScore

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
                <h2 className="font-doodle text-2xl font-bold leading-none">
                  {activeTool ? activeTool.name : 'Respiro de emergencia'}
                </h2>
                {demoMode && stage !== 'triage' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sun border border-ink text-[10px] font-bold">
                    <Zap className="w-3 h-3 fill-ink" />
                    Demo
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick('tap')
                  resetAndClose()
                }}
                aria-label="Cerrar ventana SOS"
                className="p-1.5 rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-5 overflow-y-auto">
              {stage === 'triage' && (
                <>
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
                    className="inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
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
                    <AnxietyScale value={beforeScore} onChange={setBeforeScore} />
                  </div>

                  <div className="flex justify-end pt-2">
                    <DoodleButton
                      variant="mint"
                      size="lg"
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
                    <BoxBreathing demoMode={demoMode} onComplete={() => setStage('after')} />
                  )}
                  {selectedTool === 'grounding' && (
                    <Grounding54321 demoMode={demoMode} onComplete={() => setStage('after')} />
                  )}
                  {selectedTool === 'reframe' && (
                    <ThoughtReframer onComplete={() => setStage('after')} />
                  )}
                  {selectedTool === 'micro' && (
                    <MicroActionTimer demoMode={demoMode} onComplete={() => setStage('after')} />
                  )}
                </div>
              )}

              {stage === 'after' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <h3 className="font-doodle text-3xl font-bold">
                      ¿Cómo sientes la ansiedad después del ejercicio?
                    </h3>
                    <AnxietyScale value={afterScore} onChange={setAfterScore} />
                  </div>

                  {/* Tarjeta de impacto comparativo */}
                  <div className="p-4 rounded-2xl bg-mint/40 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-ink/70 block">
                        Cambio registrado
                      </span>
                      <p className="font-doodle text-2xl font-bold">
                        {beforeScore} → {afterScore}{' '}
                        <span className="text-base font-sans font-bold">
                          {delta > 0
                            ? `(Bajó ${delta} ${delta === 1 ? 'punto' : 'puntos'})`
                            : delta === 0
                              ? '(Se mantuvo estable)'
                              : '(Subió un poco — y está bien pedir apoyo)'}
                        </span>
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-white border-2 border-ink flex items-center justify-center shrink-0">
                      <TrendingDown className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Canalización ética automática si el malestar sigue alto */}
                  {afterScore >= 8 && onOpenSupport && (
                    <div className="p-4 rounded-2xl bg-coral/25 border-2 border-ink space-y-2">
                      <p className="text-xs font-bold text-ink leading-relaxed">
                        Notamos que la tensión sigue alta ({afterScore}/10). No tienes que cargarlo solo/a: hablar con un profesional o alguien de confianza ayuda mucho.
                      </p>
                      <DoodleButton
                        variant="paper"
                        size="sm"
                        onClick={() => {
                          resetAndClose()
                          onOpenSupport()
                        }}
                      >
                        <HeartHandshake className="w-4 h-4" />
                        <span>Ver Red de Apoyo (Línea 24/7)</span>
                      </DoodleButton>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <DoodleButton variant="mint" size="lg" soundType="none" onClick={handleFinishAndSave}>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Guardar en mi Bitácora</span>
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
