import {
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  UserCog,
} from 'lucide-react'

export function PainelAuditoria({ registros }) {
  if (registros.length === 0) {
    return (
      <div className="px-4 py-12 text-center text-xs text-ink-muted">
        Nenhuma ação registrada ainda.
      </div>
    )
  }

  return (
    <div className="divide-y divide-border-subtle">
      {registros.map((registro) => {
        const mapaIcones = {
          proposta_ia: <Sparkles className="h-3.5 w-3.5 text-ai-600" />,
          permissao_bloqueada: <ShieldAlert className="h-3.5 w-3.5 text-blocked-600" />,
          decisao_humana: <UserCheck className="h-3.5 w-3.5 text-human-600" />,
          relatorio_salvo: <CheckCircle2 className="h-3.5 w-3.5 text-safe-600" />,
          relatorio_criado: <CheckCircle2 className="h-3.5 w-3.5 text-human-600" />,
          relatorio_excluido: <Trash2 className="h-3.5 w-3.5 text-blocked-600" />,
          rollback: <RotateCcw className="h-3.5 w-3.5 text-impact-600" />,
          troca_perfil: <UserCog className="h-3.5 w-3.5 text-ink-muted" />,
        }

        return (
          <div key={registro.id} className="px-4 py-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <span className="mt-0.5 shrink-0">{mapaIcones[registro.tipo]}</span>
                <span className="font-medium text-ink-primary leading-snug">
                  {registro.titulo}
                </span>
              </div>
              <span className="shrink-0 font-mono-code text-[10px] text-ink-muted">
                {registro.horario}
              </span>
            </div>
            <p className="mt-1 pl-5.5 text-[11px] text-ink-secondary leading-relaxed">
              {registro.detalhe}
            </p>
            <div className="mt-1 pl-5.5 text-[10px] text-ink-muted">
              {registro.ator} · {registro.grupoPerfil}
              {registro.oidRelatorio ? ` · OID ${registro.oidRelatorio}` : ''}
            </div>
          </div>
        )
      })}
    </div>
  )
}
