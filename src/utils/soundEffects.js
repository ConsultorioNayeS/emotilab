// Motor de audio orgánico estilo Calm con Web Audio API (sin archivos externos)
let audioCtx = null
let activeBreathSessions = []

function getAudioContext() {
  if (typeof window === 'undefined') return null
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) return null
      audioCtx = new AudioContextClass()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    return audioCtx
  } catch {
    return null
  }
}

function createNoiseBuffer(ctx, durationSeconds = 1) {
  const sampleRate = ctx.sampleRate || 44100
  const frameCount = Math.max(1, Math.floor(sampleRate * durationSeconds))
  const buffer = ctx.createBuffer(1, frameCount, sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

// Curva tipo ola: sube despacio desde 0 y se va desvaneciendo gradualmente hasta 0
function createCalmWaveCurve(peakVolume, steps = 64) {
  const curve = new Float32Array(steps)
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1) // 0 a 1
    // Pico suave alrededor del 40% y desvanecimiento largo hasta el final
    const wave = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 1.35)
    curve[i] = peakVolume * wave
  }
  curve[0] = 0
  curve[steps - 1] = 0
  return curve
}

// Apaga suavemente cualquier respiración activa (al silenciar, reiniciar o cerrar)
export function stopBreathTone() {
  const ctx = getAudioContext()
  if (!ctx || activeBreathSessions.length === 0) return

  const sessionsToStop = [...activeBreathSessions]
  activeBreathSessions = []

  try {
    const now = ctx.currentTime
    sessionsToStop.forEach((session) => {
      try {
        session.killGain.gain.cancelScheduledValues(now)
        session.killGain.gain.setValueAtTime(session.killGain.gain.value, now)
        session.killGain.gain.linearRampToValueAtTime(0.0001, now + 0.18)
      } catch {
        // Ignorar si ya terminó
      }
      session.sources.forEach((src) => {
        try {
          src.stop(now + 0.2)
        } catch {
          // Ignorar si ya se detuvo
        }
      })
    })
  } catch {
    // Silencio seguro
  }
}

// 1. Clic táctil discreto: roce suave de papel + toque mate
export function playInkClick() {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.03)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1900, now)
    filter.Q.value = 1.8

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.0001, now)
    noiseGain.gain.linearRampToValueAtTime(0.06, now + 0.003)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.025)

    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(290, now)

    oscGain.gain.setValueAtTime(0.03, now)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.02)
  } catch {
    // Silencio seguro
  }
}

// 2. Toque de selección cálido tipo tecla suave de madera/kalimba
export function playSoftPop() {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(523.25, now)

    overtone.type = 'sine'
    overtone.frequency.setValueAtTime(1046.5, now)

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.setValueAtTime(0.18, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.045, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)

    osc.connect(gain)
    overtone.connect(overtoneGain)
    overtoneGain.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + 0.12)
    overtone.stop(now + 0.12)
  } catch {
    // Silencio seguro
  }
}

// 3. Respiración estilo Calm: sube en ola y se desvanece suavemente con crossfade
export function playBreathTone(phase = 'inhale', durationMs = 4000) {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const dur = Math.max(durationMs / 1000, 0.8)
    // 0.15s extra para que el desvanecimiento abrace suavemente la siguiente fase
    const totalDur = dur + 0.15

    const killGain = ctx.createGain()
    killGain.gain.setValueAtTime(1, now)
    killGain.connect(ctx.destination)

    const sources = []

    // Capa A: Aire suave en forma de ola
    if (phase === 'inhale' || phase === 'exhale') {
      const noise = ctx.createBufferSource()
      noise.buffer = createNoiseBuffer(ctx, totalDur + 0.05)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = 0.65

      if (phase === 'inhale') {
        filter.frequency.setValueAtTime(200, now)
        filter.frequency.exponentialRampToValueAtTime(840, now + dur * 0.85)
      } else {
        filter.frequency.setValueAtTime(780, now)
        filter.frequency.exponentialRampToValueAtTime(160, now + dur * 0.95)
      }

      const airEnvelope = ctx.createGain()
      airEnvelope.gain.setValueCurveAtTime(createCalmWaveCurve(0.038), now, totalDur)

      noise.connect(filter)
      filter.connect(airEnvelope)
      airEnvelope.connect(killGain)

      noise.start(now)
      noise.stop(now + totalDur + 0.02)
      sources.push(noise)
    }

    // Capa B: Acorde cálido que sube y se desvanece poco a poco
    const freqs =
      phase === 'inhale'
        ? [261.63, 392.0] // Do4 + Sol4
        : phase === 'hold'
          ? [329.63, 493.88] // Mi4 + Si4
          : [196.0, 293.66] // Sol3 + Re4

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const padEnvelope = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const peak = phase === 'hold' ? (idx === 0 ? 0.025 : 0.012) : (idx === 0 ? 0.032 : 0.015)
      padEnvelope.gain.setValueCurveAtTime(createCalmWaveCurve(peak), now, totalDur)

      osc.connect(padEnvelope)
      padEnvelope.connect(killGain)

      osc.start(now)
      osc.stop(now + totalDur + 0.02)
      sources.push(osc)
    })

    const session = { killGain, sources }
    activeBreathSessions.push(session)

    setTimeout(() => {
      activeBreathSessions = activeBreathSessions.filter((s) => s !== session)
    }, totalDur * 1000 + 100)
  } catch {
    // Silencio seguro
  }
}

// 4. Acorde cálido tipo arpa suave al completar un ejercicio
export function playSuccessChime() {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const notes = [392.0, 493.88, 587.33, 739.99]
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.1
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()

      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)

      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(1600, start)

      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(0.04, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      osc.start(start)
      osc.stop(start + 1.0)
    })
  } catch {
    // Silencio seguro
  }
}
