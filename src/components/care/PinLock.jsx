import { useEffect, useState } from 'react'
import { Lock, HeartPulse, HeartHandshake, TriangleAlert } from 'lucide-react'
import DoodleButton from '../ui/DoodleButton'
import RecoveryCodeBox from './RecoveryCodeBox'

const inputClass =
  'w-full min-w-0 min-h-11 px-3 rounded-xl border-2 border-ink bg-white text-ink focus:outline-none focus:ring-2 focus:ring-ink/40'
const pinInputClass = `${inputClass} text-lg tracking-[0.3em]`

const MAX_FAILURES = 3
const COOLDOWN_SECONDS = 20

// Pantalla de bloqueo por NIP local. El SOS y la Ayuda urgente siempre están
// disponibles sin NIP. Flujos: desbloquear, «Olvidé mi NIP» con código de
// recuperación (crea NIP nuevo y código nuevo) y reinicio seguro como
// último recurso (borra los datos personales locales de esta identidad).
export default function PinLock({
  hasRecovery,
  isAccount,
  onUnlock,
  onCheckRecovery,
  onRecover,
  onFinishRecovery,
  onReset,
  onOpenSos,
  onOpenSupport,
}) {
  const [mode, setMode] = useState('pin') // pin | forgot | new-pin | show-code | reset-1 | reset-2
  const [pin, setPin] = useState('')
  const [code, setCode] = useState('')
  const [newPin, setNewPin] = useState('')
  const [newPinConfirm, setNewPinConfirm] = useState('')
  const [newCode, setNewCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [failures, setFailures] = useState(0)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const registerFailure = (message) => {
    const next = failures + 1
    if (next >= MAX_FAILURES) {
      setFailures(0)
      setCooldown(COOLDOWN_SECONDS)
      setError(`Demasiados intentos. Espera ${COOLDOWN_SECONDS} segundos y vuelve a intentarlo, sin prisa.`)
    } else {
      setFailures(next)
      setError(message)
    }
  }

  const goTo = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const submitPin = async (event) => {
    event.preventDefault()
    if (busy || cooldown > 0) return
    setBusy(true)
    try {
      const ok = await onUnlock(pin)
      if (!ok) registerFailure('Ese NIP no coincide. Inténtalo de nuevo, sin prisa.')
    } catch {
      setError('No se pudo comprobar el NIP. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  const submitCode = async (event) => {
    event.preventDefault()
    if (busy || cooldown > 0) return
    setBusy(true)
    try {
      const ok = await onCheckRecovery(code)
      if (ok) {
        setFailures(0)
        goTo('new-pin')
      } else {
        registerFailure('Ese código no coincide. Revísalo e inténtalo de nuevo.')
      }
    } catch {
      setError('No se pudo comprobar el código. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  const submitNewPin = async (event) => {
    event.preventDefault()
    if (busy) return
    if (!/^\d{4,6}$/.test(newPin)) {
      setError('El NIP nuevo debe tener de 4 a 6 dígitos, solo números.')
      return
    }
    if (newPin !== newPinConfirm) {
      setError('Los dos NIP no coinciden. Escríbelos de nuevo.')
      return
    }
    setBusy(true)
    try {
      const recoveryCode = await onRecover(code, newPin)
      if (recoveryCode) {
        setNewCode(recoveryCode)
        setCode('')
        setNewPin('')
        setNewPinConfirm('')
        goTo('show-code')
      } else {
        setError('Ese código ya no es válido. Vuelve a empezar con «Olvidé mi NIP».')
        goTo('forgot')
      }
    } catch {
      setError('No se pudo guardar el NIP nuevo. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  const cooldownNote = cooldown > 0 && (
    <p role="status" className="text-sm font-bold">
      Espera {cooldown} s para volver a intentarlo. El SOS y la Ayuda urgente siguen abiertos.
    </p>
  )

  return (
    <section className="doodle-card p-5 sm:p-6 space-y-4 max-w-md mx-auto w-full" aria-labelledby="pin-title">
      <div className="flex items-center gap-2">
        <Lock className="w-6 h-6 shrink-0" aria-hidden="true" />
        <h2 id="pin-title" className="font-doodle text-3xl font-bold leading-tight">
          Tu espacio está protegido
        </h2>
      </div>
      <p className="text-sm font-semibold text-ink/85">
        Escribe tu NIP para ver tu bitácora y tus registros. El SOS y la
        Ayuda urgente nunca se bloquean.
      </p>

      {mode === 'pin' && (
        <>
          <form onSubmit={submitPin} className="space-y-3">
            <label htmlFor="pin-input" className="text-sm font-bold block">NIP (4 a 6 dígitos)</label>
            <input
              id="pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              maxLength={6}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className={pinInputClass}
            />
            {error && <p role="alert" className="text-sm font-bold">{error}</p>}
            {cooldownNote}
            <DoodleButton
              type="submit"
              variant="mint"
              size="md"
              className="w-full min-h-11"
              disabled={busy || cooldown > 0 || pin.length < 4}
            >
              <Lock className="w-4 h-4" aria-hidden="true" /><span>Desbloquear</span>
            </DoodleButton>
          </form>
          <button
            type="button"
            onClick={() => goTo('forgot')}
            className="min-h-11 underline font-bold text-sm cursor-pointer hover:text-ink"
          >
            Olvidé mi NIP
          </button>
        </>
      )}

      {mode === 'forgot' && (
        <>
          <h3 className="font-doodle text-2xl font-bold">Olvidé mi NIP</h3>
          {hasRecovery ? (
            <form onSubmit={submitCode} className="space-y-3">
              <p className="text-sm leading-relaxed">
                Escribe tu <strong>código de recuperación</strong> (el que guardaste fuera de
                la app al crear tu NIP). Puedes escribirlo con o sin guión, en mayúsculas o
                minúsculas. Al entrar crearás un NIP nuevo y un código nuevo; el anterior
                dejará de servir.
              </p>
              <label htmlFor="recovery-code-input" className="text-sm font-bold block">
                Código de recuperación
              </label>
              <input
                id="recovery-code-input"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={12}
                placeholder="K7M2-9QX4"
                value={code}
                onChange={(event) => setCode(event.target.value.slice(0, 12))}
                className={`${inputClass} text-lg font-bold tracking-[0.14em] uppercase`}
              />
              {error && <p role="alert" className="text-sm font-bold">{error}</p>}
              {cooldownNote}
              <DoodleButton
                type="submit"
                variant="mint"
                size="md"
                className="w-full min-h-11"
                disabled={busy || cooldown > 0 || code.replace(/[^a-zA-Z0-9]/g, '').length < 8}
              >
                <span>Comprobar código</span>
              </DoodleButton>
            </form>
          ) : (
            <p className="text-sm leading-relaxed">
              Este NIP se creó antes de que existiera el código de recuperación, así que no
              hay código que comprobar. Si recuerdas tu NIP, entra con él y genera tu código
              desde <strong>Privacidad</strong>. Si no lo recuerdas, queda el reinicio seguro
              de abajo.
            </p>
          )}
          <div className="rounded-xl border-2 border-ink bg-paper px-3.5 py-3 space-y-2">
            <p className="text-sm font-bold flex items-center gap-2">
              <TriangleAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              ¿Tampoco tienes el código?
            </p>
            <p className="text-sm leading-relaxed">
              Como último recurso puedes hacer un <strong>reinicio seguro</strong>: quita el
              NIP y borra lo personal que tengas guardado en tu celular en tu espacio.
              No se puede deshacer.
            </p>
            <DoodleButton variant="paper" size="sm" className="min-h-11" onClick={() => goTo('reset-1')}>
              Reinicio seguro…
            </DoodleButton>
          </div>
          <button
            type="button"
            onClick={() => goTo('pin')}
            className="min-h-11 underline font-bold text-sm cursor-pointer hover:text-ink"
          >
            Volver a escribir mi NIP
          </button>
        </>
      )}

      {mode === 'new-pin' && (
        <form onSubmit={submitNewPin} className="space-y-3">
          <h3 className="font-doodle text-2xl font-bold">Crea tu NIP nuevo</h3>
          <p className="text-sm leading-relaxed">
            Tu código era correcto. Elige un NIP nuevo; al guardarlo se generará también un
            código de recuperación nuevo y el que acabas de usar dejará de servir.
          </p>
          <div>
            <label htmlFor="new-pin-input" className="text-sm font-bold block mb-1">
              NIP nuevo (4 a 6 dígitos)
            </label>
            <input
              id="new-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              pattern="[0-9]*"
              maxLength={6}
              value={newPin}
              onChange={(event) => setNewPin(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className={pinInputClass}
            />
          </div>
          <div>
            <label htmlFor="new-pin-confirm" className="text-sm font-bold block mb-1">
              Repite el NIP nuevo
            </label>
            <input
              id="new-pin-confirm"
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              pattern="[0-9]*"
              maxLength={6}
              value={newPinConfirm}
              onChange={(event) => setNewPinConfirm(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className={pinInputClass}
            />
          </div>
          {error && <p role="alert" className="text-sm font-bold">{error}</p>}
          <DoodleButton
            type="submit"
            variant="mint"
            size="md"
            className="w-full min-h-11"
            disabled={busy || newPin.length < 4 || newPinConfirm.length < 4}
          >
            <span>Guardar NIP nuevo</span>
          </DoodleButton>
        </form>
      )}

      {mode === 'show-code' && (
        <>
          <h3 className="font-doodle text-2xl font-bold">NIP nuevo guardado</h3>
          <RecoveryCodeBox
            code={newCode}
            confirmLabel="Ya lo guardé, entrar a EmotiLab"
            onConfirm={onFinishRecovery}
          />
        </>
      )}

      {mode === 'reset-1' && (
        <div className="space-y-3">
          <h3 className="font-doodle text-2xl font-bold">Reinicio seguro</h3>
          <p className="text-sm leading-relaxed">
            Esto borra, <strong>solo de tu espacio y solo en tu celular</strong>:
          </p>
          <ul className="text-sm leading-relaxed list-disc pl-5 space-y-1">
            <li>Tu NIP y tu código de recuperación.</li>
            <li>Tu bitácora de pausas SOS y tu termómetro diario.</li>
            <li>Tus check-ins, diario guiado y registro de sueño.</li>
            <li>Tu plan personal de calma y tu contacto de confianza.</li>
            <li>Tu avance en escenarios, programa «Semana de exámenes» y micro-metas.</li>
            <li>Tus preferencias de personalización, cápsulas leídas y recordatorios.</li>
          </ul>
          <p className="text-sm leading-relaxed">
            No borra lo de otra persona que use este celular, ni tus ajustes de sonido,
            vibración y movimiento.
            {isAccount
              ? ' Tampoco borra tu cuenta ni lo guardado en ella: si entras con tu correo, tu bitácora y tu termómetro podrían volver a aparecer; para borrar también lo de tu cuenta, entra después a los ajustes de tu cuenta.'
              : ''}
          </p>
          <p className="text-sm font-bold">No se puede deshacer.</p>
          <div className="flex flex-wrap gap-2">
            <DoodleButton variant="paper" size="sm" className="min-h-11" onClick={() => goTo('forgot')}>
              Cancelar
            </DoodleButton>
            <DoodleButton variant="coral" size="sm" className="min-h-11" onClick={() => goTo('reset-2')}>
              Entiendo, continuar
            </DoodleButton>
          </div>
        </div>
      )}

      {mode === 'reset-2' && (
        <div className="space-y-3">
          <h3 className="font-doodle text-2xl font-bold">¿Seguro que quieres reiniciar?</h3>
          <p className="text-sm leading-relaxed">
            Se borrarán tu NIP, tu código de recuperación y los datos personales locales de
            tu espacio en tu celular. EmotiLab abrirá como nuevo, sin NIP.
            <strong> Esto no se puede deshacer.</strong>
          </p>
          <div className="flex flex-wrap gap-2">
            <DoodleButton variant="paper" size="sm" className="min-h-11" onClick={() => goTo('forgot')}>
              No, cancelar
            </DoodleButton>
            <DoodleButton
              variant="coral"
              size="sm"
              className="min-h-11"
              onClick={() => onReset()}
            >
              Sí, borrar y reiniciar
            </DoodleButton>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <DoodleButton variant="coral" size="md" className="min-h-11" onClick={onOpenSos}>
          <HeartPulse className="w-4 h-4" aria-hidden="true" /><span>SOS calma</span>
        </DoodleButton>
        <DoodleButton variant="paper" size="md" className="min-h-11" onClick={onOpenSupport}>
          <HeartHandshake className="w-4 h-4" aria-hidden="true" /><span>Ayuda urgente</span>
        </DoodleButton>
      </div>
    </section>
  )
}
