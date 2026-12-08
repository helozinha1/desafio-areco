import { AlertTriangle, Trash2, X } from 'lucide-react'
import { DEPENDENTES_CONSULTA } from '../dados/bancoSimulado'

export function ModalExcluirRelatorio({ relatorio, aoFechar, aoConfirmar }) {
  if (!relatorio) return null

  const outrosDependentes = (DEPENDENTES_CONSULTA[relatorio.consultaOid] ?? []).filter(
    (item) => item.oid !== relatorio.oid
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-excluir"
    >
      <div className="w-full max-w-md rounded-xl border border-border-strong bg-panel shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
          <h2 id="titulo-modal-excluir" className="text-sm font-semibold text-ink-primary">
            Apagar relatório
          </h2>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-md p-1 text-ink-muted hover:bg-rail hover:text-ink-primary"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <p className="text-ink-secondary leading-relaxed">
            Deseja apagar <strong className="text-ink-primary">{relatorio.nome}</strong>{' '}
            <span className="font-mono-code text-[11px] text-ink-muted">
              (OID {relatorio.oid})
            </span>
            ? Você poderá desfazer esta ação logo em seguida.
          </p>

          {outrosDependentes.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-impact-200 bg-impact-50 p-3 text-impact-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-impact-600" />
              <span className="leading-snug">
                A consulta compartilhada{' '}
                <span className="font-mono-code">{relatorio.consultaOid}</span> continuará
                ativa para os outros {outrosDependentes.length} locais dependentes.
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border-subtle bg-surface-subtle px-5 py-3">
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-lg border border-border-strong bg-panel px-3.5 py-2 text-xs font-medium text-ink-primary hover:bg-rail"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => aoConfirmar(relatorio)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blocked-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blocked-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Apagar relatório
          </button>
        </div>
      </div>
    </div>
  )
}
