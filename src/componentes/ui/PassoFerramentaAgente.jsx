import { AlertTriangle, Check, Clock, Loader2, ShieldAlert } from 'lucide-react'

export function PassoFerramentaAgente({ chamada }) {
  const { nomeFerramenta, status, detalhe } = chamada

  const icone = {
    pendente: <Clock className="h-3.5 w-3.5 text-ink-muted" />,
    executando: <Loader2 className="h-3.5 w-3.5 animate-spin text-ai-600" />,
    sucesso: <Check className="h-3.5 w-3.5 text-safe-600" />,
    alerta: <AlertTriangle className="h-3.5 w-3.5 text-impact-600" />,
    bloqueado: <ShieldAlert className="h-3.5 w-3.5 text-blocked-600" />,
  }[status]

  const corTexto = {
    pendente: 'text-ink-muted',
    executando: 'text-ai-700',
    sucesso: 'text-ink-primary',
    alerta: 'text-impact-700',
    bloqueado: 'text-blocked-700',
  }[status]

  return (
    <div className="flex items-start gap-2 py-1 text-xs">
      <span className="mt-0.5 shrink-0">{icone}</span>
      <div className="min-w-0 leading-snug">
        <span className={`font-mono-code text-[11px] font-medium ${corTexto}`}>
          {nomeFerramenta}
        </span>
        {detalhe && <span className="ml-1.5 text-ink-secondary">{detalhe}</span>}
      </div>
    </div>
  )
}
