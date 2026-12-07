import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, ArrowRight, CheckCircle2, Sparkles, HeartHandshake } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'

const PANIC_THOUGHTS = [
  'Voy a reprobar y arruinar mi semestre',
  'Si me trabo hablando todos pensarán que no sé nada',
  'No me va a dar tiempo de terminar nada',
  'Seguro mi equipo está molesto conmigo',
]

const REALITY_REFRAMES = [
  'Un examen o entrega difícil no borra todo lo que sí he avanzado.',
  'No necesito perfección para hacerlo bien; puedo ir idea por idea.',
  'El cansancio puede hacer todo más pesado; hoy solo resuelvo el bloque más cercano.',
  'Puedo hablar con calma y preguntar qué falta sin asumir lo peor.',
]

export default function ThoughtReframer({ onComplete, onOpenSupport }) {
  const { playPop, playSuccess } = useSensoryFeedback()
  const [step, setStep] = useState(1)
  const [selectedThought, setSelectedThought] = useState('')
  const [evidenceChoice, setEvidenceChoice] = useState('')
  const [selectedReframe, setSelectedReframe] = useState('')

  return (
    <div className="space-y-4">
      {/* Indicador de 3 pasos */}
      <div className="flex items-center justify-between text-xs font-bold text-ink/70 px-1">
        <span>Paso {step} de 3</span>
        <span>Reencuadre cognitivo rápido</span>
      </div>

      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            <h3 className="font-doodle text-2xl font-bold">
              1. ¿Qué pensamiento difícil se está repitiendo?
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {PANIC_THOUGHTS.map((thought) => {
              const active = selectedThought === thought
              return (
                <button
                  key={thought}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    playPop('tap')
                    setSelectedThought(thought)
                  }}
                  className={`
                    text-left p-3 rounded-xl border-2 border-ink text-sm font-semibold cursor-pointer
                    transition-colors shadow-[2px_2px_0px_#1A1A1A]
                    ${active ? 'bg-coral/40' : 'bg-white hover:bg-paper-alt'}
                  `}
                >
                  “{thought}”
                </button>
              )
            })}
          </div>

          <label htmlFor="custom-thought" className="text-xs font-extrabold block">O escribe tu propio pensamiento</label>
          <input
            id="custom-thought"
            type="text"
            value={selectedThought}
            onChange={(e) => setSelectedThought(e.target.value)}
            placeholder="O escribe tu propio pensamiento acelerado aquí..."
            className="w-full min-h-11 p-3 rounded-xl border-2 border-ink bg-white text-sm focus:bg-paper-alt"
          />

          <div className="flex justify-end pt-1">
            <DoodleButton
              variant="sun"
              disabled={!selectedThought.trim()}
              onClick={() => setStep(2)}
            >
              <span>Analizar pensamiento</span>
              <ArrowRight className="w-4 h-4" />
            </DoodleButton>
          </div>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="p-3 rounded-xl bg-white border-2 border-dashed border-ink text-xs font-semibold">
            Pensamiento detectado: <span className="italic">“{selectedThought}”</span>
          </div>

          <div>
            <h3 className="font-doodle text-2xl font-bold mb-2">
              2. ¿Cómo quieres mirar ese pensamiento ahora?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                'Puede ser una posibilidad, no un hecho inevitable',
                'Podría ser real y necesito un plan o apoyo',
                'No lo sé todavía',
                'Necesito ayuda con esto ahora',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={evidenceChoice === opt}
                  onClick={() => {
                    playPop('tap')
                    setEvidenceChoice(opt)
                  }}
                  className={`
                    p-3 rounded-xl border-2 border-ink text-xs font-bold text-left cursor-pointer
                    shadow-[2px_2px_0px_#1A1A1A]
                    ${evidenceChoice === opt ? 'bg-sun' : 'bg-white hover:bg-paper-alt'}
                  `}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {(evidenceChoice === 'Necesito ayuda con esto ahora' || evidenceChoice === 'Podría ser real y necesito un plan o apoyo') && (
            <div className="p-4 rounded-2xl bg-coral/25 border-2 border-ink space-y-2">
              <p className="text-xs font-bold leading-relaxed">No tienes que resolverlo en soledad. Puedes abrir la red de apoyo ahora o seguir con este ejercicio si te sirve.</p>
              {onOpenSupport && (
                <DoodleButton variant="paper" size="sm" onClick={onOpenSupport}>
                  <HeartHandshake className="w-4 h-4" /><span>Ver red de apoyo</span>
                </DoodleButton>
              )}
            </div>
          )}
          <div>
            <p className="text-sm font-bold mb-2">
              Si te sirve, elige una respuesta más amable y realista para hoy:
            </p>
            <div className="grid grid-cols-1 gap-2">
              {REALITY_REFRAMES.map((reframe) => (
                <button
                  key={reframe}
                  type="button"
                  aria-pressed={selectedReframe === reframe}
                  onClick={() => {
                    playPop('tap')
                    setSelectedReframe(reframe)
                  }}
                  className={`
                    p-3 rounded-xl border-2 border-ink text-xs sm:text-sm font-semibold text-left cursor-pointer
                    shadow-[2px_2px_0px_#1A1A1A]
                    ${selectedReframe === reframe ? 'bg-mint' : 'bg-white hover:bg-paper-alt'}
                  `}
                >
                  {reframe}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <DoodleButton
              variant="mint"
              disabled={!evidenceChoice || !selectedReframe}
              onClick={() => {
                playSuccess()
                setStep(3)
              }}
            >
              <span>Ver mi nuevo enfoque</span>
              <ArrowRight className="w-4 h-4" />
            </DoodleButton>
          </div>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 text-center"
        >
          <div className="p-5 rounded-2xl bg-mint/45 border-2 border-ink shadow-[4px_4px_0px_#1A1A1A]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-ink text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pensamiento ancla</span>
            </div>
            <p className="font-doodle text-2xl sm:text-3xl font-bold leading-snug text-ink">
              “{selectedReframe}”
            </p>
          </div>

          <p className="text-xs font-semibold text-ink/75">
            No tienes que sentir cero nervios para avanzar. Si el pensamiento vuelve, también puedes pedir apoyo.
          </p>

          <DoodleButton variant="mint" size="lg" onClick={() => onComplete({ completed: true })}>
            <CheckCircle2 className="w-4 h-4" />
            <span>Me quedo con esta idea</span>
          </DoodleButton>
        </motion.div>
      )}
    </div>
  )
}
