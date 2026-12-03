import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
  playInkClick,
  playSoftPop,
  playBreathTone,
  stopBreathTone,
  playSuccessChime,
} from '../utils/soundEffects'
import { triggerHaptic } from '../utils/haptics'

const SensoryContext = createContext(null)

export function SensoryProvider({ children }) {
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem('emotilab_muted') === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('emotilab_muted', String(isMuted))
    } catch {
      // Ignorar si el almacenamiento está bloqueado
    }
  }, [isMuted])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      if (next) {
        stopBreathTone()
      } else {
        playSoftPop()
        triggerHaptic('tap')
      }
      return next
    })
  }, [])

  const playClick = useCallback(
    (hapticType = 'tap') => {
      if (isMuted) return
      playInkClick()
      triggerHaptic(hapticType)
    },
    [isMuted]
  )

  const playPop = useCallback(
    (hapticType = 'tap') => {
      if (isMuted) return
      playSoftPop()
      triggerHaptic(hapticType)
    },
    [isMuted]
  )

  const playBreath = useCallback(
    (phase = 'inhale', durationMs = 4000) => {
      if (isMuted) return
      playBreathTone(phase, durationMs)
      triggerHaptic('breath')
    },
    [isMuted]
  )

  const stopBreath = useCallback(() => {
    stopBreathTone()
  }, [])

  const playSuccess = useCallback(() => {
    if (isMuted) return
    stopBreathTone()
    playSuccessChime()
    triggerHaptic('success')
  }, [isMuted])

  return (
    <SensoryContext.Provider
      value={{
        isMuted,
        toggleMute,
        playClick,
        playPop,
        playBreath,
        stopBreath,
        playSuccess,
      }}
    >
      {children}
    </SensoryContext.Provider>
  )
}

export function useSensoryFeedback() {
  const context = useContext(SensoryContext)
  if (!context) {
    throw new Error('useSensoryFeedback debe usarse dentro de <SensoryProvider>')
  }
  return context
}
