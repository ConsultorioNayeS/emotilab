import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BookHeart, TrendingDown, Clock, Trash2, HeartPulse, Copy, Check, Download, Upload, Flame } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/useSensoryFeedback'
import { calcularRacha, downloadBackup, isoMinusDays, parseBackup, todayISO } from '../../utils/backup'
import DoodleButton from '../ui/DoodleButton'

export default function PocketJournal({ logs, moods = {}, onClearLogs, onOpenSos, onImportBackup }) {
  const { playClick, playSuccess } = useSensoryFeedback()
  const [copied, setCopied] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInputRef = useRef(null)

  const totalSessions = logs.length
  const avgDrop =
    totalSessions > 0
      ? (
          logs.reduce((acc, item) => acc + (item.before - item.after), 0) /
          totalSessions
        ).toFixed(1)
      : '0'

  const racha = calcularRacha(moods)
  const diasRegistrados7 = Object.keys(moods).filter(
    (iso) => iso >= isoMinusDays(todayISO(), 6)
  ).length

  const summaryText = [
    '📓 EmotiLab — Resumen de Bitácora de Bolsillo',
    `Pausas SOS completadas: ${totalSessions}`,
    `Alivio promedio: ${Number(avgDrop) > 0 ? `-${avgDrop}` : avgDrop} puntos`,
    `Racha del termómetro: ${racha} ${racha === 1 ? 'día' : 'días'}`,
    '',
    'Registros recientes:',
    ...logs.slice(0, 10).map(
      (item) =>
        `• [${item.dateLabel}] ${item.situation} (${item.tool}): ${item.before} → ${item.after}`
    ),
  ].join('\n')

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText)
      playSuccess()
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // Sin ventana emergente: se muestra el texto en pantalla para copiarlo a mano.
      setShowSummary((prev) => !prev)
    }
  }

  const handleExport = () => {
    downloadBackup({ logs, moods })
    playSuccess()
    setNotice('Respaldo descargado. Guárdalo en un lugar seguro.')
    setTimeout(() => setNotice(''), 4000)
  }

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const imported = parseBackup(text)
      const nuevos = onImportBackup ? onImportBackup(imported) : 0
      playSuccess()
      setNotice(
        `Respaldo importado: ${nuevos} ${nuevos === 1 ? 'pausa nueva' : 'pausas nuevas'} y termómetro actualizado.`
      )
    } catch (err) {
      setNotice(err?.message || 'No pudimos importar ese archivo.')
    }
    setTimeout(() => setNotice(''), 5000)
  }

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
      return
    }
    setConfirmClear(false)
    onClearLogs()
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint border-2 border-ink text-xs font-bold mb-2">
            <BookHeart className="w-3.5 h-3.5" />
            <span>Historial Emocional</span>
          </div>
          <h2 className="font-doodle text-3xl sm:text-4xl font-bold leading-none">
            Bitácora de Bolsillo
          </h2>
          <p className="text-sm text-ink/75 mt-1">
            Cada pausa cuenta: mira cómo reacciona tu cuerpo antes y después de regularte.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DoodleButton
            variant="paper"
            size="sm"
            soundType="none"
            onClick={handleExport}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar respaldo</span>
          </DoodleButton>

          <DoodleButton
            variant="paper"
            size="sm"
            soundType="none"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Importar respaldo</span>
          </DoodleButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
            aria-label="Importar respaldo JSON de EmotiLab"
          />

          {totalSessions > 0 && (
            <>
              <DoodleButton
                variant={copied ? 'mint' : 'sun'}
                size="sm"
                soundType="none"
                onClick={handleCopySummary}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '¡Resumen copiado!' : 'Copiar resumen'}</span>
              </DoodleButton>

              <DoodleButton
                variant={confirmClear ? 'coral' : 'paper'}
                size="sm"
                onClick={() => {
                  playClick('tap')
                  handleClearClick()
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{confirmClear ? '¿Confirmar limpieza?' : 'Limpiar'}</span>
              </DoodleButton>
            </>
          )}
        </div>
      </div>

      {notice && (
        <p className="p-3 rounded-xl bg-mint/35 border-2 border-ink text-xs font-bold" role="status">
          {notice}
        </p>
      )}

      {showSummary && (
        <div className="p-4 rounded-2xl bg-white border-2 border-ink space-y-2">
          <p className="text-xs font-bold">No pudimos copiar automáticamente. Selecciona y copia este texto:</p>
          <textarea
            readOnly
            value={summaryText}
            rows={8}
            onFocus={(e) => e.target.select()}
            className="w-full p-3 rounded-xl border-2 border-ink bg-paper text-xs font-mono focus:outline-none"
          />
        </div>
      )}

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A]">
          <span className="text-xs font-bold text-ink/65 block">Pausas SOS logradas</span>
          <span className="font-doodle text-4xl font-bold">{totalSessions}</span>
        </div>

        <div className="p-4 rounded-2xl bg-mint/35 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A]">
          <span className="text-xs font-bold text-ink/75 block">Alivio promedio</span>
          <span className="font-doodle text-4xl font-bold">
            {Number(avgDrop) > 0 ? `-${avgDrop} pts` : `${avgDrop} pts`}
          </span>
        </div>

        <div className="col-span-2 p-4 rounded-2xl bg-sun/35 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
            <Flame className="w-4 h-4" />
            Racha del termómetro: {racha} {racha === 1 ? 'día' : 'días'}
          </span>
          <span className="text-xs font-bold text-ink/70">
            {diasRegistrados7} de los últimos 7 días registrados
          </span>
        </div>
      </div>

      {/* Lista de registros o estado vacío */}
      {totalSessions === 0 ? (
        <div className="p-7 rounded-2xl bg-white border-2 border-dashed border-ink text-center space-y-4">
          <p className="font-doodle text-2xl font-bold">
            Tu libreta aún está en blanco
          </p>
          <p className="text-sm text-ink/75 max-w-md mx-auto">
            Completa un ejercicio desde <strong>SOS Calma</strong> y guarda tu puntaje para empezar a ver tu progreso aquí.
          </p>
          <DoodleButton variant="coral" hapticType="alert" onClick={onOpenSos}>
            <HeartPulse className="w-4 h-4" />
            <span>Hacer mi primera pausa SOS</span>
          </DoodleButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {logs.map((entry, idx) => {
            const diff = entry.before - entry.after
            const badgeColor =
              diff > 0 ? 'bg-mint' : diff === 0 ? 'bg-sun' : 'bg-coral/60'
            const tilt = idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'

            return (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex flex-col justify-between gap-3 ${tilt}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-ink/60 block">
                      {entry.tool}
                    </span>
                    <h3 className="font-doodle text-xl font-bold leading-tight">
                      {entry.situation}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink/60 shrink-0">
                    <Clock className="w-3 h-3" />
                    {entry.dateLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t-2 border-dashed border-ink/20">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <span className="px-2 py-0.5 rounded-lg bg-paper-alt border border-ink">
                      Antes: {entry.before}
                    </span>
                    <span>→</span>
                    <span className="px-2 py-0.5 rounded-lg bg-paper-alt border border-ink">
                      Después: {entry.after}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border-2 border-ink text-xs font-extrabold ${badgeColor}`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    {diff > 0 ? `-${diff}` : diff === 0 ? '0' : `+${Math.abs(diff)}`}
                  </span>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}
    </section>
  )
}
