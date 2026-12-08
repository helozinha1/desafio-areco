import { FileSpreadsheet, Home, Lock, Plus, Trash2, Unlock } from 'lucide-react'
import { DEPENDENTES_CONSULTA, PERFIS_USUARIO } from '../dados/bancoSimulado'

export function BarraLateral({
  relatorios,
  oidRelatorioSelecionado,
  modoNovoRelatorio,
  perfilAtivo,
  aoSelecionarRelatorio,
  aoIniciarNovoRelatorio,
  aoSolicitarExclusao,
  aoTrocarPerfil,
  aoLimparSelecao,
}) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-border-subtle bg-surface-subtle select-none">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-4">
        <button
          type="button"
          onClick={aoLimparSelecao}
          className="flex items-center gap-2 text-left"
          title="Início"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-primary text-xs font-bold text-white">
            A
          </span>
          <span className="text-sm font-semibold tracking-tight text-ink-primary">
            Areco Studio
          </span>
        </button>
      </div>

      <div className="p-3 space-y-1.5">
        <button
          type="button"
          onClick={aoLimparSelecao}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            !modoNovoRelatorio && !oidRelatorioSelecionado
              ? 'bg-panel text-ink-primary shadow-2xs ring-1 ring-border-subtle font-semibold'
              : 'text-ink-secondary hover:bg-rail hover:text-ink-primary'
          }`}
        >
          <Home className="h-3.5 w-3.5" />
          Início
        </button>

        <button
          type="button"
          onClick={aoIniciarNovoRelatorio}
          className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            modoNovoRelatorio
              ? 'bg-ai-600 text-white'
              : 'bg-ink-primary text-white hover:bg-ink-primary/90'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
          Novo relatório
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
        <div>
          <div className="px-2 pb-1.5 text-[11px] font-medium text-ink-muted">
            Gestão Comercial · Rel. Avançados
          </div>

          {relatorios.length === 0 ? (
            <div className="px-2 py-4 text-xs text-ink-muted">
              Nenhum relatório salvo.
            </div>
          ) : (
            <div className="space-y-0.5">
              {relatorios.map((relatorio) => {
                const selecionado =
                  !modoNovoRelatorio && oidRelatorioSelecionado === relatorio.oid
                const qtdDependentes = (DEPENDENTES_CONSULTA[relatorio.consultaOid] ?? []).length

                return (
                  <div
                    key={relatorio.oid}
                    className={`group flex items-center gap-1 rounded-lg pr-1.5 transition-colors ${
                      selecionado
                        ? 'bg-panel text-ink-primary shadow-2xs ring-1 ring-border-subtle'
                        : 'text-ink-secondary hover:bg-rail hover:text-ink-primary'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => aoSelecionarRelatorio(relatorio.oid)}
                      className="flex flex-1 min-w-0 items-start gap-2 px-2.5 py-2 text-left"
                    >
                      <FileSpreadsheet
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          selecionado ? 'text-human-600' : 'text-ink-muted'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs leading-snug truncate ${
                            selecionado ? 'font-semibold text-ink-primary' : 'font-medium'
                          }`}
                        >
                          {relatorio.nome}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono-code text-[10px] text-ink-muted">
                          <span>OID {relatorio.oid}</span>
                          {qtdDependentes > 0 && (
                            <span className="text-impact-700 font-sans font-medium">
                              · {qtdDependentes} dep.
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(evento) => {
                        evento.stopPropagation()
                        aoSolicitarExclusao(relatorio)
                      }}
                      title={`Apagar ${relatorio.nome}`}
                      aria-label={`Apagar relatório ${relatorio.nome}`}
                      className="shrink-0 rounded-md p-1.5 text-ink-muted opacity-70 hover:bg-blocked-50 hover:text-blocked-600 hover:opacity-100 focus-visible:opacity-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </nav>

      <div className="shrink-0 border-t border-border-subtle p-3 space-y-2 bg-panel">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-primary">{perfilAtivo.usuario}</span>
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              perfilAtivo.podeAcessarRestrito ? 'text-safe-700' : 'text-impact-700'
            }`}
          >
            {perfilAtivo.podeAcessarRestrito ? (
              <>
                <Unlock className="h-3 w-3" /> Acesso total
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" /> Sem margem/custo
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-rail p-0.5">
          {PERFIS_USUARIO.map((perfil) => {
            const ativo = perfil.id === perfilAtivo.id
            return (
              <button
                key={perfil.id}
                type="button"
                onClick={() => aoTrocarPerfil(perfil.id)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  ativo
                    ? 'bg-panel text-ink-primary shadow-2xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {perfil.id === 'analista_comercial' ? 'Analista' : 'Gestor'}
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
