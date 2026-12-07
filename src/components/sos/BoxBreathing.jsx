import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'

const PHASES = [
  { key: 'inhale', label: 'Inhala suave', audioKey: 'inhale', scale: 1.14, hint: 'Llena tus pulmones sin forzar' },
  { key: 'hold1', label: 'Sostén', audioKey: 'hold', scale: 1.14, hint: 'Relaja los hombros un instante' },
  { key: 'exhale', label: 'Exhala largo', audioKey: 'exhale', scale: 0.9, hint: 'Suelta la tensión por la boca' },
  { key: 'hold2', label: 'Pausa', audioKey: 'hold', scale: 0.9, hint: 'Descansa antes de empezar de nuevo' },
]

function getPhaseDurationMs(phaseKey, demoMode) {
  if (demoMode) {
    return phaseKey === 'inhale' || phaseKey === 'exhale' ? 2000 : 1000
  }
  return 4000
}

export default function BoxBreathing({ demoMode, onComplete }) {
  const { playBreath, stopBreath, playSuccess } = useSensoryFeedback()

  const [noHold, setNoHold] = useState(false)
  const phases = noHold ? PHASES.filter((phase) => phase.key === 'inhale' || phase.key === 'exhale') : PHASES
  const totalCycles = demoMode ? 1 : 2
  const totalSteps = totalCycles * phases.length

  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [phaseProgress, setPhaseProgress] = useState(0)
  const [isFinished, setIsFinished] = useState(false)

  const currentPhase = phases[stepIndex % phases.length]

  // Limpia cualquier respiración si cierras el modal a mitad del ejercicio
  useEffect(() => {
    return () => stopBreath()
  }, [stopBreath])

  // Dispara el sonido exactamente por lo que dura esta fase hasta el cambio de estado
  useEffect(() => {
    if (!isRunning || isPaused || isFinished) return
    const durationMs = getPhaseDurationMs(currentPhase.key, demoMode)
    playBreath(currentPhase.audioKey, durationMs)
  }, [isRunning, isPaused, stepIndex, isFinished, demoMode, currentPhase.key, currentPhase.audioKey, playBreath])

  // Temporizador suave para el llenado progresivo de menta
  useEffect(() => {
    if (!isRunning || isPaused || isFinished) return

    const durationMs = getPhaseDurationMs(currentPhase.key, demoMode)
    const startTime = Date.now()

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const ratio = Math.min(elapsed / durationMs, 1)
      setPhaseProgress(ratio)

      if (ratio >= 1) {
        clearInterval(interval)
        if (stepIndex + 1 >= totalSteps) {
          setIsFinished(true)
          setIsRunning(false)
          playSuccess()
        } else {
          setStepIndex((prev) => prev + 1)
          setPhaseProgress(0)
        }
      }
    }, 50)

    return () => clearInterval(interval)
  }, [isRunning, isPaused, stepIndex, isFinished, demoMode, totalSteps, currentPhase.key, playSuccess])

  const overallProgress = isFinished
    ? 100
    : Math.min(((stepIndex + phaseProgress) / totalSteps) * 100, 100)

  const phaseSecondsLeft = Math.max(
    1,
    Math.ceil(((1 - phaseProgress) * getPhaseDurationMs(currentPhase.key, demoMode)) / 1000)
  )

  const handleReset = () => {
    stopBreath()
    setIsRunning(false)
    setIsPaused(false)
    setIsFinished(false)
    setStepIndex(0)
    setPhaseProgress(0)
  }

  return (
    <div className="flex flex-col items-center text-center space-y-5">
      {/* Círculo Doodle que se expande y se llena de color menta */}
      <div className="relative py-4 flex items-center justify-center">
        <motion.div
          animate={{
            scale: isRunning && !isPaused && !isFinished ? currentPhase.scale : 1,
          }}
          transition={{ duration: demoMode ? 0.9 : 1.8, ease: 'easeInOut' }}
          className="
            relative w-48 h-48 rounded-full border-[3px] border-ink bg-white
            shadow-[5px_5px_0px_#1A1A1A] overflow-hidden
            flex flex-col items-center justify-center p-4
          "
        >
          {/* Relleno líquido menta que sube progresivamente */}
          <motion.div
            aria-hidden="true"
            animate={{ height: `${overallProgress}%` }}
            transition={{ duration: 0.15, ease: 'linear' }}
            className="absolute bottom-0 left-0 right-0 bg-mint/85 border-t-2 border-ink/30 pointer-events-none"
          />

          {/* Aro punteado interior estilo boceto */}
          <div className="absolute inset-2.5 rounded-full border-2 border-dashed border-ink/30 pointer-events-none" />

          {/* Texto central */}
          <div className="relative z-10 flex flex-col items-center">
            {isFinished ? (
              <>
                <CheckCircle2 className="w-9 h-9 text-ink mb-1" />
                <span className="font-doodle text-2xl font-bold">¡Respiro completo!</span>
              </>
            ) : isRunning ? (
              <>
                <span className="font-doodle text-3xl font-bold leading-none">
                  {currentPhase.label}
                </span>
                <span className="text-2xl font-extrabold mt-1">
                  {phaseSecondsLeft}s
                </span>
                <span className="text-[11px] font-bold text-ink/70 mt-1">
                  Ciclo {Math.floor(stepIndex / phases.length) + 1} de {totalCycles}
                </span>
              </>
            ) : (
              <>
                <span className="font-doodle text-2xl font-bold leading-tight">
                  Listo para respirar
                </span>
                <span className="text-xs font-semibold text-ink/70 mt-1">
                  {demoMode ? 'Modo Demo breve' : '2 ciclos, a tu ritmo'}
                </span>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Indicación amigable */}
      <p className="text-sm font-medium text-ink/80 min-h-[20px]">
        {isFinished
          ? 'Terminaste el ejercicio. Nota cómo te sientes, sin exigir un resultado.'
          : isRunning
            ? currentPhase.hint
            : 'Sigue el círculo si te sirve. Detente si sientes mareo, dolor o más incomodidad.'}
      </p>

      <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
        <input type="checkbox" checked={noHold} disabled={isRunning && !isPaused}
          onChange={(e) => { handleReset(); setNoHold(e.target.checked) }} className="w-4 h-4" />
        <span>Sin retenciones (solo inhalar y exhalar)</span>
      </label>
      <p className="text-[11px] font-semibold text-ink/75 max-w-sm">
        Respirar así puede ayudar a algunas personas; si no te sirve o te incomoda, pausa o elige otro ejercicio.
      </p>

      {/* Botones de control */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!isRunning && !isFinished && (
          <DoodleButton
            variant="mint"
            size="lg"
            soundType="none"
            onClick={() => setIsRunning(true)}
          >
            <Play className="w-4 h-4 fill-ink" />
            <span>Comenzar respiración</span>
          </DoodleButton>
        )}

        {isRunning && (
          <>
            <DoodleButton variant="sun" soundType="none" onClick={() => {
              if (isPaused) setIsPaused(false)
              else { stopBreath(); setIsPaused(true) }
            }}>
              {isPaused ? <Play className="w-4 h-4 fill-ink" /> : <Pause className="w-4 h-4" />}
              <span>{isPaused ? 'Continuar' : 'Pausar'}</span>
            </DoodleButton>
            <DoodleButton variant="paper" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar</span>
            </DoodleButton>
          </>
        )}

        {(isFinished || isRunning) && (
          <DoodleButton
            variant={isFinished ? 'mint' : 'paper'}
            size={isFinished ? 'lg' : 'md'}
            onClick={() => {
              stopBreath()
              onComplete({ completed: isFinished })
            }}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isFinished ? 'Continuar y registrar cómo estoy' : 'Detener y registrar cómo estoy'}</span>
          </DoodleButton>
        )}
      </div>
    </div>
  )
}
