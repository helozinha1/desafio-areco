import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  History,
  SendHorizontal,
  ShieldAlert,
  Sparkles,
  UserCog,
} from 'lucide-react'
import { SUGESTOES_RAPIDAS } from '../dados/bancoSimulado'
import { PassoFerramentaAgente } from './ui/PassoFerramentaAgente'
import { PainelAuditoria } from './PainelAuditoria'

export function PainelCopiloto({
  abaAtiva,
  aoTrocarAba,
  mensagens,
  executando,
  comandoEmExecucao,
  passosAoVivo,
  registrosAuditoria,
  perfilAtivo,
  quantidadePendentesIA,
  aoEnviarComando,
  aoTrocarPerfilERetentar,
  aoAbrirModalRevisao,
}) {
  const [textoEntrada, setTextoEntrada] = useState('')
  const fimListaRef = useRef(null)

  useEffect(() => {
    if (abaAtiva === 'assistente') {
      fimListaRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [mensagens, passosAoVivo, executando, abaAtiva])

  function enviarFormulario(evento) {
    evento.preventDefault()
    const limpo = textoEntrada.trim()
    if (!limpo || executando) return
    aoEnviarComando(limpo)
    setTextoEntrada('')
  }

  return (
    <aside className="flex h-full w-full flex-col border-l border-border-subtle bg-panel">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-4">
        <div className="flex items-center gap-1 rounded-lg bg-rail p-0.5">
          <button
            type="button"
            onClick={() => aoTrocarAba('assistente')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              abaAtiva === 'assistente'
                ? 'bg-panel text-ink-primary shadow-2xs'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-ai-600" />
            Assistente
          </button>
          <button
            type="button"
            onClick={() => aoTrocarAba('auditoria')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              abaAtiva === 'auditoria'
                ? 'bg-panel text-ink-primary shadow-2xs'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Auditoria ({registrosAuditoria.length})
          </button>
        </div>

        <span
          title="O assistente não escreve nem executa SQL direto no banco"
          className="font-mono-code text-[10px] text-ink-muted"
        >
          Sem SQL
        </span>
      </div>

      {abaAtiva === 'auditoria' ? (
        <div className="flex-1 overflow-y-auto">
          <PainelAuditoria registros={registrosAuditoria} />
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {mensagens.length === 0 && !executando && (
              <div className="pt-4 space-y-3">
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Peça colunas, cálculos ou filtros em português. Você precisa aceitar as
                  sugestões antes de gravar.
                </p>
                <div className="space-y-1.5">
                  {SUGESTOES_RAPIDAS.map((sugestao) => (
                    <button
                      key={sugestao.id}
                      type="button"
                      onClick={() => aoEnviarComando(sugestao.comando)}
                      className="block w-full rounded-lg border border-border-subtle bg-surface-subtle px-3 py-2.5 text-left text-xs text-ink-primary hover:border-border-strong hover:bg-rail/60 transition-colors"
                    >
                      {sugestao.comando}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mensagens.map((item) => (
              <div key={item.id} className="space-y-2.5">
                <div className="rounded-lg bg-surface-subtle px-3 py-2 text-xs text-ink-primary border border-border-subtle">
                  <div className="flex items-center justify-between text-[10px] text-ink-muted mb-1">
                    <span>{item.perfilRemetente}</span>
                    <span className="font-mono-code">{item.horario}</span>
                  </div>
                  <p className="font-medium leading-snug">{item.comando}</p>
                </div>

                <div className="pl-1 border-l-2 border-border-subtle ml-1.5 space-y-0.5">
                  {item.resultado.ferramentas.map((ferramenta) => (
                    <PassoFerramentaAgente key={ferramenta.id} chamada={ferramenta} />
                  ))}
                </div>

                {item.resultado.status === 'bloqueado' && item.resultado.bloqueioPermissao && (
                  <div className="rounded-lg border border-blocked-200 bg-blocked-50 p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-blocked-700">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      Bloqueado para {item.resultado.bloqueioPermissao.perfilAtual.grupo}
                    </div>
                    <p className="text-ink-secondary leading-snug">
                      <strong className="text-ink-primary">
                        {item.resultado.bloqueioPermissao.camposBloqueados
                          .map((c) => c.nomeAmigavel)
                          .join(' e ')}
                      </strong>{' '}
                      exige permissão do grupo{' '}
                      <strong className="text-ink-primary">
                        {item.resultado.bloqueioPermissao.grupoExigido}
                      </strong>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        aoTrocarPerfilERetentar(
                          'gestor_comercial',
                          item.resultado.bloqueioPermissao.comandoOriginal
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-primary/90"
                    >
                      <UserCog className="h-3.5 w-3.5" />
                      Testar como Gestor Comercial
                    </button>
                  </div>
                )}

                {item.resultado.status === 'proposto' && item.resultado.impacto?.temImpacto && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-impact-200 bg-impact-50 px-3 py-2 text-xs text-impact-700">
                    <span className="flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      {item.resultado.impacto.dependentes.length} locais usam esta consulta
                    </span>
                    {quantidadePendentesIA > 0 ? (
                      <span className="text-[11px] text-impact-700/80 shrink-0">
                        Aceite antes de gravar
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={aoAbrirModalRevisao}
                        className="font-semibold underline shrink-0"
                      >
                        Revisar
                      </button>
                    )}
                  </div>
                )}

                {item.resultado.status === 'sem_correspondencia' && (
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {item.resultado.mensagemAssistente}
                  </p>
                )}
              </div>
            ))}

            {executando && (
              <div className="space-y-2">
                <div className="rounded-lg bg-surface-subtle px-3 py-2 text-xs text-ink-primary border border-border-subtle">
                  <div className="text-[10px] text-ink-muted mb-1">{perfilAtivo.nome}</div>
                  <p className="font-medium leading-snug">{comandoEmExecucao}</p>
                </div>
                <div className="pl-1 border-l-2 border-ai-200 ml-1.5 space-y-0.5">
                  {passosAoVivo.map((passo) => (
                    <PassoFerramentaAgente key={passo.id} chamada={passo} />
                  ))}
                </div>
              </div>
            )}

            <div ref={fimListaRef} />
          </div>

          <div className="shrink-0 border-t border-border-subtle p-3 space-y-2 bg-panel">
            {mensagens.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {SUGESTOES_RAPIDAS.map((sugestao) => (
                  <button
                    key={sugestao.id}
                    type="button"
                    disabled={executando}
                    onClick={() => aoEnviarComando(sugestao.comando)}
                    title={sugestao.comando}
                    className="rounded-md border border-border-subtle bg-surface-subtle px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-border-strong hover:text-ink-primary disabled:opacity-50"
                  >
                    {sugestao.etiqueta}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={enviarFormulario} className="relative">
              <textarea
                rows={2}
                value={textoEntrada}
                disabled={executando}
                onChange={(e) => setTextoEntrada(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    enviarFormulario(e)
                  }
                }}
                placeholder="Ex.: filtrar Fernanda Costa, atraso acima de 10 dias, valor abaixo de 20 mil..."
                className="w-full resize-none rounded-lg border border-border-strong bg-panel py-2 pl-3 pr-10 text-xs text-ink-primary placeholder:text-ink-muted focus:border-ink-primary focus:outline-none disabled:bg-rail"
              />
              <button
                type="submit"
                disabled={executando || !textoEntrada.trim()}
                aria-label="Enviar"
                className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-ink-primary text-white hover:bg-ink-primary/90 disabled:bg-rail disabled:text-ink-muted"
              >
                <SendHorizontal className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </>
      )}
    </aside>
  )
}
