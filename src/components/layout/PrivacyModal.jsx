import { useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShieldCheck } from 'lucide-react'
import { useAccessibleModal } from '../../hooks/useAccessibleModal'

export default function PrivacyModal({ isOpen, onClose }) {
  const close = useCallback(() => onClose(), [onClose])
  const dialogRef = useAccessibleModal(isOpen, close)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]">
          <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="privacy-title" tabIndex={-1}
            initial={{ scale: 0.92, y: 18, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            className="w-full max-w-lg bg-paper border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b-2 border-ink">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <h2 id="privacy-title" className="font-doodle text-2xl font-bold">Privacidad en EmotiLab</h2>
              </div>
              <button type="button" data-autofocus onClick={onClose} aria-label="Cerrar privacidad"
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-xl border-2 border-ink bg-paper hover:bg-paper-alt cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-sm leading-relaxed text-ink/90">
              <p><strong>Sin cuenta:</strong> tu bitácora, tu termómetro, tus escenarios y tu contacto de confianza se guardan solo en tu celular. Nadie más los ve.</p>
              <p><strong>Mi espacio</strong> (check-ins, diario, sueño, plan de calma, programa, metas y recordatorios) queda siempre solo en tu celular, aunque tengas cuenta. No sale de aquí. En «Mi espacio → Privacidad y mis datos» puedes ver qué hay guardado, borrar por partes y poner un NIP si quieres; el SOS y la Ayuda urgente nunca se bloquean con NIP.</p>
              <p><strong>Con cuenta por correo (opcional):</strong> tu bitácora y tu termómetro se guardan también en tu cuenta, para que puedas verlos en otro celular o computadora. Nunca te pedimos entrar con Google.</p>
              <p><strong>Contacto de confianza:</strong> solo se guarda también en tu cuenta si tú marcas la casilla en Red de Apoyo. Al abrir WhatsApp, WhatsApp recibirá el número y el mensaje que tú confirmes enviar.</p>
              <p><strong>Tu copia de respaldo:</strong> es un archivo que se puede leer como texto. Cualquiera que lo abra puede leer tu historial, así que guárdalo en un lugar privado. No incluye tu contacto de confianza ni tu contraseña.</p>
              <p><strong>Borrar:</strong> en Bitácora puedes borrar lo guardado en tu celular. Si tienes cuenta, también puedes borrar lo guardado en tu cuenta o eliminar tu cuenta por completo.</p>
              <p><strong>Sin publicidad:</strong> EmotiLab no tiene anuncios ni sigue lo que haces. Todo lo que ves vive dentro de la app.</p>
              <p>EmotiLab es una herramienta para aprender a cuidarte; no sustituye el acompañamiento de una profesional ni la atención de urgencia.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
