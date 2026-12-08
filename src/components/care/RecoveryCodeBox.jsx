import { useState } from 'react'
import { Copy, Check, KeyRound } from 'lucide-react'
import DoodleButton from '../ui/DoodleButton'

// Muestra el código de recuperación UNA sola vez. No se puede cerrar el
// flujo hasta confirmar «ya lo guardé»: EmotiLab solo guarda su hash y no
// puede volver a enseñarlo.
export default function RecoveryCodeBox({ code, onConfirm, confirmLabel = 'Ya lo guardé, continuar' }) {
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className="space-y-3 rounded-xl border-2 border-ink bg-sun/35 px-3.5 py-3">
      <p className="text-sm font-bold flex items-center gap-2">
        <KeyRound className="w-5 h-5 shrink-0" aria-hidden="true" />
        Tu código de recuperación
      </p>
      <p className="text-sm leading-relaxed">
        Guárdalo <strong>fuera de la app</strong>, en un lugar privado que solo tú veas
        (por ejemplo, en tu gestor de contraseñas o en un papel guardado). Si olvidas tu
        NIP, este código es la forma de volver a entrar sin perder tus registros.
        <strong> No se volverá a mostrar</strong> y nadie puede recuperarlo por ti.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code
          aria-label={`Código de recuperación ${code.split('').join(' ')}`}
          className="min-w-0 break-all rounded-xl border-2 border-ink bg-white px-4 py-2.5 text-2xl font-extrabold tracking-[0.18em]"
        >
          {code}
        </code>
        <DoodleButton variant="paper" size="sm" className="min-h-11" onClick={copy}>
          {copied
            ? <Check className="w-4 h-4" aria-hidden="true" />
            : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span>{copied ? 'Copiado' : 'Copiar código'}</span>
        </DoodleButton>
      </div>
      {copyError && (
        <p role="alert" className="text-sm font-bold">
          No se pudo copiar automáticamente. Escríbelo o hazle una captura y guárdala en un lugar privado.
        </p>
      )}
      <label className="flex items-start gap-2.5 text-sm font-bold cursor-pointer min-h-11">
        <input
          type="checkbox"
          checked={saved}
          onChange={(event) => setSaved(event.target.checked)}
          className="mt-0.5 w-5 h-5 shrink-0 accent-[#1A1A1A]"
        />
        <span>Ya guardé mi código de recuperación fuera de la app.</span>
      </label>
      <DoodleButton
        variant="mint"
        className="min-h-11 w-full sm:w-auto"
        disabled={!saved}
        onClick={onConfirm}
      >
        {confirmLabel}
      </DoodleButton>
    </div>
  )
}
