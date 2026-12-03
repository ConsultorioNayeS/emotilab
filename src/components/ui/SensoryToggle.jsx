import { Volume2, VolumeX } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import DoodleButton from './DoodleButton'

export default function SensoryToggle() {
  const { isMuted, toggleMute } = useSensoryFeedback()

  return (
    <DoodleButton
      onClick={toggleMute}
      variant={isMuted ? 'paper' : 'mint'}
      size="sm"
      soundType="none"
      ariaLabel={isMuted ? 'Activar sonido y vibración' : 'Silenciar sonido y vibración'}
    >
      {isMuted ? (
        <>
          <VolumeX className="w-4 h-4" />
          <span>Silencio</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4" />
          <span>Audio ON</span>
        </>
      )}
    </DoodleButton>
  )
}
