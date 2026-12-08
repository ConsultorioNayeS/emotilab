import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, PhoneCall, ShieldAlert, HeartHandshake, UserCheck,
  Calendar, Check, MessageCircle, Trash2,
} from 'lucide-react'
import { getSupabase, isSupabaseConfigured } from '../../utils/supabaseClient'
import { deleteCloudContact, getCloudContact, saveCloudContact } from '../../utils/sync'
import { loadScoped, removeScoped, saveScoped } from '../../utils/storage'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from '../ui/DoodleButton'

const PSYCHOLOGIST_WHATSAPP = '524341195460'
const PSYCHOLOGIST_PHONE_DISPLAY = '434 119 5460'
const CONSULTATION_MSG =
  'Hola Psic. Nayely \u{1F44B}\u{1F60A}\u{2728}, vengo de la app EmotiLab \u{1F9EA}\u{1F49A} y me gustaría pedir informes para agendar una sesión de acompañamiento psicológico (en línea \u{1F4BB} o presencial \u{1F3E1}). \u{1F33F}\u{1F338}\u{1F64F}'

function formatWhatsAppPhone(rawPhone) {
  const digits = (rawPhone || '').replace(/\D/g, '')
  if (digits.length === 10) return `52${digits}`
  if (digits.length === 12 && digits.startsWith('52')) return digits
  return ''
}

const WHATSAPP_PRESETS = [
  {
    id: 'listen', label: '\u{1FAC2}\u{1F4AC} Necesito desahogarme', hint: 'Pide que te escuchen sin presión \u{1F49A}',
    bg: 'bg-mint/45 hover:bg-mint/70',
    buildText: (name) => `Hola ${name} \u{1F44B}\u{1F49A}, ahorita me siento con mucha ansiedad \u{1F630}\u{1F4AD} y saturación en la uni \u{1F393}\u{1F4DA}\u{1F635}. No tienes que resolver nada \u{1F64F}\u{2728}, ¿me puedes escuchar \u{1FAC2}\u{1F442} o llamar un ratito \u{1F4DE}\u{1F495} cuando puedas? \u{1F338}`,
  },
  {
    id: 'distract', label: '\u{1F308}\u{2728} Solo quiero distraerme', hint: 'Platicar de otra cosa un momento \u{1F31E}',
    bg: 'bg-sun/45 hover:bg-sun/70',
    buildText: (name) => `Hola ${name} \u{1F44B}\u{1F31E}, traigo mucha tensión ahorita \u{1F62E}\u{200D}\u{1F4A8}\u{1F635} y me cuesta calmarme \u{1F343}. ¿Podemos platicar de cualquier otra cosa \u{1F4AC}\u{1F308}\u{1F389} un momento para distraerme? \u{1F60A}\u{1F49B}`,
  },
  {
    id: 'urgent', label: '\u{1F6A8}\u{2764}\u{FE0F} Necesito apoyo pronto', hint: 'Aviso directo de que necesitas ayuda \u{1F64F}',
    bg: 'bg-coral/45 hover:bg-coral/70',
    buildText: (name) => `Hola ${name} \u{1F64F}\u{2764}\u{FE0F}, estoy teniendo un momento difícil \u{1F622}\u{1F4A7} y necesito apoyo \u{1FAC2}\u{1F49E}. ¿Me marcas \u{1F4DE} o me escribes \u{1F4AC} en cuanto veas este mensaje, por favor? \u{1F64F}\u{2728}`,
  },
]

export default function SupportModal({ isOpen, onClose, user, storageScope = 'guest' }) {
  const { playClick, playPop, playSuccess } = useSensoryFeedback()
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [saveInCloud, setSaveInCloud] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)

  useEffect(() => {
    if (!isOpen) return undefined
    let cancelled = false
    async function loadContact() {
      setError('')
      const local = loadScoped(storageScope, 'trusted_contact', null, (value) =>
        value && typeof value === 'object' ? value : null)
      if (local) {
        setContactName(local.name || '')
        setContactPhone(local.phone || '')
        setSaveInCloud(local.saveInCloud === true)
        return
      }
      setContactName('')
      setContactPhone('')
      setSaveInCloud(false)
      if (user && isSupabaseConfigured) {
        try {
          const supabase = await getSupabase()
          const cloud = await getCloudContact(supabase, user.id)
          if (!cancelled && cloud && (cloud.name || cloud.phone)) {
            setContactName(cloud.name)
            setContactPhone(cloud.phone)
            setSaveInCloud(true)
          }
        } catch {
          if (!cancelled) setError(err.message)
        }
      }
    }
    loadContact()
    return () => { cancelled = true }
  }, [isOpen, user, storageScope])

  const handleSaveContact = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const contact = { name: contactName.trim().slice(0, 80), phone: contactPhone.trim(), saveInCloud }
    if (contact.phone && !formatWhatsAppPhone(contact.phone)) {
      setError('Escribe un WhatsApp mexicano de 10 dígitos, o con lada 52.')
      return
    }
    if (!saveScoped(storageScope, 'trusted_contact', contact)) {
      setError('No se pudo guardar aquí. Puede que ya no haya espacio o que estés en una ventana privada.')
      return
    }
    try {
      if (user && isSupabaseConfigured) {
        const supabase = await getSupabase()
        if (saveInCloud) await saveCloudContact(supabase, user.id, contact)
        else await deleteCloudContact(supabase, user.id)
      }
      playSuccess()
      setNotice(saveInCloud && user ? 'Contacto guardado en tu celular y también en tu cuenta.' : 'Contacto guardado solo en tu celular.')
    } catch {
      setError('Se guardó en tu celular, pero no en tu cuenta. Revisa tu conexión e inténtalo otra vez.')
    }
  }

  const handleDeleteContact = async () => {
    setError('')
    removeScoped(storageScope, 'trusted_contact')
    setContactName('')
    setContactPhone('')
    setSaveInCloud(false)
    try {
      if (user && isSupabaseConfigured) {
        const supabase = await getSupabase()
        await deleteCloudContact(supabase, user.id)
      }
      setNotice('Contacto borrado de tu celular y de tu cuenta.')
    } catch {
      setError('Se borró de tu celular, pero no de tu cuenta. Revisa tu conexión e inténtalo otra vez.')
    }
  }

  const waPhone = formatWhatsAppPhone(contactPhone)
  const hasValidPhone = Boolean(waPhone)
  const psychWaUrl = `https://api.whatsapp.com/send?phone=${PSYCHOLOGIST_WHATSAPP}&text=${encodeURIComponent(CONSULTATION_MSG)}`

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]">
          <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="support-title" tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-mint border-2 border-ink flex items-center justify-center">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <h2 id="support-title" className="font-doodle text-2xl font-bold leading-none">Red de Apoyo</h2>
              </div>
              <button type="button" data-autofocus onClick={() => { playClick('tap'); onClose() }}
                aria-label="Cerrar red de apoyo"
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* 1. Urgencia primero */}
              <section aria-labelledby="urgent-title" className="p-4 rounded-2xl bg-coral/25 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] space-y-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-ink/75 block">Ayuda urgente gratuita 24/7 en México</span>
                  <h3 id="urgent-title" className="font-doodle text-3xl font-bold leading-tight">Línea de la Vida</h3>
                  <p className="text-sm text-ink/85 leading-relaxed">
                    Si no te sientes a salvo, piensas en hacerte daño o necesitas apoyo inmediato,
                    llama ahora. Orientación confidencial: <strong>800 911 2000</strong>.
                    Si hay peligro inmediato, llama también al <strong>911</strong>.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a href="tel:8009112000" className="min-h-11 inline-flex items-center justify-center gap-2 px-3 rounded-xl bg-mint border-2 border-ink font-bold text-sm shadow-[2px_2px_0px_#1A1A1A]">
                    <PhoneCall className="w-4 h-4" /> Llamar 800 911 2000
                  </a>
                  <a href="tel:911" className="min-h-11 inline-flex items-center justify-center gap-2 px-3 rounded-xl bg-white border-2 border-ink font-bold text-sm shadow-[2px_2px_0px_#1A1A1A]">
                    <PhoneCall className="w-4 h-4" /> Emergencias 911
                  </a>
                </div>
              </section>

              <div className="p-3.5 rounded-2xl bg-paper-alt border-2 border-ink flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold leading-relaxed text-ink/85">
                  EmotiLab es una herramienta psicoeducativa; <strong>no sustituye psicoterapia ni atención de urgencia</strong>.
                  Un mensaje de WhatsApp puede tardar en verse: no lo uses como único recurso en una emergencia.
                </p>
              </div>

              {/* 2. Persona de confianza */}
              <form onSubmit={handleSaveContact} className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] space-y-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  <h3 className="font-doodle text-xl font-bold">Mi contacto de confianza</h3>
                </div>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Se guarda solo en tu celular, en tu propio espacio. Solo se guarda también en tu cuenta
                  si marcas la casilla. Al abrir WhatsApp, Meta recibirá el número y el mensaje listo para enviar.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="trusted-name" className="text-xs font-extrabold block mb-1">Nombre</label>
                    <input id="trusted-name" type="text" autoComplete="name" value={contactName}
                      onChange={(e) => setContactName(e.target.value)} placeholder="Ej. Mamá, Vale…"
                      className="w-full min-h-11 p-2.5 rounded-xl border-2 border-ink bg-paper text-sm font-semibold" />
                  </div>
                  <div>
                    <label htmlFor="trusted-phone" className="text-xs font-extrabold block mb-1">WhatsApp (10 dígitos)</label>
                    <input id="trusted-phone" type="tel" inputMode="tel" autoComplete="tel" value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)} placeholder="434 000 0000"
                      aria-describedby="trusted-phone-hint"
                      className="w-full min-h-11 p-2.5 rounded-xl border-2 border-ink bg-paper text-sm font-semibold" />
                    <span id="trusted-phone-hint" className="text-[11px] font-semibold text-ink/70">México, con o sin lada 52.</span>
                  </div>
                </div>

                {user && isSupabaseConfigured && (
                  <label className="flex items-start gap-2 text-xs font-bold cursor-pointer">
                    <input type="checkbox" checked={saveInCloud} onChange={(e) => setSaveInCloud(e.target.checked)} className="mt-0.5 w-4 h-4" />
                    <span>Guardarlo también en mi cuenta, para verlo en otro celular o computadora</span>
                  </label>
                )}

                {error && <p role="alert" className="p-3 rounded-xl bg-coral/30 border-2 border-ink text-xs font-bold">{error}</p>}
                {notice && <p role="status" className="p-3 rounded-xl bg-mint/40 border-2 border-ink text-xs font-bold">{notice}</p>}

                <div className="flex flex-wrap items-center gap-2">
                  <DoodleButton type="submit" variant="mint" size="sm" soundType="none">
                    <Check className="w-4 h-4" /><span>Guardar contacto</span>
                  </DoodleButton>
                  {(contactName || contactPhone) && (
                    <DoodleButton variant="paper" size="sm" soundType="none" onClick={handleDeleteContact}>
                      <Trash2 className="w-4 h-4" /><span>Borrar</span>
                    </DoodleButton>
                  )}
                  {hasValidPhone && (
                    <a href={`tel:+${waPhone}`} onClick={() => playClick('tap')}
                      className="min-h-11 inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 px-2">
                      <PhoneCall className="w-4 h-4" /> Llamar a {contactName.trim() || 'mi contacto'}
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t-2 border-dashed border-ink/25 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold">
                    <MessageCircle className="w-4 h-4" />
                    <span>Abrir WhatsApp con un mensaje listo:</span>
                  </div>
                  {!hasValidPhone ? (
                    <p className="text-[11px] font-semibold text-ink/75 bg-paper p-2.5 rounded-xl border border-dashed border-ink/50">
                      Escribe un número válido para activar los mensajes. Tú confirmas el envío dentro de WhatsApp.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {WHATSAPP_PRESETS.map((preset) => {
                        const text = preset.buildText(contactName.trim() || 'oye')
                        const waUrl = `https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(text)}`
                        return (
                          <a key={preset.id} href={waUrl} target="_blank" rel="noopener noreferrer"
                            onClick={() => playPop('tap')}
                            className={`min-h-11 p-2.5 rounded-xl border-2 border-ink shadow-[2px_2px_0px_#1A1A1A] flex items-center justify-between gap-2 ${preset.bg}`}>
                            <span>
                              <span className="text-xs font-extrabold block">{preset.label}</span>
                              <span className="text-[11px] font-semibold text-ink/75">{preset.hint}</span>
                            </span>
                            <span className="text-[11px] font-extrabold px-2 py-1 rounded-lg bg-white border border-ink shrink-0">Abrir WhatsApp →</span>
                          </a>
                        )
                      })}
                    </div>
                  )}
                </div>
              </form>

              {/* 3. Terapia, separada de la urgencia */}
              <section className="p-4 rounded-2xl bg-sun/30 border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-ink">
                      Acompañamiento Psicológico
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint border border-ink">
                      En línea • Presencial
                    </span>
                  </div>
                  <h3 className="font-doodle text-2xl font-bold leading-tight">Psic. Nayely M. Stamatio Contreras</h3>
                  <p className="text-xs text-ink/80 leading-relaxed mt-1">
                    ¿Sientes que la ansiedad o el agobio ya llevan varias semanas? Da el siguiente paso en terapia individual.
                  </p>
                  <p className="text-xs font-extrabold mt-1.5">WhatsApp de citas: {PSYCHOLOGIST_PHONE_DISPLAY}</p>
                </div>
                <a href={psychWaUrl} target="_blank" rel="noopener noreferrer" onClick={() => playPop('tap')}
                  className="min-h-11 w-full inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-sun border-2 border-ink font-bold text-xs sm:text-sm shadow-[3px_3px_0px_#1A1A1A]">
                  <Calendar className="w-4 h-4" /> Agendar sesión por WhatsApp
                </a>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
