import { useState } from 'react'
import { Settings2, Volume2, VolumeX, Vibrate, Sparkles } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import DoodleButton from './DoodleButton'

const OPTIONS = [
  { key: 'sound', label: 'Sonido', icon: Volume2 },
  { key: 'vibration', label: 'Vibración', icon: Vibrate },
  { key: 'motion', label: 'Movimiento', icon: Sparkles },
]

export default function SensoryToggle() {
  const { preferences, setPreference, isMuted } = useSensoryFeedback()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <DoodleButton
        onClick={() => setOpen((prev) => !prev)}
        variant={isMuted ? 'paper' : 'mint'}
        size="sm"
        soundType="none"
        ariaLabel="Ajustes de sonido, vibración y movimiento"
        ariaPressed={open}
      >
        {isMuted ? <VolumeX className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
        <span>Sentidos</span>
      </DoodleButton>

      {open && (
        <div
          role="group"
          aria-label="Preferencias sensoriales"
          className="absolute right-0 top-full mt-2 z-40 w-56 p-3 rounded-2xl bg-white border-2 border-ink shadow-[4px_4px_0px_#1A1A1A] space-y-2"
        >
          {OPTIONS.map(({ key, label, icon: Icon }) => {
            const active = preferences[key]
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setPreference(key, !active)}
                className={`w-full min-h-11 px-3 rounded-xl border-2 border-ink font-bold text-sm flex items-center justify-between cursor-pointer ${
                  active ? 'bg-mint' : 'bg-paper hover:bg-paper-alt'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="w-4 h-4" /> {label}
                </span>
                <span>{active ? 'Sí' : 'No'}</span>
              </button>
            )
          })}
          <p className="text-[11px] font-semibold text-ink/70 leading-snug">
            Puedes apagar cada uno por separado. Si tu celular ya pide menos
            movimiento, EmotiLab también lo respeta.
          </p>
        </div>
      )}
    </div>
  )
}
