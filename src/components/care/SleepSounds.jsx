import { useCallback, useEffect, useRef, useState } from 'react'
import { CloudRain, Square, Volume2, Waves } from 'lucide-react'
import DoodleButton from '../ui/DoodleButton'

// Sonidos generados en el dispositivo con WebAudio (sin archivos ni red).
// Volumen máximo deliberadamente bajo. No promete tratar el insomnio:
// es solo un fondo sonoro suave para acompañar la rutina de desconexión.

const MAX_GAIN = 0.12
const TIMER_OPTIONS = [10, 20, 30]
const FADE_SECONDS = 15

function makePinkNoiseBuffer(ctx, seconds = 4) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  // Algoritmo de Paul Kellet para ruido rosa aproximado.
  let b0 = 0; let b1 = 0; let b2 = 0; let b3 = 0; let b4 = 0; let b5 = 0; let b6 = 0
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.96900 * b2 + white * 0.1538520
    b3 = 0.86650 * b3 + white * 0.3104856
    b4 = 0.55000 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.0168980
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }
  return buffer
}

function makeWhiteNoiseBuffer(ctx, seconds = 4) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i += 1) {
    // Suavizado leve para que no suene áspero.
    const white = Math.random() * 2 - 1
    last = last * 0.35 + white * 0.65
    data[i] = last * 0.8
  }
  return buffer
}

function formatCountdown(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function SleepSounds() {
  const [playing, setPlaying] = useState(null) // 'pink' | 'rain' | null
  const [minutes, setMinutes] = useState(20)
  const [volume, setVolume] = useState(50) // 0-100, mapeado a un máximo bajo
  const [remaining, setRemaining] = useState(null)
  const [error, setError] = useState('')

  const ctxRef = useRef(null)
  const nodesRef = useRef([])
  const gainRef = useRef(null)
  const timerRef = useRef(null)
  const volumeRef = useRef(volume)
  useEffect(() => { volumeRef.current = volume }, [volume])

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    nodesRef.current.forEach((node) => {
      try { node.stop?.() } catch { /* ya detenido */ }
      try { node.disconnect?.() } catch { /* ya desconectado */ }
    })
    nodesRef.current = []
    gainRef.current = null
    if (ctxRef.current) {
      const ctx = ctxRef.current
      ctxRef.current = null
      ctx.close().catch(() => {})
    }
    setPlaying(null)
    setRemaining(null)
  }, [])

  // Limpieza total al desmontar.
  useEffect(() => stop, [stop])

  const applyVolume = useCallback((value, fadeRatio = 1) => {
    const gain = gainRef.current
    const ctx = ctxRef.current
    if (!gain || !ctx) return
    const target = MAX_GAIN * (value / 100) * fadeRatio
    gain.gain.setTargetAtTime(Math.max(0, target), ctx.currentTime, 0.15)
  }, [])

  const start = async (kind) => {
    stop()
    setError('')
    const AudioCtor = window.AudioContext || window.webkitAudioContext
    if (!AudioCtor) {
      setError('Aquí no se pudieron crear estos sonidos. No pasa nada: puedes seguir con tu rutina sin audio.')
      return
    }
    try {
      const ctx = new AudioCtor()
      await ctx.resume()
      const master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)

      const source = ctx.createBufferSource()
      source.loop = true
      const nodes = [source, master]

      if (kind === 'rain') {
        source.buffer = makeWhiteNoiseBuffer(ctx)
        const lowpass = ctx.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.value = 1400
        const bandpass = ctx.createBiquadFilter()
        bandpass.type = 'bandpass'
        bandpass.frequency.value = 900
        bandpass.Q.value = 0.4
        // Oleaje muy lento para imitar rachas suaves de lluvia.
        const lfo = ctx.createOscillator()
        lfo.frequency.value = 0.07
        const lfoGain = ctx.createGain()
        lfoGain.gain.value = 250
        lfo.connect(lfoGain)
        lfoGain.connect(lowpass.frequency)
        source.connect(lowpass)
        lowpass.connect(bandpass)
        bandpass.connect(master)
        lfo.start()
        nodes.push(lowpass, bandpass, lfo, lfoGain)
      } else {
        source.buffer = makePinkNoiseBuffer(ctx)
        const lowpass = ctx.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.value = 3000
        source.connect(lowpass)
        lowpass.connect(master)
        nodes.push(lowpass)
      }

      source.start()
      ctxRef.current = ctx
      gainRef.current = master
      nodesRef.current = nodes
      setPlaying(kind)

      // Entrada suave.
      master.gain.setTargetAtTime(
        MAX_GAIN * (volumeRef.current / 100), ctx.currentTime, 0.8,
      )

      let secondsLeft = minutes * 60
      setRemaining(secondsLeft)
      timerRef.current = setInterval(() => {
        secondsLeft -= 1
        if (secondsLeft <= 0) {
          stop()
          return
        }
        setRemaining(secondsLeft)
        if (secondsLeft <= FADE_SECONDS) {
          // Desvanecimiento final y parada automática.
          applyVolume(volumeRef.current, secondsLeft / FADE_SECONDS)
        }
      }, 1000)
    } catch {
      stop()
      setError('No se pudo iniciar el sonido aquí. Puedes intentarlo de nuevo o seguir sin audio.')
    }
  }

  const handleVolume = (event) => {
    const value = Number(event.target.value)
    setVolume(value)
    if (playing && (remaining === null || remaining > FADE_SECONDS)) {
      applyVolume(value)
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink/85 leading-relaxed">
        Sonidos suaves que nacen en tu celular, sin gastar internet, con volumen bajo y parada
        automática. Son un acompañamiento para desconectar, no un tratamiento
        para dormir.
      </p>

      <div className="flex flex-wrap gap-2">
        <DoodleButton
          variant={playing === 'pink' ? 'mint' : 'paper'}
          size="sm"
          ariaPressed={playing === 'pink'}
          onClick={() => (playing === 'pink' ? stop() : start('pink'))}
        >
          <Waves className="w-4 h-4" aria-hidden="true" />
          <span>{playing === 'pink' ? 'Pausar ruido rosa' : 'Ruido rosa'}</span>
        </DoodleButton>
        <DoodleButton
          variant={playing === 'rain' ? 'mint' : 'paper'}
          size="sm"
          ariaPressed={playing === 'rain'}
          onClick={() => (playing === 'rain' ? stop() : start('rain'))}
        >
          <CloudRain className="w-4 h-4" aria-hidden="true" />
          <span>{playing === 'rain' ? 'Pausar lluvia' : 'Lluvia suave'}</span>
        </DoodleButton>
        {playing && (
          <DoodleButton variant="coral" size="sm" onClick={stop}>
            <Square className="w-4 h-4" aria-hidden="true" />
            <span>Parar sonido</span>
          </DoodleButton>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">Temporizador con desvanecimiento</legend>
        <div className="flex flex-wrap gap-2">
          {TIMER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={minutes === option}
              onClick={() => setMinutes(option)}
              className={`min-h-11 px-3 py-2 rounded-xl border-2 border-ink font-bold text-sm cursor-pointer shadow-[2px_2px_0px_#1A1A1A] active:shadow-none ${minutes === option ? 'bg-sun' : 'bg-paper hover:bg-paper-alt'}`}
            >
              {option} min
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-ink/75">
          {playing && remaining !== null
            ? `Sonando… se apaga solo en ${formatCountdown(remaining)}.`
            : 'Elige la duración antes de empezar; el sonido baja poco a poco al final.'}
        </p>
      </fieldset>

      <div className="space-y-1">
        <label htmlFor="care-sleep-volume" className="inline-flex items-center gap-2 text-sm font-bold">
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          Volumen (máximo bajo y seguro)
        </label>
        <input
          id="care-sleep-volume"
          type="range"
          min="0"
          max="100"
          step="1"
          value={volume}
          onChange={handleVolume}
          className="w-full min-h-11 accent-[#1A1A1A] cursor-pointer"
        />
      </div>

      {error && (
        <p role="status" className="p-3 rounded-xl bg-sun/30 border-2 border-dashed border-ink text-sm font-semibold">
          {error}
        </p>
      )}
    </div>
  )
}
