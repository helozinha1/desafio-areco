import { useState } from 'react'
import {
  Check,
  CheckCheck,
  FileSpreadsheet,
  Filter,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Save,
  SendHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  DEPENDENTES_CONSULTA,
  DICIONARIO_DADOS,
  DICIONARIO_POR_CODIGO,
  FILTROS_MANUAIS_OPCOES,
  SUGESTOES_RAPIDAS,
} from '../dados/bancoSimulado'
import {
  formatarDataBR,
  formatarInteiro,
  formatarMoeda,
  formatarPercentual,
  obterSaudacao,
} from '../utilitarios/formatadores'
import { EtiquetaAlteracao } from './ui/EtiquetaAlteracao'
import { EtiquetaStatus } from './ui/EtiquetaStatus'

const ROTULOS_CURTOS_TABELA = {
  nr_Pedido: 'Pedido',
  nm_Cliente: 'Cliente',
  ds_Produto: 'Produto',
  nm_Categoria: 'Linha',
  nm_Vendedor: 'Representante',
  dt_Emissao: 'Emissão',
  dt_LimiteEntrega: 'Entrega',
  QtdPedida: 'Pedida',
  QtdSaldo: 'Saldo',
  ValorTotal: 'Valor Total',
  ds_StatusEntrega: 'Situação',
  cd_HistFin: 'Hist. Fin.',
  calc_DiasAtraso: 'Atraso',
  vl_CustoUnitario: 'Custo Unit.',
  pc_MargemLucro: 'Margem',
  pc_Comissao: 'Comissão',
}

export function AreaRelatorio({
  relatorio,
  relatorios,
  modoNovoRelatorio,
  estruturaRascunho,
  previa,
  impacto,
  perfilAtivo,
  ultimoRegistroSalvo,
  exibirBarraPosAcao,
  possuiAlteracoesNaoSalvas,
  quantidadePendentesIA,
  aoSelecionarRelatorio,
  aoIniciarPorComando,
  aoAceitarColuna,
  aoRemoverColuna,
  aoAdicionarColunaManual,
  aoAceitarFiltro,
  aoRemoverFiltro,
  aoAdicionarFiltroManual,
  aoAceitarOrdenacao,
  aoRemoverOrdenacao,
  aoAceitarTodasSugestoes,
  aoDescartarRascunho,
  aoAbrirModalRevisao,
  aoAbrirImpressao,
  aoDesfazerUltimaAcao,
  aoFecharBarraPosAcao,
}) {
  const [menuColunasAberto, setMenuColunasAberto] = useState(false)
  const [menuFiltrosAberto, setMenuFiltrosAberto] = useState(false)
  const [campoFiltroCustom, setCampoFiltroCustom] = useState('ValorTotal')
  const [operadorFiltroCustom, setOperadorFiltroCustom] = useState('maior')
  const [valorFiltroCustom, setValorFiltroCustom] = useState('')
  const [comandoInicio, setComandoInicio] = useState('')

  if (!relatorio && !estruturaRascunho) {
    const primeiroNome = perfilAtivo.usuario.split(' ')[0]
    const saudacao = obterSaudacao()

    function enviarComandoInicio(evento) {
      evento.preventDefault()
      const limpo = comandoInicio.trim()
      if (!limpo) return
      aoIniciarPorComando(limpo)
      setComandoInicio('')
    }

    return (
      <main className="flex h-full flex-col bg-panel overflow-y-auto">
        {exibirBarraPosAcao && ultimoRegistroSalvo && (
          <BarraPosAcao
            registro={ultimoRegistroSalvo}
            aoImprimir={aoAbrirImpressao}
            aoDesfazer={aoDesfazerUltimaAcao}
            aoFechar={aoFecharBarraPosAcao}
            podeImprimir={false}
          />
        )}

        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-10">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-ai-600" />
            <span>
              {perfilAtivo.nome} · {perfilAtivo.grupo}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-primary">
            {saudacao}, {primeiroNome}. O que deseja fazer hoje?
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Peça um novo relatório em português ou continue de um relatório já salvo.
          </p>

          <form onSubmit={enviarComandoInicio} className="mt-6 relative">
            <input
              type="text"
              value={comandoInicio}
              onChange={(e) => setComandoInicio(e.target.value)}
              placeholder="Ex.: mostrar pedidos atrasados acima de R$ 10.000 ordenados pelo maior valor..."
              className="w-full rounded-xl border border-border-strong bg-surface-subtle py-3.5 pl-4 pr-12 text-sm text-ink-primary placeholder:text-ink-muted focus:border-ink-primary focus:bg-panel focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!comandoInicio.trim()}
              aria-label="Criar relatório com IA"
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ink-primary text-white hover:bg-ink-primary/90 disabled:bg-rail disabled:text-ink-muted transition-colors"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {SUGESTOES_RAPIDAS.map((sugestao) => (
              <button
                key={sugestao.id}
                type="button"
                onClick={() => aoIniciarPorComando(sugestao.comando)}
                className="rounded-lg border border-border-subtle bg-panel px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:bg-surface-subtle hover:text-ink-primary transition-colors"
              >
                {sugestao.comando}
              </button>
            ))}
          </div>

          {relatorios.length > 0 && (
            <div className="mt-9 pt-6 border-t border-border-subtle">
              <div className="text-xs font-semibold text-ink-secondary mb-3">
                Seus relatórios salvos
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {relatorios.slice(0, 6).map((item) => {
                  const qtdDep = (DEPENDENTES_CONSULTA[item.consultaOid] ?? []).length
                  return (
                    <button
                      key={item.oid}
                      type="button"
                      onClick={() => aoSelecionarRelatorio(item.oid)}
                      className="rounded-xl border border-border-subtle bg-surface-subtle/60 p-3.5 text-left hover:border-border-strong hover:bg-panel transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-ink-muted">
                        <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px]">
                          <FileSpreadsheet className="h-3.5 w-3.5 text-human-600" />
                          OID {item.oid}
                        </span>
                        {qtdDep > 0 && (
                          <span className="text-[10px] font-medium text-impact-700">
                            {qtdDep} dep.
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-ink-primary truncate">
                        {item.nome}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    )
  }

  const estruturaAtiva = estruturaRascunho ?? relatorio.estrutura
  const situacaoWorkspace = modoNovoRelatorio
    ? 'novo_rascunho'
    : possuiAlteracoesNaoSalvas
      ? 'rascunho'
      : 'original'

  const codigosColunasAtuais = new Set(estruturaAtiva.colunas.map((c) => c.codigoCampo))
  const camposDisponiveis = DICIONARIO_DADOS.filter(
    (c) => !codigosColunasAtuais.has(c.codigo) && (!c.restrito || perfilAtivo.podeAcessarRestrito)
  )

  const expressoesFiltrosAtuais = new Set(
    estruturaAtiva.filtros.map((f) => f.expressaoTecnica)
  )
  const filtrosPredefinidosDisponiveis = FILTROS_MANUAIS_OPCOES.filter(
    (f) =>
      !expressoesFiltrosAtuais.has(f.expressaoTecnica) &&
      (!f.restrito || perfilAtivo.podeAcessarRestrito)
  )

  const camposFiltraveis = DICIONARIO_DADOS.filter(
    (c) => !c.restrito || perfilAtivo.podeAcessarRestrito
  )

  function aplicarFiltroPersonalizado(evento) {
    evento.preventDefault()
    const campoInfo = DICIONARIO_POR_CODIGO[campoFiltroCustom]
    const valorLimpo = valorFiltroCustom.trim()
    if (!campoInfo || !valorLimpo) return

    const ehNumerico =
      campoInfo.tipo === 'moeda' ||
      campoInfo.tipo === 'numero' ||
      campoInfo.tipo === 'percentual' ||
      campoInfo.tipo === 'dias_calculados'

    const valorConvertido = ehNumerico ? Number(valorLimpo.replace(',', '.')) : valorLimpo
    if (ehNumerico && Number.isNaN(valorConvertido)) return

    const mapaSimbolo = {
      maior: '>',
      menor: '<',
      igual: '=',
      contem: '~',
    }
    const mapaTextoOperador = {
      maior: 'maior que',
      menor: 'menor que',
      igual: 'igual a',
      contem: 'contém',
    }

    const simbolo = mapaSimbolo[operadorFiltroCustom] ?? '='
    const textoOp = mapaTextoOperador[operadorFiltroCustom] ?? '='

    aoAdicionarFiltroManual({
      id: `manual-flt-${campoInfo.codigo}-${Date.now()}`,
      codigoCampo: campoInfo.codigo,
      operador: operadorFiltroCustom,
      valor: valorConvertido,
      rotulo: `${campoInfo.nomeAmigavel} ${textoOp} ${valorLimpo}`,
      expressaoTecnica: `${campoInfo.codigo} ${simbolo} ${ehNumerico ? valorConvertido : `'${valorLimpo}'`}`,
      origem: 'aceito_humano',
    })
    setValorFiltroCustom('')
    setMenuFiltrosAberto(false)
  }

  return (
    <main className="flex h-full min-w-0 flex-col bg-panel overflow-hidden">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm font-semibold text-ink-primary truncate">
            {modoNovoRelatorio ? 'Novo Relatório' : relatorio?.nome}
          </h1>
          {!modoNovoRelatorio && relatorio && (
            <span className="hidden sm:inline shrink-0 whitespace-nowrap font-mono-code text-xs text-ink-muted">
              OID {relatorio.oid}
            </span>
          )}
          <EtiquetaStatus
            situacao={situacaoWorkspace}
            quantidadePendentes={quantidadePendentesIA}
          />
          {impacto?.temImpacto && !modoNovoRelatorio && (
            <span
              title={`Consulta ${impacto.consultaOid} usada em ${impacto.dependentes.length} locais`}
              className="hidden xl:inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-impact-50 px-2 py-0.5 text-[11px] font-medium text-impact-700 border border-impact-200"
            >
              {impacto.dependentes.length} dependentes
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={aoAbrirImpressao}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-panel px-3 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle transition-colors"
            title="Visualizar versão para impressão / PDF"
          >
            <Printer className="h-3.5 w-3.5 text-ink-secondary" />
            <span className="hidden sm:inline">Imprimir</span>
          </button>

          {ultimoRegistroSalvo && (
            <button
              type="button"
              onClick={aoDesfazerUltimaAcao}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-panel px-3 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-impact-600" />
              Desfazer
            </button>
          )}

          <button
            type="button"
            disabled={(!possuiAlteracoesNaoSalvas && !modoNovoRelatorio) || quantidadePendentesIA > 0}
            onClick={aoAbrirModalRevisao}
            title={
              quantidadePendentesIA > 0
                ? 'Aceite ou remova todas as sugestões da IA antes de gravar'
                : 'Revisar alterações e gravar'
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-human-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-human-700 disabled:bg-rail disabled:text-ink-muted disabled:cursor-not-allowed transition-colors"
          >
            {quantidadePendentesIA > 0 ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Revisar e Gravar
          </button>
        </div>
      </header>

      {exibirBarraPosAcao && ultimoRegistroSalvo && (
        <BarraPosAcao
          registro={ultimoRegistroSalvo}
          aoImprimir={aoAbrirImpressao}
          aoDesfazer={aoDesfazerUltimaAcao}
          aoFechar={aoFecharBarraPosAcao}
          podeImprimir={ultimoRegistroSalvo.tipoAcao !== 'excluir'}
        />
      )}

      {quantidadePendentesIA > 0 && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-impact-200 bg-impact-50 px-5 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium text-impact-700">
            <Lock className="h-3.5 w-3.5 shrink-0 text-impact-600" />
            <span>
              Gravação bloqueada: aceite (✓) ou remova (×) {quantidadePendentesIA}{' '}
              {quantidadePendentesIA === 1 ? 'sugestão da IA' : 'sugestões da IA'} antes de salvar.
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={aoAceitarTodasSugestoes}
              className="inline-flex items-center gap-1 rounded-md bg-safe-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-safe-700"
            >
              <CheckCheck className="h-3 w-3" />
              Aceitar tudo
            </button>
            <button
              type="button"
              onClick={aoDescartarRascunho}
              className="inline-flex items-center gap-1 rounded-md border border-impact-200 bg-panel px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:text-blocked-600"
            >
              <Trash2 className="h-3 w-3" />
              Descartar
            </button>
          </div>
        </div>
      )}

      <section className="shrink-0 border-b border-border-subtle bg-surface-subtle px-5 py-2.5 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-ink-muted w-14 shrink-0">
            Colunas
          </span>
          {estruturaAtiva.colunas.map((col) => {
            const campo = DICIONARIO_POR_CODIGO[col.codigoCampo]
            return (
              <EtiquetaAlteracao
                key={col.id}
                tipo="coluna"
                rotulo={campo?.nomeAmigavel ?? col.codigoCampo}
                codigoTecnico={col.codigoCampo}
                origem={col.origem}
                restrito={campo?.restrito}
                aoAceitar={
                  col.origem === 'sugerido_ia' ? () => aoAceitarColuna(col.id) : undefined
                }
                aoRemover={
                  estruturaAtiva.colunas.length > 1
                    ? () => aoRemoverColuna(col.id)
                    : undefined
                }
              />
            )
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuColunasAberto((ant) => !ant)
                setMenuFiltrosAberto(false)
              }}
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-border-strong px-2 py-1 text-xs text-ink-secondary hover:border-ink-primary hover:text-ink-primary"
            >
              <Plus className="h-3 w-3" />
              Campo
            </button>

            {menuColunasAberto && (
              <div className="absolute left-0 top-full z-20 mt-1 w-60 rounded-lg border border-border-strong bg-panel p-1 shadow-lg">
                <div className="max-h-52 overflow-y-auto">
                  {camposDisponiveis.length === 0 ? (
                    <div className="px-2.5 py-2 text-xs text-ink-muted">
                      Todos os campos autorizados já estão ativos.
                    </div>
                  ) : (
                    camposDisponiveis.map((campo) => (
                      <button
                        key={campo.codigo}
                        type="button"
                        onClick={() => {
                          aoAdicionarColunaManual(campo.codigo)
                          setMenuColunasAberto(false)
                        }}
                        className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs hover:bg-rail"
                      >
                        <span className="text-ink-primary truncate">{campo.nomeAmigavel}</span>
                        <span className="font-mono-code text-[10px] text-ink-muted">
                          {campo.codigo}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-ink-muted w-14 shrink-0">
              Filtros
            </span>

            {estruturaAtiva.filtros.map((flt) => (
              <EtiquetaAlteracao
                key={flt.id}
                tipo="filtro"
                rotulo={flt.rotulo}
                codigoTecnico={flt.expressaoTecnica}
                origem={flt.origem}
                aoAceitar={
                  flt.origem === 'sugerido_ia' ? () => aoAceitarFiltro(flt.id) : undefined
                }
                aoRemover={() => aoRemoverFiltro(flt.id)}
              />
            ))}

            {estruturaAtiva.ordenacao && (
              <EtiquetaAlteracao
                tipo="ordenacao"
                rotulo={`Ordem: ${estruturaAtiva.ordenacao.rotulo}`}
                codigoTecnico={`${estruturaAtiva.ordenacao.codigoCampo} ${estruturaAtiva.ordenacao.direcao}`}
                origem={estruturaAtiva.ordenacao.origem}
                aoAceitar={
                  estruturaAtiva.ordenacao.origem === 'sugerido_ia'
                    ? aoAceitarOrdenacao
                    : undefined
                }
                aoRemover={aoRemoverOrdenacao}
              />
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuFiltrosAberto((ant) => !ant)
                  setMenuColunasAberto(false)
                }}
                className="inline-flex items-center gap-1 rounded-md border border-dashed border-border-strong px-2 py-1 text-xs text-ink-secondary hover:border-ink-primary hover:text-ink-primary"
              >
                <Filter className="h-3 w-3" />
                Filtro
              </button>

              {menuFiltrosAberto && (
                <div className="absolute left-0 top-full z-30 mt-1 w-80 rounded-lg border border-border-strong bg-panel p-3 shadow-xl space-y-3">
                  <div>
                    <div className="text-[11px] font-semibold text-ink-secondary mb-1.5">
                      Filtros rápidos
                    </div>
                    <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                      {filtrosPredefinidosDisponiveis.map((opcao) => (
                        <button
                          key={opcao.id}
                          type="button"
                          onClick={() => {
                            aoAdicionarFiltroManual({
                              id: `manual-${opcao.id}-${Date.now()}`,
                              codigoCampo: opcao.codigoCampo,
                              operador: opcao.operador,
                              valor: opcao.valor,
                              rotulo: opcao.rotulo,
                              expressaoTecnica: opcao.expressaoTecnica,
                              origem: 'aceito_humano',
                            })
                            setMenuFiltrosAberto(false)
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs hover:bg-rail"
                        >
                          <span className="text-ink-primary">{opcao.rotulo}</span>
                          <span className="text-[10px] text-ink-muted shrink-0">
                            {opcao.grupo}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={aplicarFiltroPersonalizado}
                    className="border-t border-border-subtle pt-2.5 space-y-2"
                  >
                    <div className="text-[11px] font-semibold text-ink-secondary">
                      Filtro personalizado
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={campoFiltroCustom}
                        onChange={(e) => setCampoFiltroCustom(e.target.value)}
                        className="rounded-md border border-border-strong bg-panel px-2 py-1.5 text-xs text-ink-primary focus:border-ink-primary focus:outline-none"
                      >
                        {camposFiltraveis.map((campo) => (
                          <option key={campo.codigo} value={campo.codigo}>
                            {campo.nomeAmigavel}
                          </option>
                        ))}
                      </select>

                      <select
                        value={operadorFiltroCustom}
                        onChange={(e) => setOperadorFiltroCustom(e.target.value)}
                        className="rounded-md border border-border-strong bg-panel px-2 py-1.5 text-xs text-ink-primary focus:border-ink-primary focus:outline-none"
                      >
                        <option value="maior">Maior que</option>
                        <option value="menor">Menor que</option>
                        <option value="igual">Igual a</option>
                        <option value="contem">Contém</option>
                      </select>
                    </div>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={valorFiltroCustom}
                        onChange={(e) => setValorFiltroCustom(e.target.value)}
                        placeholder="Valor (ex.: 15000 ou Metalúrgica)"
                        className="flex-1 min-w-0 rounded-md border border-border-strong px-2.5 py-1.5 text-xs text-ink-primary focus:border-ink-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!valorFiltroCustom.trim()}
                        className="rounded-md bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-primary/90 disabled:bg-rail disabled:text-ink-muted"
                      >
                        Aplicar
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>

          {quantidadePendentesIA === 0 && possuiAlteracoesNaoSalvas && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={aoDescartarRascunho}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-blocked-600"
              >
                <Trash2 className="h-3 w-3" />
                Descartar
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-1 min-h-0 flex-col bg-panel">
        <div className="flex-1 overflow-auto">
          {previa && previa.linhas.length > 0 ? (
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 bg-panel border-b border-border-strong">
                <tr>
                  {estruturaAtiva.colunas.map((col) => {
                    const campo = DICIONARIO_POR_CODIGO[col.codigoCampo]
                    const numerico =
                      campo?.tipo === 'moeda' ||
                      campo?.tipo === 'numero' ||
                      campo?.tipo === 'percentual' ||
                      campo?.tipo === 'dias_calculados'
                    const sugeridoIA = col.origem === 'sugerido_ia'

                    return (
                      <th
                        key={col.id}
                        title={`${campo?.nomeAmigavel ?? col.codigoCampo} (${col.codigoCampo})`}
                        className={`whitespace-nowrap px-2.5 py-2.5 text-[11px] font-semibold text-ink-secondary ${
                          numerico ? 'text-right' : 'text-left'
                        } ${sugeridoIA ? 'bg-ai-50 text-ai-700 border-b-2 border-b-ai-600' : ''}`}
                      >
                        {ROTULOS_CURTOS_TABELA[col.codigoCampo] ??
                          campo?.nomeAmigavel ??
                          col.codigoCampo}
                      </th>
                    )
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-border-subtle">
                {previa.linhas.map((linha) => (
                  <tr
                    key={linha.nr_Pedido}
                    className="hover:bg-surface-subtle transition-colors"
                  >
                    {estruturaAtiva.colunas.map((col) => {
                      const campo = DICIONARIO_POR_CODIGO[col.codigoCampo]
                      const valor = linha[col.codigoCampo]
                      const numerico =
                        campo?.tipo === 'moeda' ||
                        campo?.tipo === 'numero' ||
                        campo?.tipo === 'percentual' ||
                        campo?.tipo === 'dias_calculados'
                      const sugeridoIA = col.origem === 'sugerido_ia'

                      return (
                        <td
                          key={col.id}
                          className={`whitespace-nowrap px-2.5 py-2.5 tabular-nums ${
                            numerico ? 'text-right' : 'text-left'
                          } ${sugeridoIA ? 'bg-ai-50/40' : ''}`}
                        >
                          {renderizarCelula(col.codigoCampo, valor)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>

              <tfoot className="sticky bottom-0 z-10 border-t border-border-strong bg-surface-subtle text-xs font-semibold text-ink-primary">
                <tr>
                  {estruturaAtiva.colunas.map((col, indice) => {
                    if (indice === 0) {
                      return (
                        <td key={col.id} className="whitespace-nowrap px-2.5 py-2.5">
                          {previa.totais.totalRegistros} de {previa.totais.totalBaseRegistros}{' '}
                          pedidos
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'QtdPedida') {
                      return (
                        <td
                          key={col.id}
                          className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums"
                        >
                          {formatarInteiro(previa.totais.somaQtdPedida)}
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'QtdSaldo') {
                      return (
                        <td
                          key={col.id}
                          className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums"
                        >
                          {formatarInteiro(previa.totais.somaQtdSaldo)}
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'ValorTotal') {
                      return (
                        <td
                          key={col.id}
                          className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums"
                        >
                          {formatarMoeda(previa.totais.somaValorTotal)}
                        </td>
                      )
                    }
                    if (
                      col.codigoCampo === 'pc_MargemLucro' &&
                      previa.totais.mediaMargemLucro !== undefined
                    ) {
                      return (
                        <td
                          key={col.id}
                          className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums text-safe-700"
                        >
                          {formatarPercentual(previa.totais.mediaMargemLucro)}
                        </td>
                      )
                    }
                    if (col.codigoCampo === 'calc_DiasAtraso') {
                      return (
                        <td
                          key={col.id}
                          className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums text-blocked-700"
                        >
                          {previa.totais.totalAtrasados} atras.
                        </td>
                      )
                    }
                    return <td key={col.id} className="px-2.5 py-2.5" />
                  })}
                </tr>
              </tfoot>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center text-sm text-ink-secondary">
              Nenhum pedido encontrado para os filtros ativos.
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

function BarraPosAcao({ registro, podeImprimir, aoImprimir, aoDesfazer, aoFechar }) {
  const ehExclusao = registro.tipoAcao === 'excluir'
  return (
    <div
      className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-xs ${
        ehExclusao ? 'border-impact-200 bg-impact-50' : 'border-safe-200 bg-safe-50'
      }`}
    >
      <div
        className={`flex items-center gap-2 font-medium ${
          ehExclusao ? 'text-impact-700' : 'text-safe-700'
        }`}
      >
        {ehExclusao ? (
          <Trash2 className="h-4 w-4 text-impact-600 shrink-0" />
        ) : (
          <Check className="h-4 w-4 text-safe-600 shrink-0" />
        )}
        <span>{registro.resumo}</span>
      </div>
      <div className="flex items-center gap-2">
        {podeImprimir && (
          <button
            type="button"
            onClick={aoImprimir}
            className="inline-flex items-center gap-1.5 rounded-md bg-ink-primary px-2.5 py-1 text-xs font-semibold text-white hover:bg-ink-primary/90"
          >
            <Printer className="h-3.5 w-3.5" />
            Versão para impressão
          </button>
        )}
        <button
          type="button"
          onClick={aoDesfazer}
          className={`inline-flex items-center gap-1 rounded-md border bg-panel px-2.5 py-1 text-xs font-semibold ${
            ehExclusao
              ? 'border-impact-600/40 text-impact-700 hover:bg-impact-200/40'
              : 'border-safe-600/40 text-safe-700 hover:bg-safe-200/40'
          }`}
        >
          <RotateCcw className="h-3 w-3" />
          Desfazer
        </button>
        <button
          type="button"
          onClick={aoFechar}
          className="px-1.5 py-1 text-ink-secondary hover:text-ink-primary"
        >
          Fechar
        </button>
      </div>
    </div>
  )
}

function renderizarCelula(codigoCampo, valor) {
  if (valor === undefined || valor === null) {
    return <span className="text-ink-muted">—</span>
  }

  switch (codigoCampo) {
    case 'nr_Pedido':
    case 'cd_HistFin':
      return <span className="font-mono-code text-xs text-ink-primary">{String(valor)}</span>

    case 'nm_Cliente':
    case 'ds_Produto':
      return (
        <span
          title={String(valor)}
          className="block max-w-[150px] truncate text-ink-primary font-medium"
        >
          {String(valor)}
        </span>
      )

    case 'dt_Emissao':
    case 'dt_LimiteEntrega':
      return (
        <span className="font-mono-code text-xs text-ink-secondary">
          {formatarDataBR(String(valor))}
        </span>
      )

    case 'ValorTotal':
    case 'vl_CustoUnitario':
      return <span className="font-medium text-ink-primary">{formatarMoeda(Number(valor))}</span>

    case 'QtdPedida':
    case 'QtdSaldo':
      return (
        <span className={Number(valor) === 0 ? 'text-ink-muted' : 'text-ink-primary'}>
          {formatarInteiro(Number(valor))}
        </span>
      )

    case 'pc_MargemLucro':
    case 'pc_Comissao':
      return <span className="font-medium text-safe-700">{formatarPercentual(Number(valor))}</span>

    case 'calc_DiasAtraso': {
      const dias = Number(valor)
      if (dias <= 0) {
        return <span className="text-xs text-ink-muted">No prazo</span>
      }
      return (
        <span className="font-semibold text-blocked-600">
          {dias} {dias === 1 ? 'dia' : 'dias'}
        </span>
      )
    }

    case 'ds_StatusEntrega': {
      const texto = String(valor)
      const ponto =
        texto === 'Atrasado'
          ? 'bg-blocked-600'
          : texto === 'Entregue'
            ? 'bg-safe-600'
            : texto === 'Parcial'
              ? 'bg-impact-600'
              : 'bg-human-600'
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-primary">
          <span className={`h-1.5 w-1.5 rounded-full ${ponto}`} />
          {texto}
        </span>
      )
    }

    default:
      return <span className="text-ink-primary">{String(valor)}</span>
  }
}
