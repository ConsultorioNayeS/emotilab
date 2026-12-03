import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Timer, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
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

  // Ajusta el reloj si cambias Modo Demo antes de arrancar
  useEffect(() => {
    if (!isRunning && !isFinished) {
      setSecondsLeft(demoMode ? 7 : 120)
    }
  }, [demoMode, isRunning, isFinished])

  useEffect(() => {
    if (!isRunning || isFinished) return

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setIsRunning(false)
          setIsFinished(true)
          playSuccess()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning, isFinished, playSuccess])

  const totalSeconds = demoMode ? 7 : 120
  const progressPercent = Math.min(((totalSeconds - secondsLeft) / totalSeconds) * 100, 100)

  const mins = Math.floor(secondsLeft / 60)
  const secs = String(secondsLeft % 60).padStart(2, '0')

  const handleReset = () => {
    setIsRunning(false)
    setIsFinished(false)
    setSecondsLeft(demoMode ? 7 : 120)
  }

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
              disabled={isRunning}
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
          <span>{demoMode ? 'Micro-bloque Demo (7s)' : 'Micro-bloque de 2 minutos'}</span>
        </div>

        <div className="font-doodle text-6xl font-bold tracking-wider my-2">
          {mins}:{secs}
        </div>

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

      {/* Controles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!isFinished && (
          <DoodleButton
            variant={isRunning ? 'paper' : 'sun'}
            size="lg"
            onClick={() => setIsRunning((prev) => !prev)}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-ink" />}
            <span>{isRunning ? 'Pausar' : 'Arrancar ahora'}</span>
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
            onClick={() => {
              if (!isFinished) playSuccess()
              onComplete()
            }}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isFinished ? '¡Primer paso logrado!' : 'Ya empecé, continuar'}</span>
          </DoodleButton>
        )}
      </div>
    </div>
  )
}
