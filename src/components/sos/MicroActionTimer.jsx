import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Timer, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'

const MICRO_STEPS = [
  'Abrir el documento y escribir solo el título',
  'Anotar 3 ideas desordenadas en una hoja',
  'Leer únicamente las instrucciones de la tarea',
  'Mandar un mensaje breve para acordar un paso con mi equipo',
]

export default function MicroActionTimer({ demoMode, onComplete }) {
  const { playPop, playSuccess } = useSensoryFeedback()

  const initialSeconds = demoMode ? 7 : 120

  const [chosenTask, setChosenTask] = useState(MICRO_STEPS[0])
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [noTimer, setNoTimer] = useState(false)
  const deadlineRef = useRef(null)

  // Hora límite real: bloquear el teléfono o cambiar de app no alarga el bloque.
  useEffect(() => {
    if (!isRunning || isFinished || noTimer) return undefined
    deadlineRef.current = Date.now() + secondsLeft * 1000
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timer)
        setIsRunning(false)
        setIsFinished(true)
        playSuccess()
      }
    }, 250)
    return () => clearInterval(timer)
    // secondsLeft se captura al arrancar/pausar; no debe reiniciar el intervalo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, isFinished, noTimer, playSuccess])

  const totalSeconds = demoMode ? 7 : 120
  const progressPercent = Math.min(((totalSeconds - secondsLeft) / totalSeconds) * 100, 100)

  const mins = Math.floor(secondsLeft / 60)
  const secs = String(secondsLeft % 60).padStart(2, '0')

  const handleReset = () => {
    setIsRunning(false)
    setIsFinished(false)
    setSecondsLeft(demoMode ? 7 : 120)
  }
  const hasStarted = isRunning || isFinished || secondsLeft < totalSeconds

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold text-ink/75 mb-2">
          1. Elige un primer paso diminuto (solo para arrancar sin presión):
        </p>
        <div className="grid grid-cols-1 gap-2">
          {MICRO_STEPS.map((task) => (
            <button
              key={task}
              type="button"
              disabled={hasStarted}
              aria-pressed={chosenTask === task}
              onClick={() => {
                playPop('tap')
                setChosenTask(task)
              }}
              className={`
                text-left p-2.5 rounded-xl border-2 border-ink text-xs sm:text-sm font-semibold
                transition-colors cursor-pointer disabled:opacity-65
                ${chosenTask === task ? 'bg-sun/65' : 'bg-white hover:bg-paper-alt'}
              `}
            >
              {task}
            </button>
          ))}
        </div>
      </div>

      {/* Reloj Doodle */}
      <div className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/70 mb-1">
          <Timer className="w-4 h-4" />
          <span>{demoMode ? 'Micro-bloque de prueba (7 s)' : 'Micro-bloque de 2 minutos'}</span>
        </div>

        {noTimer ? (
          <div className="font-doodle text-4xl font-bold my-4">Sin reloj, a tu ritmo</div>
        ) : (
          <div className="font-doodle text-6xl font-bold tracking-wider my-2" aria-label={`Quedan ${mins} minutos y ${secs} segundos`}>
            {mins}:{secs}
          </div>
        )}

        <p className="text-xs font-semibold text-ink/80 mb-4 px-2">
          Meta actual: <span className="underline decoration-2">{chosenTask}</span>
        </p>

        {/* Barra de avance amarilla */}
        <div className="w-full h-4 rounded-full border-2 border-ink bg-paper overflow-hidden">
          <motion.div
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-sun border-r-2 border-ink"
          />
        </div>
      </div>

      <label className="flex items-center justify-center gap-2 text-xs font-bold cursor-pointer">
        <input type="checkbox" checked={noTimer} disabled={hasStarted}
          onChange={(e) => setNoTimer(e.target.checked)} className="w-4 h-4" />
        <span>Hacerlo sin temporizador</span>
      </label>

      {/* Controles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!isFinished && !noTimer && (
          <DoodleButton variant={isRunning ? 'paper' : 'sun'} size="lg"
            onClick={() => setIsRunning((prev) => !prev)}>
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-ink" />}
            <span>{isRunning ? 'Pausar' : secondsLeft < totalSeconds ? 'Continuar' : 'Arrancar ahora'}</span>
          </DoodleButton>
        )}
        {noTimer && !isFinished && (
          <DoodleButton variant="mint" size="lg" onClick={() => { setIsFinished(true); playSuccess() }}>
            <CheckCircle2 className="w-4 h-4" /><span>Ya di el primer paso</span>
          </DoodleButton>
        )}

        {(isRunning || isFinished || secondsLeft < totalSeconds) && (
          <DoodleButton variant="paper" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar</span>
          </DoodleButton>
        )}

        {(isFinished || secondsLeft < totalSeconds) && (
          <DoodleButton
            variant="mint"
            size={isFinished ? 'lg' : 'md'}
            onClick={() => onComplete({ completed: isFinished })}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isFinished ? 'Registrar cómo estoy' : 'Ya empecé, continuar'}</span>
          </DoodleButton>
        )}
      </div>
    </div>
  )
}
