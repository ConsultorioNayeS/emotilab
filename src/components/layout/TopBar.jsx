import { Zap, LogIn, LogOut, User, Cloud } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import SensoryToggle from '../ui/SensoryToggle'
import EmotiLabLogo from '../ui/EmotiLabLogo'

export default function TopBar({
  demoMode,
  onToggleDemo,
  user,
  onOpenAuth,
  onSignOut,
}) {
  const { playPop, playClick } = useSensoryFeedback()

  const displayName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Mi cuenta'

  const firstName = displayName.split(' ')[0]

  return (
    <header className="sticky top-0 z-30 w-full bg-paper/90 backdrop-blur-sm border-b-2 border-ink">
      <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
        {/* Marca EmotiLab */}
        <div className="flex items-center gap-2.5">
          <EmotiLabLogo size="md" />
          <div>
            <span className="font-doodle text-2xl font-bold leading-none block">
              EmotiLab
            </span>
            <span className="text-[11px] font-semibold text-ink/65 hidden sm:block leading-none mt-0.5">
              Calma y foco universitario
            </span>
          </div>
        </div>

        {/* Controles: Cuenta + Modo Demo + Audio */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-white border-2 border-ink shadow-[2px_2px_0px_#1A1A1A] text-xs font-bold">
              <User className="w-3.5 h-3.5 text-ink" />
              <span className="max-w-[95px] truncate">{firstName}</span>
              <button
                type="button"
                onClick={() => {
                  playClick('tap')
                  onSignOut()
                }}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="p-1 rounded-lg hover:bg-paper-alt cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : onOpenAuth ? (
            <motion.button
              type="button"
              onClick={() => {
                playPop('tap')
                onOpenAuth()
              }}
              whileTap={{ x: 2, y: 2 }}
              title="Opcional: sincronizar con correo entre dispositivos"
              className="
                inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-ink
                bg-white hover:bg-paper-alt text-xs font-bold cursor-pointer select-none
                shadow-[2px_2px_0px_#1A1A1A] active:shadow-none
              "
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sincronizar</span>
            </motion.button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-dashed border-ink bg-white text-xs font-bold">
              <Cloud className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Solo en este dispositivo</span>
              <span className="sm:hidden">Local</span>
            </span>
          )}

          <motion.button
            type="button"
            onClick={() => {
              playPop('tap')
              onToggleDemo()
            }}
            whileTap={{ x: 2, y: 2 }}
            title="Acelera los ejercicios a 5-8 segundos para exponer en clase"
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-ink
              text-xs font-bold cursor-pointer select-none transition-colors
              shadow-[2px_2px_0px_#1A1A1A] active:shadow-none
              ${demoMode ? 'bg-sun text-ink' : 'bg-white text-ink/80 hover:bg-paper-alt'}
            `}
          >
            <Zap className={`w-3.5 h-3.5 ${demoMode ? 'fill-ink' : ''}`} />
            <span className="hidden sm:inline">
              {demoMode ? 'Demo ON (5s)' : 'Modo Demo'}
            </span>
            <span className="sm:hidden">{demoMode ? '5s' : 'Demo'}</span>
          </motion.button>

          <SensoryToggle />
        </div>
      </div>
    </header>
  )
}
