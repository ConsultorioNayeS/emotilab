import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, HeartHandshake, HeartPulse } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import EmotiLabLogo from '../ui/EmotiLabLogo'

export default function SplashScreen({ onFinish, onOpenSupport, onOpenSos }) {
  const { playPop } = useSensoryFeedback()

  const seenBefore = (() => {
    try { return localStorage.getItem('emotilab_seen_splash') === 'true' } catch { return false }
  })()
  const duration = seenBefore ? 3000 : 4500

  useEffect(() => {
    try { localStorage.setItem('emotilab_seen_splash', 'true') } catch { /* noop */ }
    const timer = setTimeout(onFinish, duration)
    return () => clearTimeout(timer)
  }, [onFinish, duration])

  const handleEnterNow = () => {
    playPop('tap')
    onFinish()
  }

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-dot-paper flex items-center justify-center p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-md bg-white border-[3px] border-ink rounded-3xl shadow-[6px_6px_0px_#1A1A1A] p-8 text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0.75 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
          className="flex justify-center"
        >
          <EmotiLabLogo size="lg" />
        </motion.div>

        <div>
          <h1 className="font-doodle text-6xl font-bold text-ink leading-none tracking-wide">
            EmotiLab
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-ink/70 mt-2">
            Innovación Socioemocional Universitaria
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-4 rounded-2xl bg-paper-alt border-2 border-ink shadow-[3px_3px_0px_#1A1A1A]"
        >
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink/60 block">
            Creado por
          </span>
          <p className="font-doodle text-2xl sm:text-[26px] font-bold text-ink mt-0.5 leading-tight">
            Psic. Nayely M. Stamatio Contreras
          </p>
        </motion.div>

        <div className="space-y-3 pt-1">
          <div className="w-full h-2.5 rounded-full border-2 border-ink bg-paper overflow-hidden">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: duration / 1000, ease: 'easeInOut' }}
              className="h-full bg-mint"
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button type="button" onClick={handleEnterNow}
              className="min-h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-mint border-2 border-ink font-extrabold cursor-pointer shadow-[3px_3px_0px_#1A1A1A]">
              <span>Entrar ahora</span><ArrowRight className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onOpenSos}
                className="min-h-11 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-coral border-2 border-ink font-extrabold text-sm cursor-pointer">
                <HeartPulse className="w-4 h-4" /> SOS calma
              </button>
              <button type="button" onClick={onOpenSupport}
                className="min-h-11 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white border-2 border-ink font-extrabold text-sm cursor-pointer">
                <HeartHandshake className="w-4 h-4" /> Ayuda urgente
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
