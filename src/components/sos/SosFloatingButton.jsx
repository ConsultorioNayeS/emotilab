import { motion, AnimatePresence } from 'framer-motion'
import { HeartPulse } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'

export default function SosFloatingButton({ onClick, isHidden = false }) {
  const { playClick } = useSensoryFeedback()

  const handlePress = () => {
    playClick('alert')
    onClick()
  }

  return (
    <AnimatePresence>
      {!isHidden && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="fixed bottom-5 right-5 z-40"
        >
          {/* Pulso visual suave alrededor del botón */}
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-2xl bg-coral pointer-events-none"
          />

          <motion.button
            type="button"
            onClick={handlePress}
            whileHover={{ y: -2, rotate: -1 }}
            whileTap={{ x: 3, y: 3 }}
            aria-label="Abrir auxilio rápido SOS"
            className="
              relative flex items-center gap-2.5 px-5 py-3.5
              bg-coral text-ink font-bold text-sm sm:text-base
              border-2 border-ink rounded-2xl
              shadow-[4px_4px_0px_#1A1A1A] active:shadow-[1px_1px_0px_#1A1A1A]
              cursor-pointer select-none
            "
          >
            <HeartPulse className="w-5 h-5 stroke-[2.4]" />
            <span className="font-doodle text-xl tracking-wide leading-none">
              SOS Calma
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
