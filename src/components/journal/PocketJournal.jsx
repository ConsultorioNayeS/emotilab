import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BookHeart, TrendingDown, TrendingUp, Minus, Clock, Trash2, HeartPulse, Copy, Check, Download, Upload, CalendarCheck, Cloud, CloudOff } from 'lucide-react'
import { useSensoryFeedback } from '../../hooks/sensoryContext'
import { calcularRacha, downloadBackup, isoMinusDays, MAX_BACKUP_BYTES, parseBackup, todayISO } from '../../utils/backup'
import { formatLogDate, validateMoods } from '../../utils/storage'
import DoodleButton from '../ui/DoodleButton'

export default function PocketJournal({ logs, moods = {}, backupData, user, onClearLogs, onDeleteLocalData, onDeleteCloudData, onDeleteAccount, onOpenSos, onImportBackup, onOpenPrivacy }) {
  const { playClick, playSuccess } = useSensoryFeedback()
  const [copied, setCopied] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState('')
  const [notice, setNotice] = useState('')
  const fileInputRef = useRef(null)
  const noticeTimer = useRef(null)
  const showNotice = (message) => {
    setNotice(message)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 6000)
  }
  useEffect(() => () => clearTimeout(noticeTimer.current), [])

  const totalSessions = logs.length
  const avgChange = totalSessions > 0
    ? logs.reduce((acc, item) => acc + (item.before - item.after), 0) / totalSessions
    : 0
  const avgLabel = totalSessions === 0
    ? 'Sin registros'
    : avgChange > 0
      ? `Bajó ${avgChange.toFixed(1)} pts en promedio`
      : avgChange < 0
        ? `Subió ${Math.abs(avgChange).toFixed(1)} pts en promedio`
        : 'Sin cambio en promedio'

  const racha = calcularRacha(moods)
  const validMoods = validateMoods(moods) || {}
  const diasRegistrados7 = Object.keys(validMoods).filter(
    (iso) => iso >= isoMinusDays(todayISO(), 6) && iso <= todayISO()
  ).length

  const summaryText = [
    '📓 EmotiLab — Resumen de Bitácora de Bolsillo',
    `Pausas SOS registradas: ${totalSessions}`,
    `Cambio registrado: ${avgLabel}`,
    `Días seguidos con termómetro: ${racha}`, 
    '',
    'Registros recientes:',
    ...logs.slice(0, 10).map(
      (item) =>
        `• [${formatLogDate(item)}] ${item.situation} (${item.tool}): ${item.before} → ${item.after}`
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
    downloadBackup(backupData || { logs, moods })
    playSuccess()
    showNotice('Tu copia de respaldo está lista. Trae tu historial emocional: guárdala en un lugar privado.')
  }

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Ese archivo es demasiado grande para ser un respaldo de EmotiLab.')
      const text = await file.text()
      const imported = parseBackup(text)
      const result = onImportBackup ? await onImportBackup(imported) : { nuevosLogs: 0 }
      playSuccess()
      showNotice(
        `Respaldo recuperado: ${result.nuevosLogs} ${result.nuevosLogs === 1 ? 'pausa nueva' : 'pausas nuevas'}, ` +
        `${result.nuevosMoods || 0} días de termómetro nuevos` +
        (result.conflictosMoods ? ` y ${result.conflictosMoods} fechas en conflicto que conservaron tu registro actual.` : '.')
      )
    } catch (err) {
      showNotice(err?.message || 'No pudimos recuperar ese archivo.')
    }
  }

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
      return
    }
    setConfirmClear(false)
    Promise.resolve(onClearLogs()).then(() =>
      showNotice('Bitácora borrada. El termómetro y tu contacto de confianza no se borraron.'))
  }

  const handleDelete = async (kind) => {
    if (confirmDelete !== kind) {
      setConfirmDelete(kind)
      setTimeout(() => setConfirmDelete(''), 5000)
      return
    }
    setConfirmDelete('')
    try {
      if (kind === 'local') await onDeleteLocalData?.()
      if (kind === 'cloud') await onDeleteCloudData?.()
      if (kind === 'account') await onDeleteAccount?.()
      showNotice('Datos borrados según lo que elegiste.')
    } catch (err) {
      showNotice(err?.message || 'No se pudo completar el borrado.')
    }
  }

  return (
    <section className="space-y-5">
      <div className="paper-strip rounded-2xl px-3 py-3 sm:px-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint border-2 border-ink text-xs font-bold mb-2">
            <BookHeart className="w-3.5 h-3.5" />
            <span>Historial Emocional</span>
          </div>
          <h2 className="font-doodle text-3xl sm:text-4xl font-bold leading-none">
            Bitácora de Bolsillo
          </h2>
          <p className="text-sm text-ink/75 mt-1">
            Registro de cómo te sentías antes y después de cada pausa. Subir, bajar o quedarte igual es información válida.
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
            <span>Guardar respaldo</span>
          </DoodleButton>

          <DoodleButton
            variant="paper"
            size="sm"
            soundType="none"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Abrir respaldo</span>
          </DoodleButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
            aria-label="Abrir un archivo de respaldo de EmotiLab"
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
                <span>{confirmClear ? '¿Borrar solo la bitácora?' : 'Borrar bitácora'}</span>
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
            className="w-full p-3 rounded-xl border-2 border-ink bg-paper text-xs font-mono"
          />
        </div>
      )}

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A]">
          <span className="text-xs font-bold text-ink/75 block">Pausas SOS registradas</span>
          <span className="font-doodle text-4xl font-bold">{totalSessions}</span>
        </div>

        <div className="p-4 rounded-2xl bg-mint/35 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A]">
          <span className="text-xs font-bold text-ink/75 block">Cambio registrado por ti</span>
          <span className="font-doodle text-2xl sm:text-3xl font-bold leading-tight">{avgLabel}</span>
        </div>

        <div className="col-span-2 p-4 rounded-2xl bg-sun/35 border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
            <CalendarCheck className="w-4 h-4" />
            Días seguidos con termómetro: {racha}
          </span>
          <span className="text-xs font-bold text-ink/80">
            {diasRegistrados7} de los últimos 7 días registrados. Sin presión por mantener una racha.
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
            Completa un ejercicio desde <strong>SOS Calma</strong> y registra cómo te sientes para empezar tu libreta.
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
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx, 8) * 0.05, type: 'spring', stiffness: 260, damping: 24 }}
                whileHover={{ y: -3, rotate: 0 }}
                className={`p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] flex flex-col justify-between gap-3 ${tilt}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-ink/75 block">
                      {entry.tool}
                    </span>
                    <h3 className="font-doodle text-xl font-bold leading-tight">
                      {entry.situation}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink/75 shrink-0 text-right">
                    <Clock className="w-3 h-3" />
                    {formatLogDate(entry)}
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
                    {diff > 0 ? <TrendingDown className="w-3.5 h-3.5" /> : diff === 0 ? <Minus className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                    {diff > 0 ? `Bajó ${diff}` : diff === 0 ? 'Sin cambio' : `Subió ${Math.abs(diff)}`}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-ink/75 inline-flex items-center gap-1">
                  {entry.syncStatus === 'synced' ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
                  {entry.syncStatus === 'synced' ? 'Guardada en tu cuenta' : entry.syncStatus === 'error' ? 'Todavía no se guarda en tu cuenta' : 'Guardada solo en tu celular'}
                  {entry.completed === false ? ' · Ejercicio detenido antes de terminar' : ''}
                </p>
              </motion.article>
            )
          })}
        </div>
      )}

      <section className="p-4 rounded-2xl bg-white border-2 border-ink shadow-[3px_3px_0px_#1A1A1A] space-y-3">
        <h3 className="font-doodle text-2xl font-bold">Privacidad y borrado</h3>
        <p className="text-xs font-semibold text-ink/80 leading-relaxed">
          Cada quien tiene su propio espacio aquí: lo de tu cuenta no se mezcla con lo de entrar sin cuenta. Borrar la bitácora no borra tu termómetro ni tu contacto de confianza.
          {onOpenPrivacy && <> <button type="button" onClick={onOpenPrivacy} className="underline font-extrabold cursor-pointer">Ver cómo se guardan tus datos</button></>}
        </p>
        <div className="flex flex-wrap gap-2">
          <DoodleButton variant={confirmDelete === 'local' ? 'coral' : 'paper'} size="sm" soundType="none" onClick={() => handleDelete('local')}>
            <Trash2 className="w-4 h-4" /><span>{confirmDelete === 'local' ? 'Sí, borrar lo de mi celular' : 'Borrar lo guardado en mi celular'}</span>
          </DoodleButton>
          {user && (
            <>
              <DoodleButton variant={confirmDelete === 'cloud' ? 'coral' : 'paper'} size="sm" soundType="none" onClick={() => handleDelete('cloud')}>
                <Trash2 className="w-4 h-4" /><span>{confirmDelete === 'cloud' ? 'Sí, borrar lo de mi cuenta' : 'Borrar lo guardado en mi cuenta'}</span>
              </DoodleButton>
              <DoodleButton variant={confirmDelete === 'account' ? 'coral' : 'paper'} size="sm" soundType="none" onClick={() => handleDelete('account')}>
                <Trash2 className="w-4 h-4" /><span>{confirmDelete === 'account' ? 'Confirmar: eliminar mi cuenta' : 'Eliminar mi cuenta'}</span>
              </DoodleButton>
            </>
          )}
        </div>
      </section>
    </section>
  )
}
