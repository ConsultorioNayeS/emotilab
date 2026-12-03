import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  PhoneCall,
  ShieldAlert,
  HeartHandshake,
  UserCheck,
  Calendar,
  Check,
  MessageCircle,
} from 'lucide-react'
import { supabase } from '../../utils/supabaseClient'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import DoodleButton from '../ui/DoodleButton'

const PSYCHOLOGIST_WHATSAPP = '524341195460'
const PSYCHOLOGIST_PHONE_DISPLAY = '434 119 5460'

const CONSULTATION_MSG =
  'Hola Psic. Nayely \u{1F44B}, vengo de la app EmotiLab y me gustaría pedir informes para agendar una sesión de acompañamiento psicológico (en línea o presencial). \u{1F33F}'

function formatWhatsAppPhone(rawPhone) {
  const digits = (rawPhone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.length === 10) return `52${digits}`
  return digits
}

const WHATSAPP_PRESETS = [
  {
    id: 'listen',
    label: '\u{1FAC2} Necesito desahogarme',
    hint: 'Pide que te escuchen sin presión',
    bg: 'bg-mint/45 hover:bg-mint/70',
    buildText: (name) =>
      `Hola ${name} \u{1FAC2}, ahorita me siento muy ansioso/a y abrumado/a en la uni. No tienes que resolver nada, ¿me puedes escuchar o llamar un ratito cuando puedas? \u{1F499}`,
  },
  {
    id: 'distract',
    label: '\u{1F4AC} Solo quiero distraerme',
    hint: 'Platicar de otra cosa para bajar tensión',
    bg: 'bg-sun/45 hover:bg-sun/70',
    buildText: (name) =>
      `Hola ${name} \u{1F4AD}, traigo mucha tensión ahorita y me cuesta calmarme solo/a. ¿Podemos platicar de cualquier otra cosa un momento para distraerme? \u{1F33F}`,
  },
  {
    id: 'urgent',
    label: '\u{1F198} Necesito apoyo pronto',
    hint: 'Aviso directo de que necesitas ayuda',
    bg: 'bg-coral/45 hover:bg-coral/70',
    buildText: (name) =>
      `Hola ${name} \u{1F198}, estoy teniendo un momento difícil de ansiedad y necesito apoyo. ¿Me marcas o me escribes en cuanto veas este mensaje, por favor? \u{1F64F}\u{1F49B}`,
  },
]

export default function SupportModal({ isOpen, onClose, user }) {
  const { playClick, playPop, playSuccess } = useSensoryFeedback()

  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    async function loadContact() {
      if (user && supabase) {
        const { data } = await supabase
          .from('user_preferences')
          .select('trusted_contact_name, trusted_contact_phone')
          .eq('user_id', user.id)
          .maybeSingle()

        if (data) {
          setContactName(data.trusted_contact_name || '')
          setContactPhone(data.trusted_contact_phone || '')
          return
        }
      }

      try {
        const saved = localStorage.getItem('emotilab_trusted_contact')
        if (saved) {
          const parsed = JSON.parse(saved)
          setContactName(parsed.name || '')
          setContactPhone(parsed.phone || '')
        }
      } catch {
        // Silencio seguro
      }
    }

    loadContact()
  }, [isOpen, user])

  const handleSaveContact = async (e) => {
    e.preventDefault()
    const cleanName = contactName.trim()
    const cleanPhone = contactPhone.trim()

    try {
      localStorage.setItem(
        'emotilab_trusted_contact',
        JSON.stringify({ name: cleanName, phone: cleanPhone })
      )

      if (user && supabase) {
        await supabase.from('user_preferences').upsert({
          user_id: user.id,
          trusted_contact_name: cleanName,
          trusted_contact_phone: cleanPhone,
          updated_at: new Date().toISOString(),
        })
      }

      playSuccess()
      setSavedNotice(true)
      setTimeout(() => setSavedNotice(false), 2200)
    } catch {
      // Silencio seguro
    }
  }

  const waPhone = formatWhatsAppPhone(contactPhone)
  const hasValidPhone = waPhone.length >= 10

  const psychWaUrl = `https://api.whatsapp.com/send?phone=${PSYCHOLOGIST_WHATSAPP}&text=${encodeURIComponent(
    CONSULTATION_MSG
  )}`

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
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-mint border-2 border-ink flex items-center justify-center">
                  <HeartHandshake className="w-4 h-4 text-ink" />
                </div>
                <h2 className="font-doodle text-2xl font-bold leading-none">
                  Red de Apoyo y Terapia
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick('tap')
                  onClose()
                }}
                aria-label="Cerrar red de apoyo"
                className="p-1.5 rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Tarjeta Profesional: Consulta Psic. Nayely */}
              <div className="p-4 rounded-2xl bg-sun/30 border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-ink">
                      Acompañamiento Psicológico
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint border border-ink">
                      En línea • Presencial
                    </span>
                  </div>

                  <h3 className="font-doodle text-2xl font-bold leading-tight">
                    Psic. Nayely M. Stamatio Contreras
                  </h3>
                  <p className="text-xs text-ink/80 leading-relaxed mt-1">
                    ¿Sientes que la ansiedad o el agobio ya llevan varias semanas? Da el siguiente paso en terapia individual.
                  </p>
                  <p className="text-xs font-extrabold text-ink mt-1.5">
                    WhatsApp de citas: {PSYCHOLOGIST_PHONE_DISPLAY}
                  </p>
                </div>

                <a
                  href={psychWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playPop('tap')}
                  className="
                    w-full inline-flex items-center justify-center gap-2 px-4 py-3
                    rounded-xl bg-sun border-2 border-ink font-bold text-xs sm:text-sm
                    shadow-[3px_3px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none
                    hover:brightness-95 transition-all
                  "
                >
                  <Calendar className="w-4 h-4" />
                  <span>Agendar sesión por WhatsApp</span>
                </a>
              </div>

              {/* Aviso ético */}
              <div className="p-3.5 rounded-2xl bg-paper-alt border-2 border-ink flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                <p className="text-xs font-semibold leading-relaxed text-ink/85">
                  EmotiLab es una herramienta psicoeducativa de autorregulación; <strong>no sustituye psicoterapia ni atención de urgencia médica</strong>.
                </p>
              </div>

              {/* Mi persona de confianza + Botones rápidos de WhatsApp */}
              <form
                onSubmit={handleSaveContact}
                className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-ink" />
                    <h3 className="font-doodle text-xl font-bold">
                      Mi contacto de confianza
                    </h3>
                  </div>
                  {user && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mint border border-ink">
                      En la nube
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nombre (ej. Mamá, Vale...)"
                    className="p-2.5 rounded-xl border-2 border-ink bg-paper text-xs font-semibold focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="WhatsApp (10 dígitos)"
                    className="p-2.5 rounded-xl border-2 border-ink bg-paper text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DoodleButton type="submit" variant="mint" size="sm" soundType="none">
                    {savedNotice ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>{savedNotice ? '¡Guardado!' : 'Guardar contacto'}</span>
                  </DoodleButton>

                  {hasValidPhone && (
                    <a
                      href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                      onClick={() => playClick('tap')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Llamar a {contactName.trim() || 'mi contacto'}</span>
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t-2 border-dashed border-ink/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-ink">
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar mensaje listo por WhatsApp (sin escribir nada):</span>
                  </div>

                  {!hasValidPhone ? (
                    <p className="text-[11px] font-semibold text-ink/60 bg-paper p-2.5 rounded-xl border border-dashed border-ink/40">
                      Escribe arriba el número de tu persona de confianza (10 dígitos) para activar los 3 mensajes automáticos.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {WHATSAPP_PRESETS.map((preset) => {
                        const text = preset.buildText(
                          contactName.trim() ? contactName.trim() : 'oye'
                        )
                        const waUrl = `https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(text)}`
                        return (
                          <a
                            key={preset.id}
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => playPop('tap')}
                            className={`
                              p-2.5 rounded-xl border-2 border-ink shadow-[2px_2px_0px_#1A1A1A]
                              active:translate-x-[2px] active:translate-y-[2px] active:shadow-none
                              transition-all flex items-center justify-between gap-2 ${preset.bg}
                            `}
                          >
                            <div>
                              <span className="text-xs font-extrabold block leading-tight">
                                {preset.label}
                              </span>
                              <span className="text-[10px] font-semibold text-ink/70">
                                {preset.hint}
                              </span>
                            </div>
                            <span className="text-[11px] font-extrabold px-2 py-1 rounded-lg bg-white border border-ink shrink-0">
                              Enviar →
                            </span>
                          </a>
                        )
                      })}
                    </div>
                  )}
                </div>
              </form>

              {/* Línea gratuita 24/7 por seguridad ética */}
              <div className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-ink/60 block">
                    Urgencia / Atención gratuita 24/7 (México)
                  </span>
                  <h3 className="font-doodle text-2xl font-bold leading-tight">
                    Línea de la Vida
                  </h3>
                  <p className="text-xs text-ink/75">
                    Orientación confidencial: <strong>800 911 2000</strong>
                  </p>
                </div>

                <a
                  href="tel:8009112000"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-mint border-2 border-ink font-bold text-xs shadow-[2px_2px_0px_#1A1A1A] hover:brightness-95 shrink-0"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Llamar</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
