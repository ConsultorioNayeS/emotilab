import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Lock, User, LogIn, UserPlus, AlertCircle, Cloud } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../../utils/supabaseClient'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import DoodleButton from '../ui/DoodleButton'

export default function AuthModal({ isOpen, onClose }) {
  const { playClick, playPop, playSuccess } = useSensoryFeedback()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!supabase) return

    setErrorMsg('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              display_name: fullName.trim() || 'Estudiante',
            },
          },
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
      }

      playSuccess()
      onClose()
    } catch (err) {
      setErrorMsg(
        err.message === 'Invalid login credentials'
          ? 'Correo o contraseña incorrectos.'
          : err.message || 'No pudimos completar el acceso. Revisa tus datos.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-md bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-mint border-2 border-ink flex items-center justify-center">
                  <Cloud className="w-4 h-4 text-ink" />
                </div>
                <h2 className="font-doodle text-2xl font-bold leading-none">
                  {mode === 'login' ? 'Entrar a mi cuenta' : 'Crear cuenta personal'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick('tap')
                  onClose()
                }}
                aria-label="Cerrar acceso"
                className="p-1.5 rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-semibold text-ink/70">
                Opcional: solo si quieres sincronizar tu bitácora entre dispositivos.
                Sin cuenta, todo se guarda en este dispositivo.
              </p>
              {!isSupabaseConfigured ? (
                <div className="p-4 rounded-xl bg-sun/35 border-2 border-ink text-xs font-semibold space-y-2">
                  <p>
                    <strong>Falta conectar tus llaves de Supabase:</strong> revisa que hayas creado tu archivo <code>.env.local</code> y reiniciado <code>npm run dev</code>.
                  </p>
                  <p className="text-ink/75">
                    Mientras tanto, puedes usar EmotiLab en modo invitado sin problema.
                  </p>
                </div>
              ) : (
                <>
                  {/* Selector Entrar / Registrarme */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playPop('tap')
                        setMode('login')
                        setErrorMsg('')
                      }}
                      className={`py-2 rounded-xl border-2 border-ink text-xs font-bold cursor-pointer ${
                        mode === 'login' ? 'bg-mint' : 'bg-white hover:bg-paper-alt'
                      }`}
                    >
                      Ya tengo cuenta
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop('tap')
                        setMode('signup')
                        setErrorMsg('')
                      }}
                      className={`py-2 rounded-xl border-2 border-ink text-xs font-bold cursor-pointer ${
                        mode === 'signup' ? 'bg-mint' : 'bg-white hover:bg-paper-alt'
                      }`}
                    >
                      Registrarme
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    {mode === 'signup' && (
                      <div>
                        <label className="text-xs font-bold block mb-1">Tu nombre o apodo</label>
                        <div className="relative">
                          <User className="w-4 h-4 text-ink/50 absolute left-3 top-3" />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Ej. Sofía M."
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-ink bg-white text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-bold block mb-1">Correo electrónico</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-ink/50 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tu@correo.com"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-ink bg-white text-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Contraseña (mínimo 6 caracteres)
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-ink/50 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-ink bg-white text-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-2.5 rounded-xl bg-coral/35 border-2 border-ink text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <DoodleButton
                      type="submit"
                      variant="mint"
                      size="lg"
                      disabled={loading}
                      className="w-full"
                    >
                      {mode === 'login' ? (
                        <LogIn className="w-4 h-4" />
                      ) : (
                        <UserPlus className="w-4 h-4" />
                      )}
                      <span>
                        {loading
                          ? 'Conectando...'
                          : mode === 'login'
                            ? 'Entrar y sincronizar'
                            : 'Crear mi cuenta'}
                      </span>
                    </DoodleButton>
                  </form>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full text-center text-xs font-bold text-ink/65 hover:text-ink underline cursor-pointer pt-1"
              >
                Seguir usando como invitado (solo en este dispositivo)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
