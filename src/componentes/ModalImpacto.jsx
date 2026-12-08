import { useEffect, useState } from 'react'
import { AlertTriangle, Printer, Save, ShieldCheck, X } from 'lucide-react'
import { DICIONARIO_POR_CODIGO } from '../dados/bancoSimulado'

export function ModalImpacto({
  aberto,
  ehNovoRelatorio,
  relatorio,
  estruturaRascunho,
  impacto,
  perfilAtivo,
  aoFechar,
  aoConfirmar,
}) {
  const temImpactoCompartilhado = Boolean(impacto?.temImpacto && !ehNovoRelatorio)

  const [modoGravacao, setModoGravacao] = useState(
    ehNovoRelatorio ? 'criar' : temImpactoCompartilhado ? 'clonar' : 'atualizar'
  )
  const [novoNome, setNovoNome] = useState('')
  const [visibilidade, setVisibilidade] = useState('Operação Vendas, Gestão')
  const [abrirImpressaoAposGravar, setAbrirImpressaoAposGravar] = useState(true)

  useEffect(() => {
    if (!aberto) return
    if (ehNovoRelatorio) {
      setModoGravacao('criar')
      setNovoNome('Carteira de Pedidos Personalizada')
    } else if (relatorio) {
      setModoGravacao(impacto?.temImpacto ? 'clonar' : 'atualizar')
      setNovoNome(`${relatorio.nome} (Novo)`)
    }

    const contemRestrito = estruturaRascunho.colunas.some(
      (c) => DICIONARIO_POR_CODIGO[c.codigoCampo]?.restrito
    )
    setVisibilidade(contemRestrito ? 'Somente Gestão (restrito)' : 'Operação Vendas, Gestão')
  }, [aberto, ehNovoRelatorio, relatorio, impacto, estruturaRascunho, perfilAtivo])

  if (!aberto) return null

  const contemRestrito = estruturaRascunho.colunas.some(
    (c) => DICIONARIO_POR_CODIGO[c.codigoCampo]?.restrito
  )
  const colunasAlteradas = estruturaRascunho.colunas.filter((c) => c.origem !== 'original')
  const filtrosAlterados = estruturaRascunho.filtros.filter((f) => f.origem !== 'original')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-impacto"
    >
      <div className="w-full max-w-xl rounded-xl border border-border-strong bg-panel shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <h2 id="titulo-modal-impacto" className="text-sm font-semibold text-ink-primary">
            {ehNovoRelatorio ? 'Gravar novo relatório' : 'Revisar e gravar alterações'}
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

        <div className="p-5 space-y-4">
          {temImpactoCompartilhado && impacto ? (
            <div className="rounded-lg border border-impact-200 bg-impact-50 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-impact-700">
                <AlertTriangle className="h-4 w-4 shrink-0 text-impact-600" />
                <span>
                  Atenção: {impacto.dependentes.length} locais dependem da consulta{' '}
                  <span className="font-mono-code">{impacto.consultaOid}</span>
                </span>
              </div>
              <ul className="mt-2 space-y-1 pl-6 text-ink-secondary list-disc">
                {impacto.dependentes.map((dep) => (
                  <li key={dep.id}>
                    <span className="font-medium text-ink-primary">{dep.nome}</span> · {dep.tipo}{' '}
                    <span className="font-mono-code text-[11px]">(OID {dep.oid})</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            !ehNovoRelatorio && (
              <div className="flex items-center gap-2 rounded-lg border border-safe-200 bg-safe-50 px-3.5 py-2.5 text-xs text-safe-700 font-medium">
                <ShieldCheck className="h-4 w-4 shrink-0 text-safe-600" />
                Consulta sem locais dependentes. Seguro atualizar diretamente.
              </div>
            )
          )}

          {(colunasAlteradas.length > 0 ||
            filtrosAlterados.length > 0 ||
            estruturaRascunho.ordenacao) && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-ink-muted mr-1">Mudanças:</span>
              {colunasAlteradas.map((c) => (
                <span
                  key={c.id}
                  className="rounded bg-ai-50 px-2 py-0.5 text-ai-700 font-medium border border-ai-200"
                >
                  + {DICIONARIO_POR_CODIGO[c.codigoCampo]?.nomeAmigavel ?? c.codigoCampo}
                </span>
              ))}
              {filtrosAlterados.map((f) => (
                <span
                  key={f.id}
                  className="rounded bg-impact-50 px-2 py-0.5 text-impact-700 font-medium border border-impact-200"
                >
                  Filtro: {f.rotulo}
                </span>
              ))}
              {estruturaRascunho.ordenacao &&
                estruturaRascunho.ordenacao.origem !== 'original' && (
                  <span className="rounded bg-human-50 px-2 py-0.5 text-human-700 font-medium border border-human-200">
                    Ordem: {estruturaRascunho.ordenacao.rotulo}
                  </span>
                )}
            </div>
          )}

          {!ehNovoRelatorio && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label
                className={`cursor-pointer rounded-lg border p-3 text-xs transition-colors ${
                  modoGravacao === 'clonar'
                    ? 'border-human-600 bg-human-50/60 ring-1 ring-human-600'
                    : 'border-border-subtle hover:bg-surface-subtle'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="modoGravacao"
                    checked={modoGravacao === 'clonar'}
                    onChange={() => setModoGravacao('clonar')}
                    className="accent-human-600"
                  />
                  <span className="font-semibold text-ink-primary">Novo relatório (Novo OID)</span>
                </div>
                <p className="mt-1 pl-5 text-[11px] text-ink-secondary">
                  {temImpactoCompartilhado
                    ? 'Recomendado — não afeta outros relatórios.'
                    : 'Mantém o original intacto.'}
                </p>
              </label>

              <label
                className={`cursor-pointer rounded-lg border p-3 text-xs transition-colors ${
                  modoGravacao === 'atualizar'
                    ? temImpactoCompartilhado
                      ? 'border-impact-600 bg-impact-50/70 ring-1 ring-impact-600'
                      : 'border-human-600 bg-human-50/60 ring-1 ring-human-600'
                    : 'border-border-subtle hover:bg-surface-subtle'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="modoGravacao"
                    checked={modoGravacao === 'atualizar'}
                    onChange={() => setModoGravacao('atualizar')}
                    className="accent-human-600"
                  />
                  <span className="font-semibold text-ink-primary">
                    Atualizar OID {relatorio?.oid}
                  </span>
                </div>
                <p className="mt-1 pl-5 text-[11px] text-ink-secondary">
                  {temImpactoCompartilhado
                    ? `Altera os ${impacto?.dependentes.length} locais dependentes.`
                    : 'Salva por cima do relatório atual.'}
                </p>
              </label>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {(modoGravacao === 'clonar' || modoGravacao === 'criar') && (
              <div>
                <label className="block text-xs font-medium text-ink-secondary">
                  Nome do relatório
                </label>
                <input
                  type="text"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border-strong px-3 py-2 text-xs text-ink-primary focus:border-human-600 focus:outline-none"
                />
              </div>
            )}

            <div className={modoGravacao === 'atualizar' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-medium text-ink-secondary">
                Quem pode ver
              </label>
              <select
                value={visibilidade}
                onChange={(e) => setVisibilidade(e.target.value)}
                disabled={contemRestrito}
                className="mt-1 w-full rounded-lg border border-border-strong bg-panel px-3 py-2 text-xs text-ink-primary focus:border-human-600 focus:outline-none disabled:bg-rail disabled:text-ink-secondary"
              >
                {contemRestrito ? (
                  <option value="Somente Gestão (restrito)">Somente Gestão (restrito)</option>
                ) : (
                  <>
                    <option value="Operação Vendas, Gestão">Operação Vendas, Gestão</option>
                    <option value="Somente Operação Vendas">Somente Operação Vendas</option>
                    <option value="Somente Gestão">Somente Gestão</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-ink-primary">
            <input
              type="checkbox"
              checked={abrirImpressaoAposGravar}
              onChange={(e) => setAbrirImpressaoAposGravar(e.target.checked)}
              className="rounded accent-human-600"
            />
            <Printer className="h-3.5 w-3.5 text-ink-muted" />
            <span>Abrir versão para impressão após gravar</span>
          </label>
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
            onClick={() =>
              aoConfirmar({
                modo: modoGravacao,
                novoNome: novoNome.trim() || 'Novo Relatório',
                visibilidade,
                abrirImpressaoAposGravar,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-human-600 px-4 py-2 text-xs font-semibold text-white hover:bg-human-700"
          >
            <Save className="h-3.5 w-3.5" />
            {modoGravacao === 'atualizar' ? 'Confirmar gravação' : 'Gravar novo relatório'}
          </button>
        </div>
      </div>
    </div>
  )
}
