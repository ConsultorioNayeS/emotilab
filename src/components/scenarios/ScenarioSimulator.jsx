import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Mic,
  Calendar,
  FileText,
  BookOpen,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Heart,
  MessageCircle,
  BatteryCharging,
} from 'lucide-react'
import { SCENARIOS } from '../../data/scenariosData'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import DoodleButton from '../ui/DoodleButton'

const ICONS_MAP = {
  Users,
  Mic,
  Calendar,
  FileText,
  BookOpen,
}

const OUTCOME_STYLES = {
  optimal: {
    bg: 'bg-mint/45',
    badgeBg: 'bg-mint',
    icon: CheckCircle2,
  },
  recovered: {
    bg: 'bg-sun/35',
    badgeBg: 'bg-sun',
    icon: Compass,
  },
  tense: {
    bg: 'bg-coral/35',
    badgeBg: 'bg-coral',
    icon: AlertTriangle,
  },
}

export default function ScenarioSimulator() {
  const { playPop, playClick, playSuccess } = useSensoryFeedback()
  const [activeScenario, setActiveScenario] = useState(null)
  const [currentNodeId, setCurrentNodeId] = useState('start')
  const [historySteps, setHistorySteps] = useState([])
  const [completedScenarios, setCompletedScenarios] = useState([])

  const startScenario = (scenario) => {
    playPop('tap')
    setActiveScenario(scenario)
    setCurrentNodeId(scenario.startNode)
    setHistorySteps([])
  }

  const handleChoose = (choice) => {
    const nextNode = activeScenario.nodes[choice.nextNode]
    if (nextNode?.isEnding) {
      playSuccess()
      setCompletedScenarios((prev) =>
        prev.includes(activeScenario.id) ? prev : [...prev, activeScenario.id]
      )
    } else {
      playPop('tap')
    }

    setHistorySteps((prev) => [...prev, currentNodeId])
    setCurrentNodeId(choice.nextNode)
  }

  const handleRestartScenario = () => {
    playClick('tap')
    setCurrentNodeId(activeScenario.startNode)
    setHistorySteps([])
  }

  if (!activeScenario) {
    return (
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-bold mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>Entrenamiento Preventivo</span>
            </div>
            <h2 className="font-doodle text-3xl sm:text-4xl font-bold leading-none">
              Escenarios Universitarios
            </h2>
            <p className="text-sm text-ink/75 mt-1">
              Practica tus reacciones en viñetas antes de que ocurran en la vida real.
            </p>
          </div>

          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border-2 border-ink self-start">
            Explorados: {completedScenarios.length} / {SCENARIOS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SCENARIOS.map((sc, idx) => {
            const Icon = ICONS_MAP[sc.iconName] || Users
            const isDone = completedScenarios.includes(sc.id)
            const tiltClass = idx % 3 === 0 ? '-rotate-1' : idx % 3 === 2 ? 'rotate-1' : ''

            return (
              <motion.button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                whileHover={{ y: -3, rotate: 0 }}
                whileTap={{ x: 2, y: 2 }}
                className={`
                  text-left p-5 bg-white border-2 border-ink rounded-2xl
                  shadow-[4px_4px_0px_#1A1A1A] active:shadow-none
                  hover:bg-paper-alt transition-colors cursor-pointer flex flex-col justify-between
                  ${tiltClass}
                `}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-sun/70 border-2 border-ink flex items-center justify-center">
                      <Icon className="w-5 h-5 text-ink" />
                    </div>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-mint border-2 border-ink text-[10px] font-extrabold">
                        <CheckCircle2 className="w-3 h-3" />
                        Jugado
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-ink/60 block mb-1">
                    {sc.tag}
                  </span>
                  <h3 className="font-doodle text-2xl font-bold leading-tight mb-3">
                    {sc.title}
                  </h3>
                </div>

                <span className="text-xs font-bold underline decoration-2">
                  Entrar a la historieta →
                </span>
              </motion.button>
            )
          })}
        </div>
      </section>
    )
  }

  const node = activeScenario.nodes[currentNodeId]

  if (node?.isEnding) {
    const style = OUTCOME_STYLES[node.outcomeType] || OUTCOME_STYLES.recovered
    const OutcomeIcon = style.icon

    return (
      <motion.section
        key={currentNodeId}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-4"
      >
        <button
          type="button"
          onClick={() => {
            playClick('tap')
            setActiveScenario(null)
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a todos los escenarios</span>
        </button>

        <div className={`p-6 rounded-2xl border-2 border-ink shadow-[5px_5px_0px_#1A1A1A] ${style.bg}`}>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-ink text-xs font-extrabold mb-3">
            <OutcomeIcon className="w-4 h-4" />
            <span>{node.badge}</span>
          </div>

          <h3 className="font-doodle text-3xl sm:text-4xl font-bold mb-2">
            {node.title}
          </h3>
          <p className="text-sm text-ink/85 leading-relaxed mb-5">
            {node.summary}
          </p>

          <div className="grid grid-cols-3 gap-2.5 mb-5">
            <div className="p-3 rounded-xl bg-white border-2 border-ink text-center">
              <Heart className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/65 block">Calma</span>
              <span className="font-doodle text-2xl font-bold">{node.impact.calma}</span>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-ink text-center">
              <MessageCircle className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/65 block">Vínculo</span>
              <span className="font-doodle text-2xl font-bold">{node.impact.comunicacion}</span>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-ink text-center">
              <BatteryCharging className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/65 block">Energía</span>
              <span className="font-doodle text-2xl font-bold">{node.impact.energia}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border-2 border-dashed border-ink text-sm font-semibold">
            💡 <strong>Aprendizaje clave:</strong> {node.takeaway}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <DoodleButton variant="sun" onClick={handleRestartScenario}>
            <RotateCcw className="w-4 h-4" />
            <span>Probar otro camino</span>
          </DoodleButton>
          <DoodleButton variant="paper" onClick={() => setActiveScenario(null)}>
            <span>Elegir otra historia</span>
          </DoodleButton>
        </div>
      </motion.section>
    )
  }

  return (
    <motion.section
      key={currentNodeId}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playClick('tap')
            setActiveScenario(null)
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Salir de esta historia</span>
        </button>

        <span className="text-xs font-bold text-ink/65">
          Paso {historySteps.length + 1}
        </span>
      </div>

      <div className="p-6 rounded-2xl bg-white border-2 border-ink shadow-[5px_5px_0px_#1A1A1A] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-extrabold">
            {node.sceneTitle}
          </span>
          <span className="text-xs font-bold text-ink/60">{activeScenario.tag}</span>
        </div>

        <p className="text-base sm:text-lg font-medium leading-relaxed text-ink">
          {node.story}
        </p>

        <div className="inline-block px-4 py-2.5 rounded-2xl bg-paper-alt border-2 border-dashed border-ink font-doodle text-xl font-bold">
          💭 {node.thoughtBubble}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wide text-ink/70 px-1">
          ¿Qué decides hacer?
        </p>

        {node.choices.map((choice, idx) => (
          <motion.button
            key={choice.label}
            type="button"
            onClick={() => handleChoose(choice)}
            whileHover={{ x: 3 }}
            whileTap={{ x: 2, y: 2 }}
            className="
              w-full text-left p-4 rounded-2xl bg-white border-2 border-ink
              shadow-[3px_3px_0px_#1A1A1A] active:shadow-none
              hover:bg-sun/35 transition-colors cursor-pointer flex items-start gap-3
            "
          >
            <span className="w-7 h-7 rounded-lg bg-paper-alt border-2 border-ink font-doodle text-lg font-bold flex items-center justify-center shrink-0">
              {String.fromCharCode(65 + idx)}
            </span>
            <span className="text-sm font-semibold leading-snug">{choice.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.section>
  )
}
