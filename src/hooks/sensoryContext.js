import { createContext, useContext } from 'react'

export const SensoryContext = createContext(null)

export function useSensoryFeedback() {
  const context = useContext(SensoryContext)
  if (!context) {
    throw new Error('useSensoryFeedback debe usarse dentro de <SensoryProvider>')
  }
  return context
}
