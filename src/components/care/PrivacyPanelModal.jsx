import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShieldCheck, Trash2, Lock, TriangleAlert } from 'lucide-react'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import DoodleButton from '../ui/DoodleButton'
import RecoveryCodeBox from './RecoveryCodeBox'

// Categorías borrables por separado. La clave es lo que recibe
// onDeleteCategory; la etiqueta es lo que ve la persona.
const DELETE_CATEGORIES = [
  { key: 'diary', label: 'Diario' },
  { key: 'checkins', label: 'Check-ins' },
  { key: 'sleep', label: 'Sueño' },
  { key: 'plan', label: 'Mi plan para momentos difíciles' },
  { key: 'program', label: 'Programa y metas' },
  { key: 'logs', label: 'Pausas SOS (bitácora)' },
  { key: 'moods', label: 'Termómetro diario' },
]

const inputClass =
  'w-full min-w-0 min-h-11 rounded-xl border-2 border-ink bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:outline-none focus:ring-2 focus:ring-ink/40'

// Panel «qué datos hay y dónde están»: inventario, borrado granular con
// confirmación en dos pasos y NIP opcional para tu celular con código de
// recuperación. El NIP nunca bloquea SOS ni Ayuda urgente.
export default function PrivacyPanelModal({
  isOpen,
  onClose,
  counts,
  onDeleteCategory,
  pinSet,
  pinHasRecovery,
  onSetPin,
  onGenerateRecovery,
  onRemovePin,
}) {
  const [pendingCode, setPendingCode] = useState('')
  // Mientras el código de recuperación está en pantalla no se puede cerrar:
  // se muestra una sola vez y hay que confirmar que ya se guardó.
  const close = useCallback(() => {
    if (!pendingCode) onClose()
  }, [onClose, pendingCode])
  const dialogRef = useAccessibleModal(isOpen, close)

  const [confirmingKey, setConfirmingKey] = useState(null)
  const [deletedKeys, setDeletedKeys] = useState([])
  const [pin, setPin] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [confirmingRemovePin, setConfirmingRemovePin] = useState(false)
  const [pinBusy, setPinBusy] = useState(false)
  const [currentPin, setCurrentPin] = useState('')
  const [confirmingRegenerate, setConfirmingRegenerate] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Reiniciar confirmaciones, PIN tecleado y avisos en cada apertura
  // (ajuste durante el render, sin efecto).
  const [wasOpen, setWasOpen] = useState(false)
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (isOpen) {
      setConfirmingKey(null)
      setDeletedKeys([])
      setPin('')
      setPinConfirm('')
      setConfirmingRemovePin(false)
      setPinBusy(false)
      setPendingCode('')
      setCurrentPin('')
      setConfirmingRegenerate(false)
      setError('')
      setNotice('')
    }
  }

  const handleDelete = (category) => {
    try {
      onDeleteCategory?.(category.key)
      setDeletedKeys((current) => [...current, category.key])
      setConfirmingKey(null)
      setError('')
      setNotice(`Se borró: ${category.label}.`)
    } catch {
      setError(`No se pudo borrar «${category.label}». Inténtalo de nuevo.`)
    }
  }

  const handleSetPin = async (event) => {
    event.preventDefault()
    if (!/^\d{4,6}$/.test(pin)) {
      setError('El NIP debe tener de 4 a 6 dígitos, solo números.')
      return
    }
    if (pin !== pinConfirm) {
      setError('Los dos NIP no coinciden. Escríbelos de nuevo.')
      return
    }
    setPinBusy(true)
    try {
      const recoveryCode = await onSetPin?.(pin)
      if (recoveryCode) {
        setPin('')
        setPinConfirm('')
        setError('')
        setNotice('')
        setPendingCode(recoveryCode)
      } else {
        setError('No se pudo guardar el NIP. Inténtalo de nuevo.')
      }
    } catch {
      setError('No se pudo guardar el NIP. Inténtalo de nuevo.')
    } finally {
      setPinBusy(false)
    }
  }

  const handleGenerateRecovery = async (event) => {
    event.preventDefault()
    setPinBusy(true)
    try {
      const recoveryCode = await onGenerateRecovery?.(currentPin)
      if (recoveryCode) {
        setCurrentPin('')
        setConfirmingRegenerate(false)
        setError('')
        setNotice('')
        setPendingCode(recoveryCode)
      } else {
        setError('Ese NIP no coincide. Escríbelo de nuevo para generar tu código.')
      }
    } catch {
      setError('No se pudo generar el código. Inténtalo de nuevo.')
    } finally {
      setPinBusy(false)
    }
  }

  const handleRemovePin = async () => {
    setPinBusy(true)
    try {
      await onRemovePin?.()
      setConfirmingRemovePin(false)
      setError('')
      setNotice('NIP quitado. EmotiLab ya no lo pedirá al abrir aquí y tu código de recuperación dejó de servir.')
    } catch {
      setError('No se pudo quitar el NIP. Inténtalo de nuevo.')
    } finally {
      setPinBusy(false)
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
            aria-labelledby="privacy-panel-title"
            tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="privacy-panel-title" className="font-doodle text-2xl font-bold leading-tight">
                  Tus datos en EmotiLab
                </h2>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={close}
                aria-label="Cerrar tus datos"
                className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-6 text-ink">
              {error && (
                <p role="alert" className="text-sm font-bold text-red-800 bg-coral/30 border-2 border-ink rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="text-sm font-bold bg-mint/50 border-2 border-ink rounded-xl px-3 py-2">
                  {notice}
                </p>
              )}

              <section aria-labelledby="privacy-panel-counts">
                <h3 id="privacy-panel-counts" className="font-doodle text-xl font-bold">
                  Qué hay guardado y dónde
                </h3>
                {counts?.length > 0 ? (
                  <ul className="mt-2 rounded-xl border-2 border-ink bg-white divide-y divide-ink/15">
                    {counts.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                      >
                        <span className="min-w-0 break-words">{item.label}</span>
                        <span className="font-bold shrink-0">{item.count}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink/75 mt-2">
                    Todavía no hay registros guardados en tu celular.
                  </p>
                )}
                <div className="text-sm leading-relaxed text-ink/90 space-y-2 mt-3">
                  <p>
                    Todo vive <strong>solo en tu celular</strong>, en tu propio espacio: si entras
                    sin cuenta, es tu espacio sin cuenta; si entras con tu correo, es el espacio
                    de tu cuenta. Al cerrar sesión, tus registros no quedan a la vista de otra
                    persona que use el mismo celular.
                  </p>
                  <p>
                    Lo de Mi espacio (check-ins, diario, sueño, tu plan, programa y metas)
                    <strong> nunca sale de tu celular</strong>, aunque tengas cuenta. Lo único
                    que puede guardarse también en tu cuenta, si tú quieres, es tu bitácora de
                    pausas y tu termómetro.
                  </p>
                  <p>
                    Tu copia de respaldo se puede leer como texto: cualquiera que abra ese
                    archivo puede leer tu historial. Guárdala en un lugar privado y revísala
                    antes de compartirla.
                  </p>
                </div>
              </section>

              <section aria-labelledby="privacy-panel-delete">
                <h3 id="privacy-panel-delete" className="font-doodle text-xl font-bold">
                  Borrar por partes
                </h3>
                <p className="text-sm text-ink/85 mt-1">
                  Puedes borrar una categoría sin tocar las demás. Cada borrado pide
                  confirmación y no se puede deshacer.
                </p>
                <ul className="space-y-1.5 mt-3">
                  {DELETE_CATEGORIES.map((category) => {
                    const deleted = deletedKeys.includes(category.key)
                    const confirming = confirmingKey === category.key
                    return (
                      <li
                        key={category.key}
                        className="rounded-xl border-2 border-ink bg-white px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-sm font-bold min-w-0 break-words">
                            {category.label}
                          </span>
                          {deleted ? (
                            <span className="text-sm font-bold text-ink/60">Borrado</span>
                          ) : !confirming ? (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmingKey(category.key)
                                setNotice('')
                              }}
                              aria-label={`Borrar ${category.label}`}
                              className="min-h-11 inline-flex items-center gap-1.5 px-3 rounded-xl border-2 border-ink bg-paper text-sm font-bold cursor-pointer hover:bg-coral/40"
                            >
                              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              Borrar
                            </button>
                          ) : null}
                        </div>
                        {confirming && !deleted && (
                          <div className="mt-2">
                            <p className="text-sm">
                              ¿Seguro que quieres borrar <strong>{category.label}</strong>? No se
                              puede deshacer.
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              <DoodleButton
                                variant="paper"
                                size="sm"
                                className="min-h-11"
                                onClick={() => setConfirmingKey(null)}
                              >
                                Cancelar
                              </DoodleButton>
                              <DoodleButton
                                variant="coral"
                                size="sm"
                                className="min-h-11"
                                onClick={() => handleDelete(category)}
                              >
                                Sí, borrar
                              </DoodleButton>
                            </div>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>

              <section aria-labelledby="privacy-panel-pin">
                <h3 id="privacy-panel-pin" className="font-doodle text-xl font-bold flex items-center gap-2">
                  <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
                  NIP opcional para tu celular
                </h3>
                <p className="text-sm leading-relaxed mt-2 bg-mint/40 border-2 border-ink rounded-xl px-3 py-2.5">
                  <strong>Importante:</strong> el NIP <strong>nunca</strong> bloquea el botón SOS
                  ni la Ayuda urgente. En un momento difícil siempre podrás pedir ayuda sin
                  escribir ningún código.
                </p>
                <p className="text-sm leading-relaxed text-ink/90 mt-2 flex gap-2">
                  <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Al crear tu NIP recibirás un <strong>código de recuperación</strong> para
                    guardarlo fuera de la app: con él podrás entrar si olvidas tu NIP, sin
                    perder tus registros. Nadie más conoce tu código: EmotiLab no lo guarda
                    escrito en ningún lado. Si pierdes el NIP y también el código, el último
                    recurso es empezar de cero, que borra lo personal guardado en tu celular.
                  </span>
                </p>

                {pendingCode && (
                  <div className="mt-3">
                    <RecoveryCodeBox
                      code={pendingCode}
                      onConfirm={() => {
                        setPendingCode('')
                        setNotice('NIP y código de recuperación guardados. Te pediremos el NIP al abrir EmotiLab aquí.')
                      }}
                    />
                  </div>
                )}

                {pinSet ? (!pendingCode && (
                  <div className="mt-3 space-y-4">
                    <p className="text-sm font-bold">Ya tienes un NIP activo aquí.</p>
                    {pinHasRecovery ? (
                      <p className="text-sm leading-relaxed">
                        Tu código de recuperación está activo. Si lo perdiste, puedes generar
                        uno nuevo con tu NIP actual; el anterior dejará de servir.
                      </p>
                    ) : (
                      <p className="text-sm leading-relaxed">
                        Tu NIP se creó antes de que existiera el código de recuperación.
                        Genera el tuyo ahora con tu NIP actual para poder entrar si un día lo
                        olvidas.
                      </p>
                    )}
                    <form onSubmit={handleGenerateRecovery} className="space-y-2">
                      <label htmlFor="privacy-current-pin" className="text-sm font-bold block">
                        Escribe tu NIP actual
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          id="privacy-current-pin"
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={currentPin}
                          onChange={(event) =>
                            setCurrentPin(event.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="••••"
                          className={`${inputClass} max-w-40`}
                        />
                        {!confirmingRegenerate && pinHasRecovery ? (
                          <DoodleButton
                            variant="paper"
                            className="min-h-11"
                            disabled={pinBusy || currentPin.length < 4}
                            onClick={() => setConfirmingRegenerate(true)}
                          >
                            Generar código nuevo…
                          </DoodleButton>
                        ) : (
                          <DoodleButton
                            type="submit"
                            variant="mint"
                            className="min-h-11"
                            disabled={pinBusy || currentPin.length < 4}
                          >
                            {pinBusy ? 'Generando…' : 'Generar mi código'}
                          </DoodleButton>
                        )}
                      </div>
                      {confirmingRegenerate && pinHasRecovery && (
                        <p className="text-sm">
                          Al generar uno nuevo, tu código anterior dejará de servir de
                          inmediato. Pulsa «Generar mi código» solo si ya no lo tienes o
                          quieres cambiarlo.
                        </p>
                      )}
                    </form>
                    {!confirmingRemovePin ? (
                      <DoodleButton
                        variant="paper"
                        className="min-h-11"
                        disabled={pinBusy}
                        onClick={() => setConfirmingRemovePin(true)}
                      >
                        Quitar NIP
                      </DoodleButton>
                    ) : (
                      <div>
                        <p className="text-sm">
                          ¿Quitar el NIP? EmotiLab dejará de pedirlo al abrir aquí y tu código
                          de recuperación dejará de servir.
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <DoodleButton
                            variant="paper"
                            size="sm"
                            className="min-h-11"
                            disabled={pinBusy}
                            onClick={() => setConfirmingRemovePin(false)}
                          >
                            Cancelar
                          </DoodleButton>
                          <DoodleButton
                            variant="coral"
                            size="sm"
                            className="min-h-11"
                            disabled={pinBusy}
                            onClick={handleRemovePin}
                          >
                            Sí, quitar NIP
                          </DoodleButton>
                        </div>
                      </div>
                    )}
                  </div>
                )) : (
                  <form onSubmit={handleSetPin} className="mt-3 space-y-3">
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="privacy-pin" className="text-sm font-bold block mb-1">
                          NIP nuevo (4 a 6 dígitos)
                        </label>
                        <input
                          id="privacy-pin"
                          type="password"
                          inputMode="numeric"
                          autoComplete="new-password"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={pin}
                          onChange={(event) =>
                            setPin(event.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="••••"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="privacy-pin-confirm" className="text-sm font-bold block mb-1">
                          Repite el NIP
                        </label>
                        <input
                          id="privacy-pin-confirm"
                          type="password"
                          inputMode="numeric"
                          autoComplete="new-password"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={pinConfirm}
                          onChange={(event) =>
                            setPinConfirm(event.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="••••"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <DoodleButton
                      type="submit"
                      variant="mint"
                      className="min-h-11"
                      disabled={pinBusy || pin.length < 4 || pinConfirm.length < 4}
                    >
                      {pinBusy ? 'Guardando…' : 'Activar NIP'}
                    </DoodleButton>
                  </form>
                )}
              </section>

              <section aria-labelledby="privacy-panel-discreet">
                <h3 id="privacy-panel-discreet" className="font-doodle text-xl font-bold">
                  ¿Y un modo discreto?
                </h3>
                <p className="text-sm leading-relaxed text-ink/90 mt-1">
                  Por ahora no se puede cambiar el nombre ni el icono de EmotiLab en tu
                  pantalla: son parte de cómo se instala la app, y cambiarlos podría dejarla
                  duplicada o hacer que dejara de abrir. Si compartes tu celular, el NIP es tu
                  protección para que nadie más lea tus registros.
                </p>
              </section>
            </div>

            <div className="px-4 sm:px-5 py-4 bg-white border-t-2 border-ink">
              <div className="flex flex-wrap gap-2 justify-end">
                <DoodleButton variant="mint" onClick={close} disabled={Boolean(pendingCode)} className="min-h-11">
                  Entendido
                </DoodleButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
