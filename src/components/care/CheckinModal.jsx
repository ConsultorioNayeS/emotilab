import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles } from 'lucide-react'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import DoodleButton from '../ui/DoodleButton'
import { newId, todayISO } from '../../utils/storage'
import { EMOTION_WORDS, BODY_SENSATIONS, CONTEXT_TAGS } from '../../utils/wellness'

const ENERGY_LABELS = ['muy baja', 'baja', 'media', 'alta', 'muy alta']
const PLEASANTNESS_LABELS = [
  'muy mal',
  'mal',
  'neutro',
  'bien',
  'muy bien',
]

function ScaleField({ legend, hint, labels, value, onChange, name }) {
  return (
    <fieldset>
      <legend className="font-bold text-sm">{legend}</legend>
      {hint && <p className="text-xs text-ink/70 mt-0.5">{hint}</p>}
      <div className="grid grid-cols-5 gap-1.5 mt-2" role="group" aria-label={legend}>
        {labels.map((label, index) => {
          const score = index + 1
          const selected = value === score
          return (
            <motion.button
              key={label}
              whileHover={{ y: -2 }} whileTap={{ scale: 0.94 }}
              animate={{ scale: selected ? 1.06 : 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              type="button"
              name={name}
              aria-pressed={selected}
              aria-label={`${score} de 5: ${label}`}
              onClick={() => onChange(selected ? null : score)}
              className={`min-h-11 min-w-0 px-0.5 py-1.5 rounded-xl border-2 border-ink cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-colors ${
                selected
                  ? 'bg-mint font-bold shadow-[2px_2px_0px_#1A1A1A]'
                  : 'bg-white hover:bg-paper-alt'
              }`}
            >
              <span className="text-base leading-none">{score}</span>
              <span className="text-[10px] leading-tight text-center break-words">{label}</span>
            </motion.button>
          )
        })}
      </div>
    </fieldset>
  )
}

function Chip({ label, selected, disabled = false, onClick }) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? {} : { y: -2, rotate: -1 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      animate={{ scale: selected ? 1.05 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`min-h-11 px-3 py-1.5 rounded-full border-2 border-ink text-sm cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
        selected
          ? 'bg-sun font-bold shadow-[2px_2px_0px_#1A1A1A]'
          : 'bg-white hover:bg-paper-alt'
      }`}
    >
      {selected ? '✓ ' : ''}{label}
    </motion.button>
  )
}

// Check-in breve (~20 s), sin preselección y con todo saltable: se puede
// guardar con una sola respuesta. El padre remonta con `key` por sesión;
// además se reinicia al abrir por si el componente sigue montado.
export default function CheckinModal({ isOpen, onClose, onSave }) {
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)

  const [energy, setEnergy] = useState(null)
  const [pleasantness, setPleasantness] = useState(null)
  const [words, setWords] = useState([])
  const [body, setBody] = useState(null)
  const [tags, setTags] = useState([])
  const [error, setError] = useState('')


  const isEmpty =
    energy === null && pleasantness === null && words.length === 0 && !body && tags.length === 0

  const toggleWord = (word) => {
    setWords((current) => {
      if (current.includes(word)) return current.filter((w) => w !== word)
      if (current.length >= 2) return current
      return [...current, word]
    })
  }

  const toggleTag = (id) => {
    setTags((current) =>
      current.includes(id) ? current.filter((t) => t !== id) : [...current, id],
    )
  }

  const handleSave = () => {
    try {
      onSave({
        id: newId(),
        createdAt: new Date().toISOString(),
        date: todayISO(),
        energy,
        pleasantness,
        words,
        body,
        tags,
      })
      onClose()
    } catch {
      setError('No se pudo guardar el check-in. Inténtalo de nuevo.')
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-ink/45 backdrop-blur-[2px]"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkin-title"
            tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="checkin-title" className="font-doodle text-2xl font-bold leading-tight">
                  Check-in de 20 segundos
                </h2>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                aria-label="Cerrar check-in"
                className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-ink">
              <p className="text-sm text-ink/80">
                Todo es opcional: responde solo lo que quieras y guarda. Tocar de nuevo una
                opción elegida la quita.
              </p>

              <ScaleField
                legend="¿Cómo está tu energía?"
                labels={ENERGY_LABELS}
                value={energy}
                onChange={setEnergy}
                name="checkin-energy"
              />

              <ScaleField
                legend="¿Qué tan agradable se siente este momento?"
                labels={PLEASANTNESS_LABELS}
                value={pleasantness}
                onChange={setPleasantness}
                name="checkin-pleasantness"
              />

              <fieldset>
                <legend className="font-bold text-sm">
                  Elige 1 o 2 palabras para lo que sientes
                </legend>
                <p className="text-xs text-ink/70 mt-0.5" aria-live="polite">
                  {words.length >= 2
                    ? 'Ya elegiste 2. Toca una elegida para cambiarla.'
                    : `Llevas ${words.length} de 2.`}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {EMOTION_WORDS.map((word) => {
                    const selected = words.includes(word)
                    return (
                      <Chip
                        key={word}
                        label={word}
                        selected={selected}
                        disabled={!selected && words.length >= 2}
                        onClick={() => toggleWord(word)}
                      />
                    )
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-bold text-sm">
                  ¿Alguna sensación en el cuerpo? <span className="font-normal text-ink/70">(opcional, una)</span>
                </legend>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {BODY_SENSATIONS.map((sensation) => (
                    <Chip
                      key={sensation}
                      label={sensation}
                      selected={body === sensation}
                      onClick={() => setBody(body === sensation ? null : sensation)}
                    />
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-bold text-sm">
                  ¿Algo del contexto influye hoy? <span className="font-normal text-ink/70">(opcional, varias)</span>
                </legend>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CONTEXT_TAGS.map((tag) => (
                    <Chip
                      key={tag.id}
                      label={tag.label}
                      selected={tags.includes(tag.id)}
                      onClick={() => toggleTag(tag.id)}
                    />
                  ))}
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="text-sm font-bold text-red-800 bg-coral/30 border-2 border-ink rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            <div className="px-4 sm:px-5 py-4 bg-white border-t-2 border-ink">
              {isEmpty && (
                <p className="text-xs text-ink/70 mb-2 text-center">
                  Elige al menos una cosa para guardar, o toca «Ahora no» para salir sin guardar.
                </p>
              )}
              <div className="flex flex-wrap gap-2 justify-end">
                <DoodleButton variant="paper" onClick={onClose} className="min-h-11">
                  Ahora no
                </DoodleButton>
                <DoodleButton
                  variant="mint"
                  onClick={handleSave}
                  disabled={isEmpty}
                  className="min-h-11"
                >
                  Guardar check-in
                </DoodleButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
