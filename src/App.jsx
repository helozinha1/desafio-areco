import { useMemo, useState } from 'react'
import { FolderTree, Sparkles, Table2 } from 'lucide-react'
import {
  DICIONARIO_POR_CODIGO,
  PERFIS_USUARIO,
  RELATORIOS_INICIAIS,
} from './dados/bancoSimulado'
import {
  checar_impacto,
  executarCopilotoGovernado,
  gerar_previa,
  montarEstruturaInicial,
} from './agente/motorAgente'
import { formatarHoraAtual, incrementarVersao } from './utilitarios/formatadores'
import { BarraLateral } from './componentes/BarraLateral'
import { AreaRelatorio } from './componentes/AreaRelatorio'
import { PainelCopiloto } from './componentes/PainelCopiloto'
import { ModalImpacto } from './componentes/ModalImpacto'
import { ModalImpressao } from './componentes/ModalImpressao'
import { ModalExcluirRelatorio } from './componentes/ModalExcluirRelatorio'

function clonarEstrutura(estrutura) {
  return {
    colunas: estrutura.colunas.map((c) => ({ ...c })),
    filtros: estrutura.filtros.map((f) => ({ ...f })),
    ordenacao: estrutura.ordenacao ? { ...estrutura.ordenacao } : null,
  }
}

function normalizarComoOriginal(estrutura) {
  return {
    colunas: estrutura.colunas.map((c) => ({ ...c, origem: 'original' })),
    filtros: estrutura.filtros.map((f) => ({ ...f, origem: 'original' })),
    ordenacao: estrutura.ordenacao ? { ...estrutura.ordenacao, origem: 'original' } : null,
  }
}

function removerCamposRestritos(estrutura, podeAcessarRestrito) {
  if (podeAcessarRestrito) return estrutura
  return {
    colunas: estrutura.colunas.filter((c) => !DICIONARIO_POR_CODIGO[c.codigoCampo]?.restrito),
    filtros: estrutura.filtros.filter((f) => !DICIONARIO_POR_CODIGO[f.codigoCampo]?.restrito),
    ordenacao:
      estrutura.ordenacao && DICIONARIO_POR_CODIGO[estrutura.ordenacao.codigoCampo]?.restrito
        ? null
        : estrutura.ordenacao,
  }
}

function aguardar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms))
}

export function App() {
  const [relatorios, setRelatorios] = useState(RELATORIOS_INICIAIS)
  const [oidSelecionado, setOidSelecionado] = useState(null)
  const [modoNovoRelatorio, setModoNovoRelatorio] = useState(false)
  const [idPerfilAtivo, setIdPerfilAtivo] = useState('analista_comercial')

  const [estruturaRascunho, setEstruturaRascunho] = useState(null)
  const [mensagens, setMensagens] = useState([])
  const [executando, setExecutando] = useState(false)
  const [comandoEmExecucao, setComandoEmExecucao] = useState('')
  const [passosAoVivo, setPassosAoVivo] = useState([])

  const [abaDireita, setAbaDireita] = useState('assistente')
  const [painelMobile, setPainelMobile] = useState('dados')

  const [modalRevisaoAberto, setModalRevisaoAberto] = useState(false)
  const [modalImpressaoAberto, setModalImpressaoAberto] = useState(false)
  const [relatorioParaExcluir, setRelatorioParaExcluir] = useState(null)
  const [ultimoRegistroSalvo, setUltimoRegistroSalvo] = useState(null)
  const [exibirBarraPosAcao, setExibirBarraPosAcao] = useState(false)
  const [contadorProximoOid, setContadorProximoOid] = useState(30201)

  const [registrosAuditoria, setRegistrosAuditoria] = useState([
    {
      id: 'auditoria-inicial-1',
      horario: '08/12 11:50:12',
      tipo: 'relatorio_salvo',
      ator: 'Ricardo Mendes',
      grupoPerfil: 'Gestão',
      oidRelatorio: '30143',
      nomeRelatorio: 'Carteira de Pedidos',
      titulo: 'Relatório publicado em produção',
      detalhe: 'Consulta OID 00000030093 vinculada a 3 locais dependentes.',
      gravidade: 'info',
    },
  ])

  const perfilAtivo = useMemo(
    () => PERFIS_USUARIO.find((p) => p.id === idPerfilAtivo) ?? PERFIS_USUARIO[0],
    [idPerfilAtivo]
  )

  const relatorioSelecionado = useMemo(
    () => relatorios.find((r) => r.oid === oidSelecionado) ?? null,
    [relatorios, oidSelecionado]
  )

  const estruturaEfetiva = useMemo(() => {
    const bruta =
      estruturaRascunho ?? (modoNovoRelatorio ? null : relatorioSelecionado?.estrutura ?? null)
    if (!bruta) return null
    return removerCamposRestritos(bruta, perfilAtivo.podeAcessarRestrito)
  }, [estruturaRascunho, modoNovoRelatorio, relatorioSelecionado, perfilAtivo.podeAcessarRestrito])

  const impactoAtual = useMemo(() => {
    if (modoNovoRelatorio || !relatorioSelecionado) return null
    return checar_impacto(relatorioSelecionado.consultaOid)
  }, [modoNovoRelatorio, relatorioSelecionado])

  const previaAoVivo = useMemo(() => {
    if (!estruturaEfetiva) return null
    return gerar_previa(estruturaEfetiva, perfilAtivo)
  }, [estruturaEfetiva, perfilAtivo])

  const possuiAlteracoesNaoSalvas = estruturaRascunho !== null

  const quantidadePendentesIA = useMemo(() => {
    if (!estruturaEfetiva) return 0
    let total = 0
    total += estruturaEfetiva.colunas.filter((c) => c.origem === 'sugerido_ia').length
    total += estruturaEfetiva.filtros.filter((f) => f.origem === 'sugerido_ia').length
    if (estruturaEfetiva.ordenacao?.origem === 'sugerido_ia') total += 1
    return total
  }, [estruturaEfetiva])

  function registrarAuditoria(entrada) {
    setRegistrosAuditoria((ant) => [
      {
        ...entrada,
        id: `auditoria-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        horario: formatarHoraAtual(),
      },
      ...ant,
    ])
  }

  function selecionarRelatorio(oid) {
    setModoNovoRelatorio(false)
    setOidSelecionado(oid)
    setEstruturaRascunho(null)
    setPainelMobile('dados')
  }

  function limparSelecao() {
    setModoNovoRelatorio(false)
    setOidSelecionado(null)
    setEstruturaRascunho(null)
    setMensagens([])
    setPainelMobile('dados')
  }

  function iniciarNovoRelatorio() {
    setModoNovoRelatorio(true)
    setOidSelecionado(null)
    setEstruturaRascunho(null)
    setMensagens([])
    setAbaDireita('assistente')
    setPainelMobile('dados')
  }

  function trocarPerfil(idPerfil) {
    if (idPerfil === idPerfilAtivo) return
    const proximoPerfil = PERFIS_USUARIO.find((p) => p.id === idPerfil)
    if (!proximoPerfil) return

    setIdPerfilAtivo(idPerfil)

    if (!proximoPerfil.podeAcessarRestrito && estruturaRascunho) {
      setEstruturaRascunho(removerCamposRestritos(estruturaRascunho, false))
    }

    registrarAuditoria({
      tipo: 'troca_perfil',
      ator: proximoPerfil.usuario,
      grupoPerfil: proximoPerfil.grupo,
      oidRelatorio: relatorioSelecionado?.oid,
      nomeRelatorio: relatorioSelecionado?.nome,
      titulo: `Perfil alterado para ${proximoPerfil.nome}`,
      detalhe: proximoPerfil.podeAcessarRestrito
        ? 'Acesso liberado para margem, custo e comissão.'
        : 'Campos restritos bloqueados (Operação Vendas).',
      gravidade: 'info',
    })
  }

  async function executarComandoCopiloto(comando, perfilSobrescrito, forcarNovo) {
    if (executando) return
    const perfilUso = perfilSobrescrito ?? perfilAtivo
    const criandoNovo = forcarNovo ?? (modoNovoRelatorio || !relatorioSelecionado)

    if (criandoNovo && !modoNovoRelatorio) {
      setModoNovoRelatorio(true)
      setOidSelecionado(null)
    }

    const estruturaBase =
      estruturaRascunho ??
      (criandoNovo ? montarEstruturaInicial() : clonarEstrutura(relatorioSelecionado.estrutura))

    const consultaOid = criandoNovo ? 'NOVA_CONSULTA' : relatorioSelecionado.consultaOid

    setAbaDireita('assistente')
    setPainelMobile('assistente')
    setExecutando(true)
    setComandoEmExecucao(comando)

    const resultado = executarCopilotoGovernado({
      comando,
      estruturaAtual: estruturaBase,
      consultaOid,
      perfil: perfilUso,
    })

    setPassosAoVivo([
      {
        id: 'vivo-1',
        nomeFerramenta: 'buscar_campos',
        rotulo: 'Consultando Dicionário...',
        status: 'executando',
        detalhe: `verificando permissões (${perfilUso.grupo})...`,
      },
      {
        id: 'vivo-2',
        nomeFerramenta: 'propor_estrutura',
        rotulo: 'Aguardando',
        status: 'pendente',
        detalhe: '',
      },
      {
        id: 'vivo-3',
        nomeFerramenta: 'checar_impacto',
        rotulo: 'Aguardando',
        status: 'pendente',
        detalhe: '',
      },
      {
        id: 'vivo-4',
        nomeFerramenta: 'gerar_previa',
        rotulo: 'Aguardando',
        status: 'pendente',
        detalhe: '',
      },
    ])
    await aguardar(280)

    if (resultado.status === 'bloqueado') {
      setPassosAoVivo([resultado.ferramentas[0]])
      await aguardar(160)
      setExecutando(false)
      setPassosAoVivo([])
      setMensagens((ant) => [
        ...ant,
        {
          id: `msg-${Date.now()}`,
          comando,
          perfilRemetente: perfilUso.nome,
          horario: formatarHoraAtual(),
          resultado,
        },
      ])

      registrarAuditoria({
        tipo: 'permissao_bloqueada',
        ator: perfilUso.usuario,
        grupoPerfil: perfilUso.grupo,
        oidRelatorio: relatorioSelecionado?.oid,
        nomeRelatorio: relatorioSelecionado?.nome ?? 'Novo Relatório',
        titulo: `Bloqueado: ${resultado.bloqueioPermissao.camposBloqueados
          .map((c) => c.codigo)
          .join(', ')}`,
        detalhe: `Exige grupo ${resultado.bloqueioPermissao.grupoExigido}.`,
        gravidade: 'erro',
      })
      return
    }

    setPassosAoVivo((ant) => [
      resultado.ferramentas[0],
      {
        ...ant[1],
        status: 'executando',
        detalhe: 'montando colunas e filtros...',
      },
      ant[2],
      ant[3],
    ])
    await aguardar(280)

    if (resultado.status === 'sem_correspondencia') {
      setPassosAoVivo([resultado.ferramentas[0], resultado.ferramentas[1]])
      await aguardar(140)
      setExecutando(false)
      setPassosAoVivo([])
      setMensagens((ant) => [
        ...ant,
        {
          id: `msg-${Date.now()}`,
          comando,
          perfilRemetente: perfilUso.nome,
          horario: formatarHoraAtual(),
          resultado,
        },
      ])
      return
    }

    setPassosAoVivo((ant) => [
      resultado.ferramentas[0],
      resultado.ferramentas[1],
      {
        ...ant[2],
        status: 'executando',
        detalhe: 'verificando dependentes...',
      },
      ant[3],
    ])
    await aguardar(280)

    setPassosAoVivo([
      resultado.ferramentas[0],
      resultado.ferramentas[1],
      resultado.ferramentas[2],
      {
        id: 'vivo-4',
        nomeFerramenta: 'gerar_previa',
        rotulo: 'Gerando prévia...',
        status: 'executando',
        detalhe: 'atualizando tabela...',
      },
    ])
    await aguardar(260)

    setExecutando(false)
    setPassosAoVivo([])

    if (resultado.estruturaProposta) {
      setEstruturaRascunho(resultado.estruturaProposta)
    }

    setMensagens((ant) => [
      ...ant,
      {
        id: `msg-${Date.now()}`,
        comando,
        perfilRemetente: perfilUso.nome,
        horario: formatarHoraAtual(),
        resultado,
      },
    ])

    registrarAuditoria({
      tipo: 'proposta_ia',
      ator: perfilUso.usuario,
      grupoPerfil: perfilUso.grupo,
      oidRelatorio: criandoNovo ? 'NOVO' : relatorioSelecionado?.oid,
      nomeRelatorio: criandoNovo ? 'Novo Relatório' : relatorioSelecionado?.nome,
      titulo: 'Proposta gerada pelo Assistente',
      detalhe: resultado.alteracoes?.resumoMudancas.join('; ') || comando,
      gravidade: resultado.impacto?.temImpacto ? 'alerta' : 'ia',
    })
  }

  function trocarPerfilERetentar(idPerfil, comando) {
    const proximoPerfil = PERFIS_USUARIO.find((p) => p.id === idPerfil)
    if (!proximoPerfil) return
    setIdPerfilAtivo(idPerfil)
    registrarAuditoria({
      tipo: 'troca_perfil',
      ator: proximoPerfil.usuario,
      grupoPerfil: proximoPerfil.grupo,
      oidRelatorio: relatorioSelecionado?.oid,
      nomeRelatorio: relatorioSelecionado?.nome,
      titulo: `Troca rápida para ${proximoPerfil.nome}`,
      detalhe: 'Reexecutando pedido com acesso ao grupo Gestão.',
      gravidade: 'info',
    })
    executarComandoCopiloto(comando, proximoPerfil)
  }

  function obterBaseRascunho() {
    if (estruturaRascunho) return clonarEstrutura(estruturaRascunho)
    if (relatorioSelecionado) return clonarEstrutura(relatorioSelecionado.estrutura)
    return null
  }

  function aceitarColuna(idColuna) {
    const base = obterBaseRascunho()
    if (!base) return
    const alvo = base.colunas.find((c) => c.id === idColuna)
    base.colunas = base.colunas.map((c) =>
      c.id === idColuna ? { ...c, origem: 'aceito_humano' } : c
    )
    setEstruturaRascunho(base)
    if (alvo) {
      registrarAuditoria({
        tipo: 'decisao_humana',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: relatorioSelecionado?.oid,
        titulo: `Coluna aceita: ${DICIONARIO_POR_CODIGO[alvo.codigoCampo]?.nomeAmigavel ?? alvo.codigoCampo}`,
        detalhe: alvo.codigoCampo,
        gravidade: 'info',
      })
    }
  }

  function removerColuna(idColuna) {
    const base = obterBaseRascunho()
    if (!base || base.colunas.length <= 1) return
    const alvo = base.colunas.find((c) => c.id === idColuna)
    base.colunas = base.colunas.filter((c) => c.id !== idColuna)
    setEstruturaRascunho(base)
    if (alvo) {
      registrarAuditoria({
        tipo: 'decisao_humana',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: relatorioSelecionado?.oid,
        titulo: `Coluna removida: ${DICIONARIO_POR_CODIGO[alvo.codigoCampo]?.nomeAmigavel ?? alvo.codigoCampo}`,
        detalhe: alvo.codigoCampo,
        gravidade: 'info',
      })
    }
  }

  function adicionarColunaManual(codigoCampo) {
    const base = obterBaseRascunho()
    if (!base) return
    if (base.colunas.some((c) => c.codigoCampo === codigoCampo)) return
    base.colunas.push({
      id: `manual-col-${codigoCampo}-${Date.now()}`,
      codigoCampo,
      origem: 'aceito_humano',
    })
    setEstruturaRascunho(base)
  }

  function aceitarFiltro(idFiltro) {
    const base = obterBaseRascunho()
    if (!base) return
    base.filtros = base.filtros.map((f) =>
      f.id === idFiltro ? { ...f, origem: 'aceito_humano' } : f
    )
    setEstruturaRascunho(base)
  }

  function removerFiltro(idFiltro) {
    const base = obterBaseRascunho()
    if (!base) return
    base.filtros = base.filtros.filter((f) => f.id !== idFiltro)
    setEstruturaRascunho(base)
  }

  function adicionarFiltroManual(novoFiltro) {
    const base = obterBaseRascunho()
    if (!base) return
    if (base.filtros.some((f) => f.expressaoTecnica === novoFiltro.expressaoTecnica)) return
    base.filtros.push(novoFiltro)
    setEstruturaRascunho(base)
    registrarAuditoria({
      tipo: 'decisao_humana',
      ator: perfilAtivo.usuario,
      grupoPerfil: perfilAtivo.grupo,
      oidRelatorio: relatorioSelecionado?.oid,
      titulo: `Filtro adicionado: ${novoFiltro.rotulo}`,
      detalhe: novoFiltro.expressaoTecnica,
      gravidade: 'info',
    })
  }

  function aceitarOrdenacao() {
    const base = obterBaseRascunho()
    if (!base || !base.ordenacao) return
    base.ordenacao = { ...base.ordenacao, origem: 'aceito_humano' }
    setEstruturaRascunho(base)
  }

  function removerOrdenacao() {
    const base = obterBaseRascunho()
    if (!base || !base.ordenacao) return
    base.ordenacao = null
    setEstruturaRascunho(base)
  }

  function aceitarTodasSugestoes() {
    if (!estruturaEfetiva) return
    setEstruturaRascunho({
      colunas: estruturaEfetiva.colunas.map((c) =>
        c.origem === 'sugerido_ia' ? { ...c, origem: 'aceito_humano' } : c
      ),
      filtros: estruturaEfetiva.filtros.map((f) =>
        f.origem === 'sugerido_ia' ? { ...f, origem: 'aceito_humano' } : f
      ),
      ordenacao:
        estruturaEfetiva.ordenacao?.origem === 'sugerido_ia'
          ? { ...estruturaEfetiva.ordenacao, origem: 'aceito_humano' }
          : estruturaEfetiva.ordenacao,
    })
  }

  function descartarRascunho() {
    setEstruturaRascunho(null)
    if (modoNovoRelatorio) {
      setModoNovoRelatorio(false)
      setOidSelecionado(relatorios[0]?.oid ?? null)
    }
  }

  function abrirModalRevisao() {
    if (quantidadePendentesIA > 0) return
    setModalRevisaoAberto(true)
  }

  function confirmarGravacao({ modo, novoNome, visibilidade, abrirImpressaoAposGravar }) {
    if (!estruturaEfetiva || quantidadePendentesIA > 0) return
    const estruturaConfirmada = normalizarComoOriginal(estruturaEfetiva)
    const horarioAtual = formatarHoraAtual()

    if (modo === 'atualizar' && relatorioSelecionado) {
      const copiaAnterior = {
        ...relatorioSelecionado,
        estrutura: clonarEstrutura(relatorioSelecionado.estrutura),
      }
      const proximaVersao = incrementarVersao(relatorioSelecionado.versao)
      const relatorioAtualizado = {
        ...relatorioSelecionado,
        versao: proximaVersao,
        visibilidade,
        atualizadoEm: horarioAtual,
        atualizadoPor: perfilAtivo.usuario,
        estrutura: estruturaConfirmada,
      }

      setRelatorios((ant) =>
        ant.map((r) => (r.oid === relatorioSelecionado.oid ? relatorioAtualizado : r))
      )
      setEstruturaRascunho(null)
      setModalRevisaoAberto(false)

      setUltimoRegistroSalvo({
        oidRelatorio: relatorioSelecionado.oid,
        tipoAcao: 'atualizar',
        relatorioAnterior: copiaAnterior,
        salvoEm: horarioAtual,
        resumo: `OID ${relatorioSelecionado.oid} atualizado`,
      })
      setExibirBarraPosAcao(true)

      registrarAuditoria({
        tipo: 'relatorio_salvo',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: relatorioSelecionado.oid,
        nomeRelatorio: relatorioSelecionado.nome,
        titulo: `Relatório OID ${relatorioSelecionado.oid} gravado`,
        detalhe: `Visibilidade: ${visibilidade}.`,
        gravidade: 'sucesso',
      })

      if (abrirImpressaoAposGravar) {
        setModalImpressaoAberto(true)
      }
      return
    }

    const novoOid = String(contadorProximoOid)
    const novaConsultaOid = String(contadorProximoOid).padStart(11, '0')
    setContadorProximoOid((n) => n + 1)

    const referenciaAnterior = relatorioSelecionado
      ? { ...relatorioSelecionado, estrutura: clonarEstrutura(relatorioSelecionado.estrutura) }
      : undefined

    const relatorioCriado = {
      oid: novoOid,
      nome: novoNome,
      caminhoModulo: ['Gestão Comercial', 'Administração de Vendas', 'Rel. Avançados'],
      consultaOid: novaConsultaOid,
      versao: '00000001',
      descricao: `Relatório salvo por ${perfilAtivo.usuario}.`,
      atualizadoEm: horarioAtual,
      atualizadoPor: perfilAtivo.usuario,
      visibilidade,
      estrutura: estruturaConfirmada,
    }

    setRelatorios((ant) => [relatorioCriado, ...ant])
    setModoNovoRelatorio(false)
    setOidSelecionado(novoOid)
    setEstruturaRascunho(null)
    setModalRevisaoAberto(false)

    setUltimoRegistroSalvo({
      oidRelatorio: referenciaAnterior?.oid ?? novoOid,
      tipoAcao: modo === 'clonar' ? 'clonar' : 'criar',
      relatorioAnterior: referenciaAnterior,
      oidCriado: novoOid,
      salvoEm: horarioAtual,
      resumo: `Novo relatório gravado · OID ${novoOid}`,
    })
    setExibirBarraPosAcao(true)

    registrarAuditoria({
      tipo: 'relatorio_criado',
      ator: perfilAtivo.usuario,
      grupoPerfil: perfilAtivo.grupo,
      oidRelatorio: novoOid,
      nomeRelatorio: novoNome,
      titulo: `Novo OID ${novoOid} criado`,
      detalhe: `Consulta isolada ${novaConsultaOid} · ${visibilidade}.`,
      gravidade: 'sucesso',
    })

    if (abrirImpressaoAposGravar) {
      setModalImpressaoAberto(true)
    }
  }

  function confirmarExclusaoRelatorio(alvo) {
    const indice = relatorios.findIndex((r) => r.oid === alvo.oid)
    const restantes = relatorios.filter((r) => r.oid !== alvo.oid)
    const horarioAtual = formatarHoraAtual()

    setRelatorios(restantes)
    setRelatorioParaExcluir(null)

    if (oidSelecionado === alvo.oid) {
      setOidSelecionado(restantes[0]?.oid ?? null)
      setEstruturaRascunho(null)
    }

    setUltimoRegistroSalvo({
      oidRelatorio: alvo.oid,
      tipoAcao: 'excluir',
      relatorioAnterior: {
        ...alvo,
        estrutura: clonarEstrutura(alvo.estrutura),
      },
      indiceAnterior: indice >= 0 ? indice : 0,
      salvoEm: horarioAtual,
      resumo: `Relatório "${alvo.nome}" (OID ${alvo.oid}) apagado`,
    })
    setExibirBarraPosAcao(true)

    registrarAuditoria({
      tipo: 'relatorio_excluido',
      ator: perfilAtivo.usuario,
      grupoPerfil: perfilAtivo.grupo,
      oidRelatorio: alvo.oid,
      nomeRelatorio: alvo.nome,
      titulo: `Relatório apagado (OID ${alvo.oid})`,
      detalhe: `"${alvo.nome}" removido da lista de relatórios.`,
      gravidade: 'alerta',
    })
  }

  function desfazerUltimaAcao() {
    if (!ultimoRegistroSalvo) return

    if (ultimoRegistroSalvo.tipoAcao === 'excluir' && ultimoRegistroSalvo.relatorioAnterior) {
      const restaurado = ultimoRegistroSalvo.relatorioAnterior
      const posicao = ultimoRegistroSalvo.indiceAnterior ?? 0
      setRelatorios((ant) => {
        if (ant.some((r) => r.oid === restaurado.oid)) return ant
        const proximo = [...ant]
        proximo.splice(Math.min(posicao, proximo.length), 0, restaurado)
        return proximo
      })
      setModoNovoRelatorio(false)
      setOidSelecionado(restaurado.oid)
      setEstruturaRascunho(null)

      registrarAuditoria({
        tipo: 'rollback',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: restaurado.oid,
        nomeRelatorio: restaurado.nome,
        titulo: `Relatório restaurado (OID ${restaurado.oid})`,
        detalhe: `Exclusão desfeita para "${restaurado.nome}".`,
        gravidade: 'alerta',
      })
    } else if (
      ultimoRegistroSalvo.tipoAcao === 'atualizar' &&
      ultimoRegistroSalvo.relatorioAnterior
    ) {
      const restaurado = ultimoRegistroSalvo.relatorioAnterior
      setRelatorios((ant) => ant.map((r) => (r.oid === restaurado.oid ? restaurado : r)))
      setOidSelecionado(restaurado.oid)
      setEstruturaRascunho(null)

      registrarAuditoria({
        tipo: 'rollback',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: restaurado.oid,
        nomeRelatorio: restaurado.nome,
        titulo: `Rollback executado (OID ${restaurado.oid})`,
        detalhe: `Alteração revertida no OID ${restaurado.oid}.`,
        gravidade: 'alerta',
      })
    } else if (ultimoRegistroSalvo.oidCriado) {
      const oidRemovido = ultimoRegistroSalvo.oidCriado
      setRelatorios((ant) => ant.filter((r) => r.oid !== oidRemovido))
      setOidSelecionado(ultimoRegistroSalvo.relatorioAnterior?.oid ?? RELATORIOS_INICIAIS[0].oid)
      setModoNovoRelatorio(false)
      setEstruturaRascunho(null)

      registrarAuditoria({
        tipo: 'rollback',
        ator: perfilAtivo.usuario,
        grupoPerfil: perfilAtivo.grupo,
        oidRelatorio: oidRemovido,
        titulo: `Rollback · OID ${oidRemovido} removido`,
        detalhe: 'Relatório anterior restaurado.',
        gravidade: 'alerta',
      })
    }

    setModalImpressaoAberto(false)
    setUltimoRegistroSalvo(null)
    setExibirBarraPosAcao(false)
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-panel text-ink-primary">
      <div className="flex shrink-0 items-center justify-between border-b border-border-subtle bg-panel px-3 py-2 lg:hidden">
        <span className="text-xs font-semibold text-ink-primary">Areco Studio</span>
        <div className="inline-flex rounded-lg bg-rail p-0.5">
          <button
            type="button"
            onClick={() => setPainelMobile('relatorios')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              painelMobile === 'relatorios'
                ? 'bg-panel text-ink-primary shadow-2xs'
                : 'text-ink-secondary'
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" />
            Relatórios
          </button>
          <button
            type="button"
            onClick={() => setPainelMobile('dados')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              painelMobile === 'dados'
                ? 'bg-panel text-ink-primary shadow-2xs'
                : 'text-ink-secondary'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            Dados
          </button>
          <button
            type="button"
            onClick={() => setPainelMobile('assistente')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              painelMobile === 'assistente'
                ? 'bg-panel text-ink-primary shadow-2xs'
                : 'text-ink-secondary'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Assistente
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div
          className={`${
            painelMobile === 'relatorios' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-[232px] lg:shrink-0 h-full`}
        >
          <BarraLateral
            relatorios={relatorios}
            oidRelatorioSelecionado={oidSelecionado}
            modoNovoRelatorio={modoNovoRelatorio}
            perfilAtivo={perfilAtivo}
            aoSelecionarRelatorio={selecionarRelatorio}
            aoIniciarNovoRelatorio={iniciarNovoRelatorio}
            aoSolicitarExclusao={(rel) => setRelatorioParaExcluir(rel)}
            aoTrocarPerfil={trocarPerfil}
            aoLimparSelecao={limparSelecao}
          />
        </div>

        <div
          className={`${
            painelMobile === 'dados' ? 'flex w-full' : 'hidden'
          } lg:flex lg:flex-1 min-w-0 h-full`}
        >
          <div className="w-full h-full min-w-0">
            <AreaRelatorio
              relatorio={relatorioSelecionado}
              relatorios={relatorios}
              modoNovoRelatorio={modoNovoRelatorio}
              estruturaRascunho={estruturaEfetiva}
              previa={previaAoVivo}
              impacto={impactoAtual}
              perfilAtivo={perfilAtivo}
              ultimoRegistroSalvo={ultimoRegistroSalvo}
              exibirBarraPosAcao={exibirBarraPosAcao}
              possuiAlteracoesNaoSalvas={possuiAlteracoesNaoSalvas}
              quantidadePendentesIA={quantidadePendentesIA}
              aoSelecionarRelatorio={selecionarRelatorio}
              aoIniciarPorComando={(cmd) => executarComandoCopiloto(cmd, undefined, true)}
              aoAceitarColuna={aceitarColuna}
              aoRemoverColuna={removerColuna}
              aoAdicionarColunaManual={adicionarColunaManual}
              aoAceitarFiltro={aceitarFiltro}
              aoRemoverFiltro={removerFiltro}
              aoAdicionarFiltroManual={adicionarFiltroManual}
              aoAceitarOrdenacao={aceitarOrdenacao}
              aoRemoverOrdenacao={removerOrdenacao}
              aoAceitarTodasSugestoes={aceitarTodasSugestoes}
              aoDescartarRascunho={descartarRascunho}
              aoAbrirModalRevisao={abrirModalRevisao}
              aoAbrirImpressao={() => setModalImpressaoAberto(true)}
              aoDesfazerUltimaAcao={desfazerUltimaAcao}
              aoFecharBarraPosAcao={() => setExibirBarraPosAcao(false)}
            />
          </div>
        </div>

        <div
          className={`${
            painelMobile === 'assistente' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-[340px] lg:shrink-0 h-full`}
        >
          <PainelCopiloto
            abaAtiva={abaDireita}
            aoTrocarAba={setAbaDireita}
            mensagens={mensagens}
            executando={executando}
            comandoEmExecucao={comandoEmExecucao}
            passosAoVivo={passosAoVivo}
            registrosAuditoria={registrosAuditoria}
            perfilAtivo={perfilAtivo}
            quantidadePendentesIA={quantidadePendentesIA}
            aoEnviarComando={(cmd) => executarComandoCopiloto(cmd)}
            aoTrocarPerfilERetentar={trocarPerfilERetentar}
            aoAbrirModalRevisao={abrirModalRevisao}
          />
        </div>
      </div>

      {estruturaEfetiva && (
        <ModalImpacto
          aberto={modalRevisaoAberto}
          ehNovoRelatorio={modoNovoRelatorio}
          relatorio={relatorioSelecionado}
          estruturaRascunho={estruturaEfetiva}
          impacto={impactoAtual}
          perfilAtivo={perfilAtivo}
          aoFechar={() => setModalRevisaoAberto(false)}
          aoConfirmar={confirmarGravacao}
        />
      )}

      {estruturaEfetiva && previaAoVivo && (
        <ModalImpressao
          aberto={modalImpressaoAberto}
          relatorio={relatorioSelecionado}
          estrutura={estruturaEfetiva}
          previa={previaAoVivo}
          perfilAtivo={perfilAtivo}
          aoFechar={() => setModalImpressaoAberto(false)}
        />
      )}

      <ModalExcluirRelatorio
        relatorio={relatorioParaExcluir}
        aoFechar={() => setRelatorioParaExcluir(null)}
        aoConfirmar={confirmarExclusaoRelatorio}
      />
    </div>
  )
}

export default App
