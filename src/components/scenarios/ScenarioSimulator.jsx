import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Mic,
  Calendar,
  FileText,
  BookOpen,
  MoonStar,
  Smartphone,
  Wallet,
  Home,
  Sparkles,
  Coffee,
  HeartCrack,
  ShieldCheck,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Heart,
  MessageCircle,
  BatteryCharging,
  HeartPulse,
  HeartHandshake,
} from 'lucide-react'
import { SCENARIOS } from '../../data/scenariosData'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'
import { loadScoped, saveScoped } from '../../utils/storage'

const ICONS_MAP = {
  Users,
  Mic,
  Calendar,
  FileText,
  BookOpen,
  MoonStar,
  Smartphone,
  Wallet,
  Home,
  Sparkles,
  Coffee,
  HeartCrack,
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

export default function ScenarioSimulator({
  storageScope = 'guest',
  completedScenarios = [],
  onCompletedChange,
  onOpenSos,
  onOpenSupport,
  onOpenPlan,
}) {
  const { playPop, playClick } = useSensoryFeedback()
  // App remonta este componente al cambiar de identidad (key por scope),
  // así que el progreso guardado se restaura en el estado inicial.
  const [savedProgress] = useState(() =>
    loadScoped(storageScope, 'scenario_progress', null, (v) =>
      v && typeof v === 'object' ? v : null))
  const restoredScenario = savedProgress?.scenarioId
    ? SCENARIOS.find((sc) => sc.id === savedProgress.scenarioId)
    : null
  const [activeScenario, setActiveScenario] = useState(
    restoredScenario && restoredScenario.nodes[savedProgress.nodeId] ? restoredScenario : null)
  const [currentNodeId, setCurrentNodeId] = useState(
    restoredScenario && restoredScenario.nodes[savedProgress.nodeId] ? savedProgress.nodeId : 'start')
  const [historySteps, setHistorySteps] = useState(
    restoredScenario && Array.isArray(savedProgress.history) ? savedProgress.history : [])

  useEffect(() => {
    saveScoped(storageScope, 'scenario_progress', activeScenario
      ? { scenarioId: activeScenario.id, nodeId: currentNodeId, history: historySteps }
      : null)
  }, [storageScope, activeScenario, currentNodeId, historySteps])

  const startScenario = (scenario) => {
    playPop('tap')
    setActiveScenario(scenario)
    setCurrentNodeId(scenario.startNode)
    setHistorySteps([])
  }

  const handleChoose = (choice) => {
    const nextNode = activeScenario.nodes[choice.nextNode]
    playPop('tap')
    if (nextNode?.isEnding && !completedScenarios.includes(activeScenario.id)) {
      onCompletedChange?.([...completedScenarios, activeScenario.id])
    }

    setHistorySteps((prev) => [...prev, currentNodeId])
    setCurrentNodeId(choice.nextNode)
  }

  const handleBackStep = () => {
    if (historySteps.length === 0) return
    playClick('tap')
    setCurrentNodeId(historySteps[historySteps.length - 1])
    setHistorySteps((prev) => prev.slice(0, -1))
  }

  const handleRestartScenario = () => {
    playClick('tap')
    setCurrentNodeId(activeScenario.startNode)
    setHistorySteps([])
  }

  if (!activeScenario) {
    return (
      <section className="space-y-5">
        <div className="paper-strip rounded-2xl px-3 py-3 sm:px-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-bold mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>Entrenamiento Preventivo</span>
            </div>
            <h2 className="font-doodle text-3xl sm:text-4xl font-bold leading-none">
              Escenarios Universitarios
            </h2>
            <p className="text-sm text-ink/75 mt-1">
              Practica decisiones en viñetas. No hay una respuesta perfecta: cada camino cuida unas cosas y cuesta otras.
            </p>
          </div>

          <div className="self-start w-full sm:w-52">
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border-2 border-ink inline-block">
              Explorados: {completedScenarios.length} / {SCENARIOS.length} 🌿
            </span>
            <div className="mt-2 h-3.5 rounded-full border-2 border-ink bg-white overflow-hidden" role="progressbar"
              aria-valuenow={completedScenarios.length} aria-valuemin={0} aria-valuemax={SCENARIOS.length}
              aria-label="Escenarios explorados">
              <motion.div className="h-full bg-sun progress-alive rounded-full" initial={false}
                animate={{ width: `${(completedScenarios.length / SCENARIOS.length) * 100}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
            </div>
          </div>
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
                initial={{ opacity: 0, y: 18, rotate: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx, 9) * 0.06, type: 'spring', stiffness: 260, damping: 24 }}
                whileHover={{ y: -4, rotate: 0, scale: 1.015 }}
                whileTap={{ x: 2, y: 2, scale: 0.98 }}
                className={`
                  text-left p-5 bg-white border-2 border-ink rounded-2xl
                  shadow-[4px_4px_0px_#1A1A1A] active:shadow-none
                  hover:bg-paper-alt transition-colors cursor-pointer flex flex-col justify-between
                  ${tiltClass}
                `}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="doodle-breathe w-10 h-10 rounded-xl bg-sun/70 border-2 border-ink flex items-center justify-center">
                      <Icon className="w-5 h-5 text-ink" />
                    </div>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-mint border-2 border-ink text-[11px] font-extrabold">
                        <CheckCircle2 className="w-3 h-3" />
                        Explorado
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-ink/75 block mb-1">
                    {sc.tag}
                  </span>
                  <h3 className="font-doodle text-2xl font-bold leading-tight mb-3">
                    {sc.title}
                  </h3>
                </div>

                {sc.intro && (
                  <p className="text-xs text-ink/80 leading-relaxed mb-3">{sc.intro}</p>
                )}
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
          className="min-h-11 inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a todos los escenarios</span>
        </button>

        <div className={`relative overflow-hidden p-6 rounded-2xl border-2 border-ink shadow-[5px_5px_0px_#1A1A1A] ${style.bg}`}>
          <span aria-hidden="true" className="pointer-events-none absolute right-6 top-4 flex gap-2 text-lg">
            <span className="celebration-sparkle inline-block">✨</span>
            <span className="celebration-sparkle inline-block" style={{ animationDelay: '0.15s' }}>🌸</span>
            <span className="celebration-sparkle inline-block" style={{ animationDelay: '0.3s' }}>✨</span>
          </span>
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
            <div className="pop-in p-3 rounded-xl bg-white border-2 border-ink text-center">
              <Heart className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/75 block">Calma</span>
              <span className="font-doodle text-xl font-bold">{Number(node.impact.calma) > 0 ? 'Se cuidó' : Number(node.impact.calma) < 0 ? 'Costó' : 'Igual'}</span>
            </div>
            <div className="pop-in p-3 rounded-xl bg-white border-2 border-ink text-center">
              <MessageCircle className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/75 block">Vínculo</span>
              <span className="font-doodle text-xl font-bold">{Number(node.impact.comunicacion) > 0 ? 'Se cuidó' : Number(node.impact.comunicacion) < 0 ? 'Costó' : 'Igual'}</span>
            </div>
            <div className="pop-in p-3 rounded-xl bg-white border-2 border-ink text-center">
              <BatteryCharging className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] font-bold text-ink/75 block">Energía</span>
              <span className="font-doodle text-xl font-bold">{Number(node.impact.energia) > 0 ? 'Se cuidó' : Number(node.impact.energia) < 0 ? 'Costó' : 'Igual'}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border-2 border-dashed border-ink text-sm font-semibold">
            💡 <strong>Aprendizaje clave:</strong> {node.takeaway}
          </div>
          {activeScenario.practice && (
            <div className="p-4 rounded-xl bg-mint/30 border-2 border-ink text-sm font-semibold mt-3">
              🌱 <strong>Para llevar a tu semana:</strong> {activeScenario.practice}
            </div>
          )}
          {activeScenario.source && (
            <p className="text-xs font-semibold text-ink/80 leading-relaxed mt-3">
              📚 Para saber más: {activeScenario.source.text}{' '}
              <a href={activeScenario.source.url} target="_blank" rel="noreferrer"
                className="underline font-extrabold">
                {activeScenario.source.label}
              </a>
            </p>
          )}
        </div>

        <p className="text-xs font-semibold text-ink/80"><span className="clean-line">
          Si esta historia te activó malestar, puedes pausar y pedir apoyo. No es un examen.
        </span></p>
        <div className="flex flex-wrap gap-3">
          {onOpenSos && (
            <DoodleButton variant="coral" onClick={onOpenSos}>
              <HeartPulse className="w-4 h-4" /><span>Abrir SOS calma</span>
            </DoodleButton>
          )}
          {onOpenSupport && (
            <DoodleButton variant="paper" onClick={onOpenSupport}>
              <HeartHandshake className="w-4 h-4" /><span>Red de apoyo</span>
            </DoodleButton>
          )}
          {onOpenPlan && (
            <DoodleButton variant="mint" onClick={onOpenPlan}>
              <ShieldCheck className="w-4 h-4" /><span>Mi plan de calma</span>
            </DoodleButton>
          )}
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
          className="min-h-11 inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Salir de esta historia</span>
        </button>

        <span className="inline-flex items-center gap-3">
          {historySteps.length > 0 && (
            <button type="button" onClick={handleBackStep}
              className="min-h-11 inline-flex items-center text-xs font-bold underline decoration-2 cursor-pointer">
              Paso anterior
            </button>
          )}
          <span className="text-xs font-bold text-ink/75">Paso {historySteps.length + 1}</span>
        </span>
      </div>

      <div className="p-6 rounded-2xl bg-white border-2 border-ink shadow-[5px_5px_0px_#1A1A1A] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-sun border-2 border-ink text-xs font-extrabold">
            {node.sceneTitle}
          </span>
          <span className="text-xs font-bold text-ink/75">{activeScenario.tag}</span>
        </div>

        <p className="text-base sm:text-lg font-medium leading-relaxed text-ink">
          {node.story}
        </p>

        <div className="pop-in inline-block px-4 py-2.5 rounded-2xl bg-paper-alt border-2 border-dashed border-ink font-doodle text-xl font-bold">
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
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08, type: 'spring', stiffness: 300, damping: 26 }}
            whileHover={{ x: 4, scale: 1.01 }}
            whileTap={{ x: 2, y: 2, scale: 0.98 }}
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
