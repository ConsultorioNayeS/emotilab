import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, Hand, Ear, Sparkles, Heart, Check, ArrowRight } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import DoodleButton from '../ui/DoodleButton'

const STEPS = [
  {
    count: 5,
    title: '5 cosas que puedes VER',
    prompt: 'Mira alrededor y toca una burbuja por cada objeto que identifiques (ej. tu mochila, una lámpara, el techo).',
    icon: Eye,
  },
  {
    count: 4,
    title: '4 cosas que puedes SENTIR al tacto',
    prompt: 'Nota sensaciones físicas reales ahora mismo (ej. tus pies en el suelo, la silla, la tela de tu suéter).',
    icon: Hand,
  },
  {
    count: 3,
    title: '3 sonidos que puedes ESCUCHAR',
    prompt: 'Pon atención a sonidos cercanos o lejanos (ej. el aire, pasos, voces, tu respiración).',
    icon: Ear,
  },
  {
    count: 2,
    title: '2 aromas o sensaciones del aire',
    prompt: 'Percibe si el aire está fresco, tibio, o algún aroma sutil de café, papel o jabón.',
    icon: Sparkles,
  },
  {
    count: 1,
    title: '1 cosa real y segura de este momento',
    prompt: 'Reconoce algo cierto hoy: "Estoy aquí, estoy a salvo y puedo ir paso a paso."',
    icon: Heart,
  },
]

export default function Grounding54321({ demoMode, onComplete }) {
  const { playPop, playSuccess } = useSensoryFeedback()
  const [stepIdx, setStepIdx] = useState(0)
  const [tappedItems, setTappedItems] = useState([])

  const step = STEPS[stepIdx]
  const Icon = step.icon

  // En Modo Demo basta con 1 toque por sentido para avanzar rápido en clase
  const requiredTaps = demoMode ? 1 : step.count
  const allChecked = tappedItems.length >= requiredTaps

  const handleToggleBubble = (idx) => {
    playPop('tap')
    setTappedItems((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    )
  }

  const handleNext = () => {
    if (stepIdx + 1 < STEPS.length) {
      setStepIdx((prev) => prev + 1)
      setTappedItems([])
    } else {
      playSuccess()
      onComplete()
    }
  }

  return (
    <div className="space-y-5">
      {/* Barra de progreso de los 5 sentidos */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, idx) => (
          <div
            key={s.count}
            className={`h-2.5 flex-1 rounded-full border-2 border-ink transition-colors ${
              idx < stepIdx
                ? 'bg-mint'
                : idx === stepIdx
                  ? 'bg-sun'
                  : 'bg-white'
            }`}
          />
        ))}
      </div>

      {/* Tarjeta del sentido actual */}
      <motion.div
        key={step.count}
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        className="p-5 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A]"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-mint border-2 border-ink flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-ink" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-ink/60">
              Paso {stepIdx + 1} de 5 {demoMode ? '• Express' : ''}
            </span>
            <h3 className="font-doodle text-2xl font-bold leading-none">
              {step.title}
            </h3>
          </div>
        </div>

        <p className="text-sm text-ink/80 leading-relaxed mb-5">
          {step.prompt}
        </p>

        {/* Burbujas tocables */}
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {Array.from({ length: requiredTaps }).map((_, idx) => {
            const checked = tappedItems.includes(idx)
            return (
              <motion.button
                key={idx}
                type="button"
                onClick={() => handleToggleBubble(idx)}
                whileTap={{ scale: 0.9 }}
                className={`
                  w-12 h-12 rounded-2xl border-2 border-ink font-doodle text-xl font-bold
                  flex items-center justify-center cursor-pointer transition-colors
                  shadow-[2px_2px_0px_#1A1A1A]
                  ${checked ? 'bg-mint text-ink' : 'bg-paper hover:bg-paper-alt text-ink/70'}
                `}
              >
                {checked ? <Check className="w-6 h-6 stroke-[2.5]" /> : idx + 1}
              </motion.button>
            )
          })}
        </div>

        <p className="text-center text-xs font-semibold text-ink/65 mt-3">
          {allChecked
            ? '¡Listo! Avancemos al siguiente sentido.'
            : `Toca ${requiredTaps === 1 ? 'la burbuja' : `las ${requiredTaps} burbujas`} conforme lo notes.`}
        </p>
      </motion.div>

      <div className="flex justify-end">
        <DoodleButton
          variant={allChecked ? 'mint' : 'paper'}
          disabled={!allChecked}
          onClick={handleNext}
        >
          <span>{stepIdx + 1 < STEPS.length ? 'Siguiente sentido' : 'Finalizar anclaje'}</span>
          <ArrowRight className="w-4 h-4" />
        </DoodleButton>
      </div>
    </div>
  )
}
