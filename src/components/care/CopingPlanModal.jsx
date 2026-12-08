import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, LifeBuoy, Phone, Users, Wind, Anchor, Footprints, Pencil } from 'lucide-react'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import DoodleButton from '../ui/DoodleButton'

const SOS_TOOLS = [
  { id: 'breathing', label: 'Respiración', Icon: Wind },
  { id: 'grounding', label: 'Anclaje', Icon: Anchor },
  { id: 'micro', label: 'Micro-acción', Icon: Footprints },
]

const inputClass =
  'w-full min-w-0 rounded-xl border-2 border-ink bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:outline-none focus:ring-2 focus:ring-ink/40'

function planHasContent(plan) {
  if (!plan || typeof plan !== 'object') return false
  if (plan.signals?.trim() || plan.peoplePlaces?.trim() || plan.meansSafety?.trim()) return true
  return Array.isArray(plan.strategies) && plan.strategies.some((s) => s?.trim())
}

function ReadSection({ title, children }) {
  return (
    <section className="rounded-xl border-2 border-ink bg-white px-3.5 py-3">
      <h3 className="font-bold text-sm mb-1">{title}</h3>
      <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">{children}</div>
    </section>
  )
}

// Plan personal de afrontamiento, construido en calma para usarlo en un
// momento difícil. Vista de lectura si ya existe; edición con los campos
// del plan. Los teléfonos de ayuda y la Red de Apoyo quedan siempre visibles.
export default function CopingPlanModal({
  isOpen,
  onClose,
  plan,
  onSave,
  onOpenSosTool,
  onOpenSupport,
}) {
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)

  const [editing, setEditing] = useState(false)
  const [signals, setSignals] = useState('')
  const [strategies, setStrategies] = useState(['', '', ''])
  const [peoplePlaces, setPeoplePlaces] = useState('')
  const [meansSafety, setMeansSafety] = useState('')
  const [error, setError] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)

  // Al abrir, reflejar el plan guardado y mostrar lectura si ya existe.
  // Ajuste de estado durante el render (patrón recomendado por React en vez
  // de un efecto): solo corre cuando `isOpen` cambia, así que si el padre
  // actualiza `plan` tras guardar no se pisa lo que se está viendo.
  const [wasOpen, setWasOpen] = useState(false)
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (isOpen) {
      setSignals(plan?.signals || '')
      setStrategies([0, 1, 2].map((i) => plan?.strategies?.[i] || ''))
      setPeoplePlaces(plan?.peoplePlaces || '')
      setMeansSafety(plan?.meansSafety || '')
      setEditing(!planHasContent(plan))
      setError('')
      setSavedNotice(false)
    }
  }

  const draft = { signals, strategies, peoplePlaces, meansSafety }
  const isEmpty = !planHasContent(draft)

  const setStrategy = (index, value) => {
    setStrategies((current) => current.map((s, i) => (i === index ? value : s)))
  }

  const handleSave = () => {
    try {
      onSave({
        ...(plan || {}),
        signals: signals.trim(),
        strategies: strategies.map((s) => s.trim()),
        peoplePlaces: peoplePlaces.trim(),
        meansSafety: meansSafety.trim(),
        updatedAt: new Date().toISOString(),
      })
      setSignals(signals.trim())
      setStrategies(strategies.map((s) => s.trim()))
      setPeoplePlaces(peoplePlaces.trim())
      setMeansSafety(meansSafety.trim())
      setError('')
      setSavedNotice(true)
      setEditing(false)
    } catch {
      setError('No se pudo guardar tu plan. Inténtalo de nuevo.')
    }
  }

  const sosButtons = (compact = false) => (
    <div className="flex flex-wrap gap-1.5">
      {SOS_TOOLS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onOpenSosTool?.(id)}
          className={`min-h-11 inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-mint font-bold cursor-pointer hover:brightness-95 ${
            compact ? 'px-2.5 text-xs' : 'px-3 text-sm'
          }`}
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  )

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
            aria-labelledby="coping-plan-title"
            tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2 min-w-0">
                <LifeBuoy className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="coping-plan-title" className="font-doodle text-2xl font-bold leading-tight">
                  Mi plan para momentos difíciles
                </h2>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                aria-label="Cerrar mi plan"
                className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-ink">
              <p className="text-sm leading-relaxed text-ink/85">
                Este plan se escribe en calma, con tus palabras, para no tener que pensar desde
                cero cuando el momento se ponga difícil. Puedes dejar partes en blanco y
                completarlo después.
              </p>
              <p className="text-sm font-bold bg-sun/40 border-2 border-ink rounded-xl px-3 py-2">
                Este plan no sustituye la ayuda urgente. Si estás en riesgo ahora, llama a la
                Línea de la Vida o al 911 (abajo, siempre visibles).
              </p>

              {savedNotice && !editing && (
                <p role="status" className="text-sm font-bold bg-mint/50 border-2 border-ink rounded-xl px-3 py-2">
                  Tu plan quedó guardado solo en tu celular.
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm font-bold text-red-800 bg-coral/30 border-2 border-ink rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              {editing ? (
                <form
                  className="space-y-5"
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (!isEmpty) handleSave()
                  }}
                >
                  <div>
                    <label htmlFor="coping-signals" className="font-bold text-sm block">
                      1. Mis señales de que necesito usar este plan
                    </label>
                    <p className="text-xs text-ink/70 mt-0.5">
                      Lo que notas en tu cuerpo, tu mente o tu conducta cuando empiezas a
                      sentirte mal.
                    </p>
                    <textarea
                      id="coping-signals"
                      value={signals}
                      onChange={(event) => setSignals(event.target.value)}
                      rows={3}
                      placeholder="Ej.: no duermo bien, dejo de contestar mensajes, me duele el pecho…"
                      className={`${inputClass} mt-2`}
                    />
                  </div>

                  <fieldset>
                    <legend className="font-bold text-sm">
                      2. Estrategias que puedo hacer por mi cuenta
                    </legend>
                    <p className="text-xs text-ink/70 mt-0.5">
                      Escribe hasta 3 cosas que te han ayudado antes. Los botones abren las
                      herramientas SOS de EmotiLab por si quieres practicarlas ahora.
                    </p>
                    <div className="space-y-3 mt-2">
                      {strategies.map((strategy, index) => (
                        <div key={index} className="space-y-1.5">
                          <label htmlFor={`coping-strategy-${index}`} className="text-sm font-bold block">
                            Estrategia {index + 1}
                          </label>
                          <input
                            id={`coping-strategy-${index}`}
                            type="text"
                            value={strategy}
                            onChange={(event) => setStrategy(index, event.target.value)}
                            placeholder={
                              index === 0
                                ? 'Ej.: respirar lento unos minutos'
                                : index === 1
                                  ? 'Ej.: nombrar 5 cosas que veo, 4 que escucho…'
                                  : 'Ej.: salir a caminar una cuadra'
                            }
                            className={inputClass}
                          />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-ink/70">Practicar en SOS:</span>
                            <button
                              type="button"
                              onClick={() => onOpenSosTool?.(SOS_TOOLS[index].id)}
                              className="min-h-11 inline-flex items-center gap-1.5 px-2.5 rounded-xl border-2 border-ink bg-mint text-xs font-bold cursor-pointer hover:brightness-95"
                            >
                              {(() => {
                                const Icon = SOS_TOOLS[index].Icon
                                return <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                              })()}
                              {SOS_TOOLS[index].label}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label htmlFor="coping-people-places" className="font-bold text-sm block">
                      3. Personas y lugares que me distraen o me acompañan
                    </label>
                    <p className="text-xs text-ink/70 mt-0.5">
                      Gente con quien estar, lugares donde te sientes a salvo, actividades que te
                      sacan un rato del malestar.
                    </p>
                    <textarea
                      id="coping-people-places"
                      value={peoplePlaces}
                      onChange={(event) => setPeoplePlaces(event.target.value)}
                      rows={3}
                      placeholder="Ej.: ir a casa de mi hermana, la biblioteca, pasear al perro…"
                      className={`${inputClass} mt-2`}
                    />
                  </div>

                  <div>
                    <label htmlFor="coping-means-safety" className="font-bold text-sm block">
                      4. Cómo alejarme de lo que podría dañarme
                    </label>
                    <p className="text-xs text-ink/70 mt-0.5">
                      Un paso concreto, pensado en calma, para poner distancia entre tú y
                      cualquier medio que pudiera hacerte daño.
                    </p>
                    <textarea
                      id="coping-means-safety"
                      value={meansSafety}
                      onChange={(event) => setMeansSafety(event.target.value)}
                      rows={3}
                      placeholder="Ej.: alejarme de objetos o sustancias que podrían dañarme, salir a un lugar con gente, llamar a alguien de confianza y quedarme en llamada…"
                      className={`${inputClass} mt-2`}
                    />
                  </div>

                  {isEmpty && (
                    <p className="text-xs text-ink/70">
                      Escribe al menos una parte de tu plan para poder guardarlo.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 justify-end">
                    <DoodleButton
                      variant="paper"
                      className="min-h-11"
                      onClick={() => (planHasContent(plan) ? setEditing(false) : onClose())}
                    >
                      Cancelar
                    </DoodleButton>
                    <DoodleButton
                      type="submit"
                      variant="mint"
                      disabled={isEmpty}
                      className="min-h-11"
                    >
                      Guardar mi plan
                    </DoodleButton>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <ReadSection title="1. Mis señales">
                    {signals.trim() || <span className="text-ink/60">Sin completar todavía.</span>}
                  </ReadSection>

                  <ReadSection title="2. Estrategias que puedo hacer por mi cuenta">
                    {strategies.some((s) => s.trim()) ? (
                      <ol className="list-decimal pl-5 space-y-1">
                        {strategies
                          .filter((s) => s.trim())
                          .map((strategy, index) => (
                            <li key={index} className="break-words">{strategy}</li>
                          ))}
                      </ol>
                    ) : (
                      <span className="text-ink/60">Sin completar todavía.</span>
                    )}
                    <div className="mt-3">
                      <p className="text-xs font-bold text-ink/70 mb-1.5">Usar ahora en SOS:</p>
                      {sosButtons()}
                    </div>
                  </ReadSection>

                  <ReadSection title="3. Personas y lugares">
                    {peoplePlaces.trim() || (
                      <span className="text-ink/60">Sin completar todavía.</span>
                    )}
                  </ReadSection>

                  <ReadSection title="4. Alejarme de lo que podría dañarme">
                    {meansSafety.trim() || (
                      <span className="text-ink/60">Sin completar todavía.</span>
                    )}
                  </ReadSection>

                  <div className="flex flex-wrap gap-2 justify-end pt-1">
                    <DoodleButton
                      variant="sun"
                      className="min-h-11"
                      onClick={() => {
                        setSavedNotice(false)
                        setEditing(true)
                      }}
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                      Editar mi plan
                    </DoodleButton>
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 sm:px-5 py-3.5 bg-white border-t-2 border-ink">
              <p className="text-xs font-bold text-ink/70 mb-2">Ayuda inmediata, siempre a la mano:</p>
              <div className="flex flex-wrap gap-1.5">
                <a
                  href="tel:8009112000"
                  className="min-h-11 inline-flex items-center gap-1.5 px-3 rounded-xl border-2 border-ink bg-coral text-sm font-bold hover:brightness-95"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Línea de la Vida 800 911 2000
                </a>
                <a
                  href="tel:911"
                  className="min-h-11 inline-flex items-center gap-1.5 px-3 rounded-xl border-2 border-ink bg-coral text-sm font-bold hover:brightness-95"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  911
                </a>
                <button
                  type="button"
                  onClick={() => onOpenSupport?.()}
                  className="min-h-11 inline-flex items-center gap-1.5 px-3 rounded-xl border-2 border-ink bg-sun text-sm font-bold cursor-pointer hover:brightness-95"
                >
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Red de Apoyo
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
