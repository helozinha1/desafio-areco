import { CheckCircle2, FileEdit, Sparkles } from 'lucide-react'

export function EtiquetaStatus({ situacao, quantidadePendentes = 0 }) {
  if (situacao === 'original') {
    return (
      <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-border-subtle bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
        <CheckCircle2 className="h-3.5 w-3.5 text-safe-600" />
        Original
      </span>
    )
  }

  if (situacao === 'novo_rascunho') {
    return (
      <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-ai-200 bg-ai-50 px-2.5 py-0.5 text-xs font-medium text-ai-700">
        <Sparkles className="h-3.5 w-3.5 text-ai-600" />
        Novo rascunho
      </span>
    )
  }

  return (
    <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-impact-200 bg-impact-50 px-2.5 py-0.5 text-xs font-medium text-impact-700">
      <FileEdit className="h-3.5 w-3.5 text-impact-600" />
      Rascunho não salvo
      {quantidadePendentes > 0 && (
        <span className="ml-0.5 rounded-full bg-impact-600 px-1.5 py-px text-[11px] font-semibold text-white tabular-nums">
          {quantidadePendentes}
        </span>
      )}
    </span>
  )
}
