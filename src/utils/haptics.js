// Vibración segura: solo se activa en dispositivos compatibles (ej. Android)
export function triggerHaptic(type = 'tap') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return
  }

  try {
    switch (type) {
      case 'success':
        navigator.vibrate([20, 45, 30])
        break
      case 'breath':
        navigator.vibrate(25)
        break
      case 'alert':
        navigator.vibrate([30, 35, 30])
        break
      case 'tap':
      default:
        navigator.vibrate(12)
        break
    }
  } catch {
    // No hacer nada si el dispositivo restringe la vibración
  }
}
