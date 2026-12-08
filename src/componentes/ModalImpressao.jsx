import { Printer, X } from 'lucide-react'
import { DICIONARIO_POR_CODIGO } from '../dados/bancoSimulado'
import {
  formatarDataBR,
  formatarHoraAtual,
  formatarInteiro,
  formatarMoeda,
  formatarPercentual,
} from '../utilitarios/formatadores'

export function ModalImpressao({
  aberto,
  relatorio,
  estrutura,
  previa,
  perfilAtivo,
  aoFechar,
}) {
  if (!aberto) return null

  const emitidoEm = formatarHoraAtual()

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-ink-primary/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Versão para impressão"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border-strong bg-panel px-6 py-3 print:hidden">
        <div className="flex items-center gap-3">
          <Printer className="h-4 w-4 text-ink-primary" />
          <span className="text-sm font-semibold text-ink-primary">
            Versão para impressão
          </span>
          <span className="font-mono-code text-xs text-ink-muted">
            {relatorio ? `OID ${relatorio.oid}` : 'Rascunho'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-ink-primary px-4 py-2 text-xs font-semibold text-white hover:bg-ink-primary/90"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir / Salvar PDF
          </button>
          <button
            type="button"
            onClick={aoFechar}
            className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-panel px-3 py-2 text-xs font-medium text-ink-primary hover:bg-rail"
          >
            <X className="h-3.5 w-3.5" />
            Fechar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-rail/95">
        <div
          id="folha-impressao-relatorio"
          className="mx-auto w-full max-w-[1060px] rounded-sm border border-border-strong bg-white p-8 md:p-10 shadow-xl text-ink-primary"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink-primary pb-4">
            <div>
              <div className="text-[11px] font-semibold tracking-wide text-ink-muted">
                ARECO ERP · GESTÃO COMERCIAL · RELATÓRIOS AVANÇADOS
              </div>
              <h1 className="mt-1 text-xl font-bold text-ink-primary">
                {relatorio?.nome ?? 'Relatório Comercial'}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                <span>
                  Emitido por:{' '}
                  <strong className="text-ink-primary">{perfilAtivo.usuario}</strong> (
                  {perfilAtivo.grupo})
                </span>
                <span>•</span>
                <span>Visibilidade: {relatorio?.visibilidade ?? perfilAtivo.grupo}</span>
              </div>
            </div>

            <div className="text-right font-mono-code text-xs text-ink-secondary space-y-0.5">
              <div>
                <span className="text-ink-muted">OID:</span>{' '}
                <strong className="text-ink-primary">{relatorio?.oid ?? 'RASCUNHO'}</strong>
              </div>
              <div>
                <span className="text-ink-muted">Consulta:</span>{' '}
                <span>{relatorio?.consultaOid ?? 'NOVA'}</span>
              </div>
              <div>
                <span className="text-ink-muted">Emissão:</span> <span>{emitidoEm}</span>
              </div>
            </div>
          </div>

          {estrutura.filtros.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-border-subtle pb-3 text-xs">
              <span className="font-semibold text-ink-secondary">Filtros aplicados:</span>
              {estrutura.filtros.map((f) => (
                <span
                  key={f.id}
                  className="rounded bg-rail px-2 py-0.5 text-ink-primary font-medium"
                >
                  {f.rotulo}
                </span>
              ))}
              {estrutura.ordenacao && (
                <span className="rounded bg-rail px-2 py-0.5 text-ink-secondary">
                  Ordem: {estrutura.ordenacao.rotulo}
                </span>
              )}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-border-subtle pb-4">
            <div>
              <div className="text-[11px] text-ink-muted">Pedidos listados</div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {previa.totais.totalRegistros}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Saldo pendente total</div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {formatarInteiro(previa.totais.somaQtdSaldo)} un.
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Valor total</div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {formatarMoeda(previa.totais.somaValorTotal)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">
                {previa.totais.mediaMargemLucro !== undefined &&
                estrutura.colunas.some((c) => c.codigoCampo === 'pc_MargemLucro')
                  ? 'Margem média'
                  : 'Pedidos em atraso'}
              </div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {previa.totais.mediaMargemLucro !== undefined &&
                estrutura.colunas.some((c) => c.codigoCampo === 'pc_MargemLucro')
                  ? formatarPercentual(previa.totais.mediaMargemLucro)
                  : `${previa.totais.totalAtrasados} pedidos`}
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-ink-primary">
                  {estrutura.colunas.map((col) => {
                    const campo = DICIONARIO_POR_CODIGO[col.codigoCampo]
                    const numerico =
                      campo?.tipo === 'moeda' ||
                      campo?.tipo === 'numero' ||
                      campo?.tipo === 'percentual' ||
                      campo?.tipo === 'dias_calculados'
                    return (
                      <th
                        key={col.id}
                        className={`py-2 px-2 font-semibold text-ink-primary ${
                          numerico ? 'text-right' : 'text-left'
                        }`}
                      >
                        {campo?.nomeAmigavel ?? col.codigoCampo}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {previa.linhas.map((linha) => (
                  <tr key={linha.nr_Pedido}>
                    {estrutura.colunas.map((col) => {
                      const campo = DICIONARIO_POR_CODIGO[col.codigoCampo]
                      const bruto = linha[col.codigoCampo]
                      const numerico =
                        campo?.tipo === 'moeda' ||
                        campo?.tipo === 'numero' ||
                        campo?.tipo === 'percentual' ||
                        campo?.tipo === 'dias_calculados'

                      let exibicao = bruto === undefined || bruto === null ? '—' : String(bruto)
                      if (bruto !== undefined && bruto !== null) {
                        if (
                          col.codigoCampo === 'dt_LimiteEntrega' ||
                          col.codigoCampo === 'dt_Emissao'
                        ) {
                          exibicao = formatarDataBR(String(bruto))
                        } else if (
                          col.codigoCampo === 'ValorTotal' ||
                          col.codigoCampo === 'vl_CustoUnitario'
                        ) {
                          exibicao = formatarMoeda(Number(bruto))
                        } else if (
                          col.codigoCampo === 'QtdPedida' ||
                          col.codigoCampo === 'QtdSaldo'
                        ) {
                          exibicao = formatarInteiro(Number(bruto))
                        } else if (
                          col.codigoCampo === 'pc_MargemLucro' ||
                          col.codigoCampo === 'pc_Comissao'
                        ) {
                          exibicao = formatarPercentual(Number(bruto))
                        } else if (col.codigoCampo === 'calc_DiasAtraso') {
                          const dias = Number(bruto)
                          exibicao = dias > 0 ? `${dias} dias` : 'No prazo'
                        }
                      }

                      return (
                        <td
                          key={col.id}
                          className={`py-2 px-2 tabular-nums ${
                            numerico ? 'text-right' : 'text-left'
                          }`}
                        >
                          {exibicao}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink-primary font-bold">
                  {estrutura.colunas.map((col, indice) => {
                    if (indice === 0) {
                      return (
                        <td key={col.id} className="py-2.5 px-2">
                          Total ({previa.totais.totalRegistros})
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'QtdPedida') {
                      return (
                        <td key={col.id} className="py-2.5 px-2 text-right tabular-nums">
                          {formatarInteiro(previa.totais.somaQtdPedida)}
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'QtdSaldo') {
                      return (
                        <td key={col.id} className="py-2.5 px-2 text-right tabular-nums">
                          {formatarInteiro(previa.totais.somaQtdSaldo)}
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'ValorTotal') {
                      return (
                        <td key={col.id} className="py-2.5 px-2 text-right tabular-nums">
                          {formatarMoeda(previa.totais.somaValorTotal)}
                        </td>
                      )
                    }
                    if (
                      col.codigoCampo === 'pc_MargemLucro' &&
                      previa.totais.mediaMargemLucro !== undefined
                    ) {
                      return (
                        <td key={col.id} className="py-2.5 px-2 text-right tabular-nums">
                          {formatarPercentual(previa.totais.mediaMargemLucro)}
                        </td>
                      )
                    }
                    return <td key={col.id} className="py-2.5 px-2" />
                  })}
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] text-ink-muted">
            <span>Areco Studio · Documento gerado via Dicionário de Dados autorizado</span>
            <span className="font-mono-code">Página 1 de 1</span>
          </div>
        </div>
      </div>
    </div>
  )
}
