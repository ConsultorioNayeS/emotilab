import { useState, useCallback, useEffect, useMemo } from 'react'
import {
  playInkClick,
  playSoftPop,
  playBreathTone,
  stopBreathTone,
  playSuccessChime,
} from '../utils/soundEffects'
import { triggerHaptic } from '../utils/haptics'
import { SensoryContext } from './sensoryContext'

const STORAGE_KEY = 'emotilab_sensory_preferences'

function loadPreferences() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const defaults = { sound: true, vibration: true, motion: !reducedMotion }
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved && typeof saved === 'object') {
      return {
        sound: saved.sound !== false,
        vibration: saved.vibration !== false,
        motion: saved.motion !== false && !reducedMotion ? true : saved.motion === true,
      }
    }
    // Migración desde el antiguo interruptor único de silencio.
    if (localStorage.getItem('emotilab_muted') === 'true') {
      return { ...defaults, sound: false, vibration: false }
    }
  } catch { /* almacenamiento bloqueado: usar valores por defecto */ }
  return defaults
}

export function SensoryProvider({ children }) {
  const [preferences, setPreferences] = useState(loadPreferences)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch { /* noop */ }
    document.documentElement.dataset.motion = preferences.motion ? 'full' : 'reduced'
  }, [preferences])

  const setPreference = useCallback((name, value) => {
    setPreferences((prev) => {
      const next = { ...prev, [name]: Boolean(value) }
      if (name === 'sound' && !next.sound) stopBreathTone()
      return next
    })
  }, [])

  const isMuted = !preferences.sound && !preferences.vibration
  const toggleMute = useCallback(() => {
    setPreferences((prev) => {
      const muted = !prev.sound && !prev.vibration
      if (!muted) stopBreathTone()
      return { ...prev, sound: muted, vibration: muted }
    })
  }, [])

  const feedback = useCallback(
    (soundFn, hapticType) => {
      if (preferences.sound) soundFn()
      if (preferences.vibration && hapticType) triggerHaptic(hapticType)
    },
    [preferences.sound, preferences.vibration],
  )

  const playClick = useCallback((hapticType = 'tap') => feedback(playInkClick, hapticType), [feedback])
  const playPop = useCallback((hapticType = 'tap') => feedback(playSoftPop, hapticType), [feedback])
  const playBreath = useCallback(
    (phase = 'inhale', durationMs = 4000) => {
      if (preferences.sound) playBreathTone(phase, durationMs)
      if (preferences.vibration) triggerHaptic('breath')
    },
    [preferences.sound, preferences.vibration],
  )
  const stopBreath = useCallback(() => stopBreathTone(), [])
  const playSuccess = useCallback(() => {
    stopBreathTone()
    feedback(playSuccessChime, 'success')
  }, [feedback])

  const value = useMemo(
    () => ({
      preferences,
      setPreference,
      isMuted,
      toggleMute,
      playClick,
      playPop,
      playBreath,
      stopBreath,
      playSuccess,
    }),
    [preferences, setPreference, isMuted, toggleMute, playClick, playPop, playBreath, stopBreath, playSuccess],
  )

  return <SensoryContext.Provider value={value}>{children}</SensoryContext.Provider>
}
