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
              <p><strong>Sin cuenta:</strong> tu bitácora, termómetro, escenarios y contacto de confianza se guardan solo en este dispositivo, separados del espacio de cualquier cuenta.</p>
              <p><strong>Con cuenta opcional por correo:</strong> se sincronizan tu bitácora y tu termómetro para verlos en otros dispositivos. No se usa inicio de sesión con Google.</p>
              <p><strong>Contacto de confianza:</strong> solo se sube a tu cuenta si marcas expresamente la casilla en Red de Apoyo. Al abrir WhatsApp, Meta recibirá el número y el mensaje que confirmes enviar.</p>
              <p><strong>Respaldo:</strong> el archivo JSON contiene historial emocional en texto legible. Guárdalo en un lugar privado y no lo compartas sin revisar su contenido. No incluye tu contacto de confianza ni tu contraseña.</p>
              <p><strong>Borrar:</strong> en Bitácora puedes borrar los datos de este dispositivo. Si tienes cuenta, también puedes borrar los datos sincronizados o eliminar la cuenta.</p>
              <p><strong>Sin publicidad ni rastreadores:</strong> EmotiLab no incluye analítica ni publicidad. Las fuentes tipográficas se sirven desde la propia app.</p>
              <p>EmotiLab es una herramienta psicoeducativa y no sustituye acompañamiento profesional ni atención de urgencia.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
