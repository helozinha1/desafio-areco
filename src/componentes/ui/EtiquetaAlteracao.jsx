import { Check, Lock, X } from 'lucide-react'

export function EtiquetaAlteracao({
  rotulo,
  codigoTecnico,
  origem,
  tipo,
  restrito = false,
  aoAceitar,
  aoRemover,
}) {
  const sugeridoIA = origem === 'sugerido_ia'
  const aceitoHumano = origem === 'aceito_humano'

  const estilo = sugeridoIA
    ? tipo === 'coluna'
      ? 'border-ai-600/40 bg-ai-50 text-ai-700'
      : 'border-impact-600/40 bg-impact-50 text-impact-700'
    : aceitoHumano
      ? 'border-safe-600/35 bg-safe-50 text-safe-700'
      : 'border-border-subtle bg-panel text-ink-primary'

  return (
    <span
      title={`Campo técnico: ${codigoTecnico}`}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${estilo}`}
    >
      {sugeridoIA && <span className="font-bold">+</span>}
      <span className="leading-none">{rotulo}</span>
      {restrito && <Lock className="h-3 w-3 opacity-75 shrink-0" />}

      {(sugeridoIA || aoRemover) && (
        <span className="ml-0.5 inline-flex items-center gap-0.5 border-l border-current/15 pl-1">
          {sugeridoIA && aoAceitar && (
            <button
              type="button"
              onClick={aoAceitar}
              title="Aceitar sugestão"
              className="rounded p-0.5 hover:bg-safe-200/70 text-safe-700"
            >
              <Check className="h-3 w-3" />
            </button>
          )}
          {aoRemover && (
            <button
              type="button"
              onClick={aoRemover}
              title="Remover"
              className="rounded p-0.5 opacity-60 hover:opacity-100 hover:text-blocked-600"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      )}
    </span>
  )
}
