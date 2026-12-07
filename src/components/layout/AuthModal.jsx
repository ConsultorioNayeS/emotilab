import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Lock, User, LogIn, UserPlus, AlertCircle, Cloud, Eye, EyeOff, KeyRound } from 'lucide-react'
import { getSupabase, isSupabaseConfigured } from '../../utils/supabaseClient'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'

function translateError(message = '') {
  const map = [
    ['Invalid login credentials', 'Correo o contraseña incorrectos.'],
    ['Email not confirmed', 'Tu correo aún no está confirmado. Revisa tu bandeja o reenvía la confirmación.'],
    ['User already registered', 'Ese correo ya tiene una cuenta. Prueba iniciar sesión.'],
    ['Password should be at least', 'La contraseña es demasiado corta.'],
    ['Unable to validate email address', 'Ese correo no parece válido.'],
    ['Email rate limit exceeded', 'Se enviaron demasiados correos. Espera unos minutos e inténtalo otra vez.'],
    ['For security purposes', 'Por seguridad, espera unos segundos antes de volver a intentarlo.'],
  ]
  const found = map.find(([key]) => message.includes(key))
  return found ? found[1] : 'No pudimos completar la acción. Revisa tus datos e inténtalo otra vez.'
}

export default function AuthModal({ isOpen, onClose, onOpenPrivacy, recoveryMode = false }) {
  const { playClick, playPop, playSuccess } = useSensoryFeedback()
  const [mode, setMode] = useState(recoveryMode ? 'update' : 'login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [notice, setNotice] = useState('')
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)
  const redirectTo = typeof window !== 'undefined' ? window.location.href.split('#')[0] : undefined

  const switchMode = (next) => {
    playPop('tap')
    setMode(next)
    setErrorMsg('')
    setNotice('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isSupabaseConfigured) return
    setErrorMsg('')
    setNotice('')
    if (mode === 'signup' && !consent) {
      setErrorMsg('Para crear la cuenta, confirma que entiendes qué datos se sincronizarán.')
      return
    }
    setLoading(true)
    try {
      const supabase = await getSupabase()
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: { display_name: fullName.trim() || 'Estudiante' },
          },
        })
        if (error) throw error
        if (data.session) {
          playSuccess()
          onClose()
        } else {
          setNotice('Cuenta creada. Revisa tu correo y confirma tu cuenta para poder sincronizar. Puedes seguir usando EmotiLab sin cuenta mientras tanto.')
          setMode('login')
        }
      } else if (mode === 'update') {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        playSuccess()
        setNotice('Contraseña actualizada.')
        setTimeout(onClose, 900)
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
        if (error) throw error
        setNotice('Si ese correo tiene cuenta, te enviamos un enlace para restablecer tu contraseña.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
        playSuccess()
        onClose()
      }
    } catch (err) {
      setErrorMsg(translateError(err.message))
    } finally {
      setLoading(false)
    }
  }

  const resendConfirmation = async () => {
    if (!email.trim()) {
      setErrorMsg('Escribe tu correo para reenviar la confirmación.')
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      const supabase = await getSupabase()
      const { error } = await supabase.auth.resend({
        type: 'signup', email: email.trim(), options: { emailRedirectTo: redirectTo },
      })
      if (error) throw error
      setNotice('Te reenviamos el correo de confirmación.')
    } catch (err) {
      setErrorMsg(translateError(err.message))
    } finally {
      setLoading(false)
    }
  }

  const title = mode === 'login' ? 'Entrar a mi cuenta' : mode === 'signup' ? 'Crear cuenta personal' : mode === 'update' ? 'Nueva contraseña' : 'Recuperar contraseña'

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]">
          <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="auth-title" tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-md bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-mint border-2 border-ink flex items-center justify-center"><Cloud className="w-4 h-4" /></div>
                <h2 id="auth-title" className="font-doodle text-2xl font-bold leading-none">{title}</h2>
              </div>
              <button type="button" data-autofocus onClick={() => { playClick('tap'); onClose() }}
                aria-label="Cerrar acceso"
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <p className="text-xs font-semibold text-ink/80 leading-relaxed">
                Opcional: solo si quieres sincronizar bitácora y termómetro entre dispositivos.
                Sin cuenta, todo se guarda en este dispositivo y entras directo, sin Google.
              </p>

              {!isSupabaseConfigured ? (
                <div className="p-4 rounded-xl bg-sun/35 border-2 border-ink text-xs font-semibold">
                  La sincronización no está activada en esta versión. Puedes usar EmotiLab
                  en este dispositivo sin problema.
                </div>
              ) : (
                <>
                  {mode !== 'update' && (
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tipo de acceso">
                    <button type="button" aria-pressed={mode === 'login'} onClick={() => switchMode('login')}
                      className={`min-h-11 rounded-xl border-2 border-ink text-xs font-bold cursor-pointer ${mode === 'login' ? 'bg-mint' : 'bg-white hover:bg-paper-alt'}`}>
                      Ya tengo cuenta
                    </button>
                    <button type="button" aria-pressed={mode === 'signup'} onClick={() => switchMode('signup')}
                      className={`min-h-11 rounded-xl border-2 border-ink text-xs font-bold cursor-pointer ${mode === 'signup' ? 'bg-mint' : 'bg-white hover:bg-paper-alt'}`}>
                      Registrarme
                    </button>
                  </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-3">
                    {mode === 'signup' && (
                      <div>
                        <label htmlFor="auth-name" className="text-xs font-bold block mb-1">Tu nombre o apodo</label>
                        <div className="relative">
                          <User className="w-4 h-4 text-ink/60 absolute left-3 top-3.5" />
                          <input id="auth-name" type="text" autoComplete="name" required value={fullName}
                            onChange={(e) => setFullName(e.target.value)} placeholder="Ej. Sofía M."
                            className="w-full min-h-11 pl-9 pr-3 rounded-xl border-2 border-ink bg-white text-sm" />
                        </div>
                      </div>
                    )}

                    {mode !== 'update' && (
                    <div>
                      <label htmlFor="auth-email" className="text-xs font-bold block mb-1">Correo electrónico</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-ink/60 absolute left-3 top-3.5" />
                        <input id="auth-email" type="email" autoComplete="email" inputMode="email" required value={email}
                          onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com"
                          className="w-full min-h-11 pl-9 pr-3 rounded-xl border-2 border-ink bg-white text-sm" />
                      </div>
                    </div>
                    )}

                    {mode !== 'reset' && (
                      <div>
                        <label htmlFor="auth-password" className="text-xs font-bold block mb-1">
                          Contraseña {mode === 'signup' || mode === 'update' ? '(mínimo 8 caracteres)' : ''}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-ink/60 absolute left-3 top-3.5" />
                          <input id="auth-password" type={showPassword ? 'text' : 'password'}
                            autoComplete={mode === 'signup' || mode === 'update' ? 'new-password' : 'current-password'}
                            required minLength={mode === 'signup' || mode === 'update' ? 8 : undefined} value={password}
                            onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                            className="w-full min-h-11 pl-9 pr-12 rounded-xl border-2 border-ink bg-white text-sm" />
                          <button type="button" onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            className="absolute right-1 top-1 min-w-9 min-h-9 inline-flex items-center justify-center rounded-lg cursor-pointer">
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === 'signup' && (
                      <label className="flex items-start gap-2 text-xs font-semibold leading-relaxed cursor-pointer">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-4 h-4" />
                        <span>
                          Entiendo que mi bitácora y termómetro se guardarán en mi cuenta para sincronizar,
                          y que el contacto de confianza solo se subirá si yo lo autorizo.{' '}
                          {onOpenPrivacy && (
                            <button type="button" onClick={onOpenPrivacy} className="underline font-extrabold cursor-pointer">
                              Ver privacidad
                            </button>
                          )}
                        </span>
                      </label>
                    )}

                    {errorMsg && (
                      <div role="alert" className="p-3 rounded-xl bg-coral/35 border-2 border-ink text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" /><span>{errorMsg}</span>
                      </div>
                    )}
                    {notice && <p role="status" className="p-3 rounded-xl bg-mint/40 border-2 border-ink text-xs font-bold">{notice}</p>}

                    <DoodleButton type="submit" variant="mint" size="lg" disabled={loading} className="w-full">
                      {mode === 'login' ? <LogIn className="w-4 h-4" /> : mode === 'signup' ? <UserPlus className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
                      <span>{loading ? 'Conectando…' : mode === 'login' ? 'Entrar y sincronizar' : mode === 'signup' ? 'Crear mi cuenta' : mode === 'update' ? 'Guardar nueva contraseña' : 'Enviar enlace de recuperación'}</span>
                    </DoodleButton>
                  </form>

                  {mode !== 'update' && (
                  <div className="flex flex-wrap justify-between gap-2 text-xs font-bold">
                    {mode !== 'reset' ? (
                      <button type="button" onClick={() => switchMode('reset')} className="min-h-11 underline cursor-pointer">Olvidé mi contraseña</button>
                    ) : (
                      <button type="button" onClick={() => switchMode('login')} className="min-h-11 underline cursor-pointer">Volver a iniciar sesión</button>
                    )}
                    <button type="button" onClick={resendConfirmation} disabled={loading} className="min-h-11 underline cursor-pointer">
                      Reenviar confirmación
                    </button>
                  </div>
                  )}
                </>
              )}

              <button type="button" onClick={onClose}
                className="w-full min-h-11 text-center text-xs font-bold text-ink/75 hover:text-ink underline cursor-pointer">
                Seguir sin cuenta (solo en este dispositivo)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
