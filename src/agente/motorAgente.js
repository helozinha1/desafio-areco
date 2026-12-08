import {
  DATA_REFERENCIA,
  DEPENDENTES_CONSULTA,
  DICIONARIO_DADOS,
  DICIONARIO_POR_CODIGO,
  PEDIDOS_SIMULADOS,
} from '../dados/bancoSimulado'

const REPRESENTANTES_CONHECIDOS = [
  'Fernanda Costa',
  'Marcos Oliveira',
  'Lucas Santana',
  'Patrícia Alencar',
]

const LINHAS_CONHECIDAS = [
  'Hidráulica Pesada',
  'Transmissão',
  'Componentes',
  'Bombeamento',
  'Automação',
  'Térmica',
  'Pneumática',
  'Movimentação',
  'Instrumentação',
]

function normalizarTexto(texto) {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function calcularDiferencaDias(dataRefIso, dataAlvoIso) {
  const ref = new Date(`${dataRefIso}T00:00:00`)
  const alvo = new Date(`${dataAlvoIso}T00:00:00`)
  return Math.floor((ref.getTime() - alvo.getTime()) / (1000 * 60 * 60 * 24))
}

function enriquecerPedido(pedido, perfil) {
  const atrasoBruto = calcularDiferencaDias(DATA_REFERENCIA, pedido.dt_LimiteEntrega)
  const calc_DiasAtraso = pedido.QtdSaldo > 0 && atrasoBruto > 0 ? atrasoBruto : 0

  if (!perfil.podeAcessarRestrito) {
    const copiaSegura = { ...pedido, calc_DiasAtraso }
    delete copiaSegura.vl_CustoUnitario
    delete copiaSegura.pc_MargemLucro
    delete copiaSegura.pc_Comissao
    return copiaSegura
  }

  return { ...pedido, calc_DiasAtraso }
}

function extrairNumeroMonetario(textoNorm, padraoPrefixo) {
  const regexMil = new RegExp(
    `(?:${padraoPrefixo})\\s*(?:r\\$\\s*)?(\\d+(?:[.,]\\d+)?)\\s*mil`
  )
  const matchMil = textoNorm.match(regexMil)
  if (matchMil) {
    return Number(matchMil[1].replace(',', '.')) * 1000
  }

  const regexValor = new RegExp(
    `(?:${padraoPrefixo})\\s*(?:r\\$\\s*)?(\\d{1,3}(?:\\.\\d{3})+|\\d+(?:,\\d{2})?)`
  )
  const matchValor = textoNorm.match(regexValor)
  if (matchValor) {
    const limpo = matchValor[1].replace(/\./g, '').replace(',', '.')
    const numero = Number(limpo)
    return Number.isFinite(numero) ? numero : null
  }

  return null
}

function extrairDiasAtrasoLimite(textoNorm) {
  const matchMaior = textoNorm.match(
    /(?:mais de|acima de|maior(?:es)? que|>)\s*(\d+)\s*dias?/
  )
  if (matchMaior) {
    return { operador: 'maior', valor: Number(matchMaior[1]) }
  }
  const matchMenor = textoNorm.match(
    /(?:menos de|abaixo de|menor(?:es)? que|<)\s*(\d+)\s*dias?/
  )
  if (matchMenor) {
    return { operador: 'menor', valor: Number(matchMenor[1]) }
  }
  return null
}

function extrairPercentualMargem(textoNorm) {
  const matchMaior = textoNorm.match(
    /margem[^0-9]{0,20}(?:acima de|maior(?:es)? que|>)\s*(\d+(?:[.,]\d+)?)\s*%?/
  )
  if (matchMaior) {
    return { operador: 'maior', valor: Number(matchMaior[1].replace(',', '.')) }
  }
  const matchMenor = textoNorm.match(
    /margem[^0-9]{0,20}(?:abaixo de|menor(?:es)? que|<)\s*(\d+(?:[.,]\d+)?)\s*%?/
  )
  if (matchMenor) {
    return { operador: 'menor', valor: Number(matchMenor[1].replace(',', '.')) }
  }
  return null
}

function extrairLimiteSaldo(textoNorm) {
  const matchMaior = textoNorm.match(
    /saldo[^0-9]{0,18}(?:acima de|maior(?:es)? que|>)\s*(\d+)/
  )
  if (matchMaior) {
    return { operador: 'maior', valor: Number(matchMaior[1]) }
  }
  const matchMenor = textoNorm.match(
    /saldo[^0-9]{0,18}(?:abaixo de|menor(?:es)? que|<)\s*(\d+)/
  )
  if (matchMenor) {
    return { operador: 'menor', valor: Number(matchMenor[1]) }
  }
  return null
}

export function buscar_campos(intencao, perfil) {
  const norm = normalizarTexto(intencao)
  const encontrados = new Map()

  for (const campo of DICIONARIO_DADOS) {
    const termos = [
      normalizarTexto(campo.nomeAmigavel),
      normalizarTexto(campo.codigo),
      ...campo.sinonimos.map(normalizarTexto),
    ]
    if (termos.some((termo) => termo.length >= 4 && norm.includes(termo))) {
      encontrados.set(campo.codigo, campo)
    }
  }

  if (norm.includes('atras') || norm.includes('vencid')) {
    encontrados.set('calc_DiasAtraso', DICIONARIO_POR_CODIGO.calc_DiasAtraso)
  }
  if (norm.includes('saldo') || norm.includes('pendente') || norm.includes('em aberto')) {
    encontrados.set('QtdSaldo', DICIONARIO_POR_CODIGO.QtdSaldo)
  }
  if (
    norm.includes('entregue') ||
    norm.includes('no prazo') ||
    norm.includes('parcial')
  ) {
    encontrados.set('ds_StatusEntrega', DICIONARIO_POR_CODIGO.ds_StatusEntrega)
  }
  if (
    REPRESENTANTES_CONHECIDOS.some((rep) => {
      const repNorm = normalizarTexto(rep)
      const primeiroNome = repNorm.split(' ')[0]
      return norm.includes(repNorm) || norm.includes(primeiroNome)
    })
  ) {
    encontrados.set('nm_Vendedor', DICIONARIO_POR_CODIGO.nm_Vendedor)
  }
  if (
    LINHAS_CONHECIDAS.some((linha) => {
      const linhaNorm = normalizarTexto(linha)
      const primeiraPalavra = linhaNorm.split(' ')[0]
      return norm.includes(linhaNorm) || (primeiraPalavra.length >= 6 && norm.includes(primeiraPalavra))
    })
  ) {
    encontrados.set('nm_Categoria', DICIONARIO_POR_CODIGO.nm_Categoria)
  }
  if (
    extrairNumeroMonetario(norm, 'acima de|maior(?:es)? que|superior a|>') !== null ||
    extrairNumeroMonetario(norm, 'abaixo de|menor(?:es)? que|ate|<') !== null ||
    norm.includes('maior valor') ||
    norm.includes('menor valor')
  ) {
    encontrados.set('ValorTotal', DICIONARIO_POR_CODIGO.ValorTotal)
  }

  const autorizados = []
  const bloqueados = []

  for (const campo of encontrados.values()) {
    if (campo.restrito && !perfil.podeAcessarRestrito) {
      bloqueados.push(campo)
    } else {
      autorizados.push(campo)
    }
  }

  return { autorizados, bloqueados }
}

export function propor_estrutura(rascunhoAtual, camposAutorizados, intencao) {
  const norm = normalizarTexto(intencao)
  const codigosColunasExistentes = new Set(rascunhoAtual.colunas.map((c) => c.codigoCampo))
  const expressoesFiltrosExistentes = new Set(
    rascunhoAtual.filtros.map((f) => f.expressaoTecnica)
  )

  const colunasAdicionadas = []
  const filtrosAdicionados = []
  let ordenacaoProposta = null
  const resumoMudancas = []

  const adicionarFiltroSeNovo = (filtro) => {
    if (expressoesFiltrosExistentes.has(filtro.expressaoTecnica)) return
    filtrosAdicionados.push(filtro)
    expressoesFiltrosExistentes.add(filtro.expressaoTecnica)
    resumoMudancas.push(`Filtro: ${filtro.rotulo}`)
  }

  const adicionarColunaSeNova = (codigoCampo) => {
    if (codigosColunasExistentes.has(codigoCampo)) return
    const campo = DICIONARIO_POR_CODIGO[codigoCampo]
    if (!campo) return
    colunasAdicionadas.push({
      id: `ia-col-${codigoCampo}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      codigoCampo,
      origem: 'sugerido_ia',
    })
    codigosColunasExistentes.add(codigoCampo)
    resumoMudancas.push(`Coluna: ${campo.nomeAmigavel} (${codigoCampo})`)
  }

  const querAdicionarColuna =
    norm.includes('adicionar') ||
    norm.includes('incluir') ||
    norm.includes('coluna') ||
    norm.includes('exibir') ||
    norm.includes('criar') ||
    norm.includes('novo') ||
    norm.includes('mostrar')

  const limiteValorMaior = extrairNumeroMonetario(
    norm,
    'acima de|maior(?:es)? que|superior a|>'
  )
  const limiteValorMenor = extrairNumeroMonetario(
    norm,
    'abaixo de|menor(?:es)? que|ate|<'
  )
  const limiteDias = extrairDiasAtrasoLimite(norm)
  const limiteMargem = extrairPercentualMargem(norm)
  const limiteSaldo = extrairLimiteSaldo(norm)

  for (const campo of camposAutorizados) {
    if (codigosColunasExistentes.has(campo.codigo)) continue
    const apenasGatilhoFiltro =
      (campo.codigo === 'ValorTotal' &&
        !norm.includes('coluna') &&
        (limiteValorMaior !== null || limiteValorMenor !== null)) ||
      (campo.codigo === 'ds_StatusEntrega' && !norm.includes('coluna'))

    if (querAdicionarColuna && !apenasGatilhoFiltro) {
      adicionarColunaSeNova(campo.codigo)
    }
  }

  if (norm.includes('sem saldo') || norm.includes('saldo zero') || norm.includes('saldo igual a 0')) {
    adicionarFiltroSeNovo({
      id: `ia-flt-semsaldo-${Date.now()}`,
      codigoCampo: 'QtdSaldo',
      operador: 'igual',
      valor: 0,
      rotulo: 'Sem saldo pendente',
      expressaoTecnica: 'QtdSaldo = 0',
      origem: 'sugerido_ia',
    })
  } else if (limiteSaldo !== null) {
    adicionarFiltroSeNovo({
      id: `ia-flt-saldonum-${Date.now()}`,
      codigoCampo: 'QtdSaldo',
      operador: limiteSaldo.operador,
      valor: limiteSaldo.valor,
      rotulo:
        limiteSaldo.operador === 'maior'
          ? `Saldo Pendente > ${limiteSaldo.valor}`
          : `Saldo Pendente < ${limiteSaldo.valor}`,
      expressaoTecnica: `QtdSaldo ${limiteSaldo.operador === 'maior' ? '>' : '<'} ${limiteSaldo.valor}`,
      origem: 'sugerido_ia',
    })
  } else if (
    (norm.includes('filtrar') ||
      norm.includes('apenas') ||
      norm.includes('somente') ||
      norm.includes('so ')) &&
    (norm.includes('saldo pendente') || norm.includes('pendente') || norm.includes('em aberto'))
  ) {
    adicionarFiltroSeNovo({
      id: `ia-flt-saldo-${Date.now()}`,
      codigoCampo: 'QtdSaldo',
      operador: 'maior',
      valor: 0,
      rotulo: 'Saldo Pendente maior que 0',
      expressaoTecnica: 'QtdSaldo > 0',
      origem: 'sugerido_ia',
    })
  }

  if (limiteDias !== null) {
    adicionarColunaSeNova('calc_DiasAtraso')
    adicionarFiltroSeNovo({
      id: `ia-flt-dias-${Date.now()}`,
      codigoCampo: 'calc_DiasAtraso',
      operador: limiteDias.operador,
      valor: limiteDias.valor,
      rotulo:
        limiteDias.operador === 'maior'
          ? `Atraso acima de ${limiteDias.valor} dias`
          : `Atraso abaixo de ${limiteDias.valor} dias`,
      expressaoTecnica: `calc_DiasAtraso ${limiteDias.operador === 'maior' ? '>' : '<'} ${limiteDias.valor}`,
      origem: 'sugerido_ia',
    })
  } else if (
    (norm.includes('apenas') ||
      norm.includes('somente') ||
      norm.includes('filtrar') ||
      norm.includes('mostrar')) &&
    (norm.includes('atrasad') || norm.includes('vencid'))
  ) {
    adicionarFiltroSeNovo({
      id: `ia-flt-atraso-${Date.now()}`,
      codigoCampo: 'calc_DiasAtraso',
      operador: 'maior',
      valor: 0,
      rotulo: 'Pedidos em atraso',
      expressaoTecnica: 'calc_DiasAtraso > 0',
      origem: 'sugerido_ia',
    })
  }

  if (norm.includes('entregue')) {
    adicionarFiltroSeNovo({
      id: `ia-flt-entregue-${Date.now()}`,
      codigoCampo: 'ds_StatusEntrega',
      operador: 'igual',
      valor: 'Entregue',
      rotulo: 'Situação: Entregue',
      expressaoTecnica: "ds_StatusEntrega = 'Entregue'",
      origem: 'sugerido_ia',
    })
  }
  if (norm.includes('no prazo')) {
    adicionarFiltroSeNovo({
      id: `ia-flt-noprazo-${Date.now()}`,
      codigoCampo: 'ds_StatusEntrega',
      operador: 'igual',
      valor: 'No Prazo',
      rotulo: 'Situação: No Prazo',
      expressaoTecnica: "ds_StatusEntrega = 'No Prazo'",
      origem: 'sugerido_ia',
    })
  }
  if (norm.includes('parcial')) {
    adicionarFiltroSeNovo({
      id: `ia-flt-parcial-${Date.now()}`,
      codigoCampo: 'ds_StatusEntrega',
      operador: 'igual',
      valor: 'Parcial',
      rotulo: 'Situação: Parcial',
      expressaoTecnica: "ds_StatusEntrega = 'Parcial'",
      origem: 'sugerido_ia',
    })
  }

  if (limiteValorMaior !== null && limiteDias === null && limiteMargem === null && limiteSaldo === null) {
    const valorFormatado = limiteValorMaior.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    })
    adicionarFiltroSeNovo({
      id: `ia-flt-valormaior-${Date.now()}`,
      codigoCampo: 'ValorTotal',
      operador: 'maior',
      valor: limiteValorMaior,
      rotulo: `Valor acima de ${valorFormatado}`,
      expressaoTecnica: `ValorTotal > ${limiteValorMaior}`,
      origem: 'sugerido_ia',
    })
  }

  if (limiteValorMenor !== null && limiteDias === null && limiteMargem === null && limiteSaldo === null) {
    const valorFormatado = limiteValorMenor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    })
    adicionarFiltroSeNovo({
      id: `ia-flt-valormenor-${Date.now()}`,
      codigoCampo: 'ValorTotal',
      operador: 'menor',
      valor: limiteValorMenor,
      rotulo: `Valor abaixo de ${valorFormatado}`,
      expressaoTecnica: `ValorTotal < ${limiteValorMenor}`,
      origem: 'sugerido_ia',
    })
  }

  if (limiteMargem !== null) {
    adicionarColunaSeNova('pc_MargemLucro')
    adicionarFiltroSeNovo({
      id: `ia-flt-margem-${Date.now()}`,
      codigoCampo: 'pc_MargemLucro',
      operador: limiteMargem.operador,
      valor: limiteMargem.valor,
      rotulo:
        limiteMargem.operador === 'maior'
          ? `Margem acima de ${limiteMargem.valor}%`
          : `Margem abaixo de ${limiteMargem.valor}%`,
      expressaoTecnica: `pc_MargemLucro ${limiteMargem.operador === 'maior' ? '>' : '<'} ${limiteMargem.valor}`,
      origem: 'sugerido_ia',
    })
  }

  for (const rep of REPRESENTANTES_CONHECIDOS) {
    const repNorm = normalizarTexto(rep)
    const primeiroNome = repNorm.split(' ')[0]
    if (norm.includes(repNorm) || norm.includes(primeiroNome)) {
      adicionarColunaSeNova('nm_Vendedor')
      adicionarFiltroSeNovo({
        id: `ia-flt-rep-${primeiroNome}-${Date.now()}`,
        codigoCampo: 'nm_Vendedor',
        operador: 'igual',
        valor: rep,
        rotulo: `Representante: ${rep}`,
        expressaoTecnica: `nm_Vendedor = '${rep}'`,
        origem: 'sugerido_ia',
      })
    }
  }

  for (const linha of LINHAS_CONHECIDAS) {
    const linhaNorm = normalizarTexto(linha)
    const primeiraPalavra = linhaNorm.split(' ')[0]
    if (
      norm.includes(linhaNorm) ||
      (primeiraPalavra.length >= 6 && norm.includes(primeiraPalavra))
    ) {
      adicionarColunaSeNova('nm_Categoria')
      adicionarFiltroSeNovo({
        id: `ia-flt-linha-${primeiraPalavra}-${Date.now()}`,
        codigoCampo: 'nm_Categoria',
        operador: 'igual',
        valor: linha,
        rotulo: `Linha: ${linha}`,
        expressaoTecnica: `nm_Categoria = '${linha}'`,
        origem: 'sugerido_ia',
      })
    }
  }

  const matchCliente = norm.match(/cliente\s+([a-z0-9]{3,20})/)
  if (matchCliente) {
    const termoCliente = matchCliente[1]
    adicionarFiltroSeNovo({
      id: `ia-flt-cliente-${termoCliente}-${Date.now()}`,
      codigoCampo: 'nm_Cliente',
      operador: 'contem',
      valor: termoCliente,
      rotulo: `Cliente contém "${termoCliente}"`,
      expressaoTecnica: `nm_Cliente ~ '${termoCliente}'`,
      origem: 'sugerido_ia',
    })
  }

  if (
    norm.includes('ordenad') ||
    norm.includes('ordenar') ||
    norm.includes('maior valor') ||
    norm.includes('menor valor')
  ) {
    if (norm.includes('maior valor') || (norm.includes('valor') && norm.includes('desc'))) {
      ordenacaoProposta = {
        codigoCampo: 'ValorTotal',
        direcao: 'desc',
        rotulo: 'Valor Total (maior primeiro)',
        origem: 'sugerido_ia',
      }
      resumoMudancas.push('Ordenação: Valor Total (maior para menor)')
    } else if (norm.includes('menor valor')) {
      ordenacaoProposta = {
        codigoCampo: 'ValorTotal',
        direcao: 'asc',
        rotulo: 'Valor Total (menor primeiro)',
        origem: 'sugerido_ia',
      }
      resumoMudancas.push('Ordenação: Valor Total (menor para maior)')
    } else if (norm.includes('atraso')) {
      ordenacaoProposta = {
        codigoCampo: 'calc_DiasAtraso',
        direcao: 'desc',
        rotulo: 'Dias de Atraso (mais críticos)',
        origem: 'sugerido_ia',
      }
      resumoMudancas.push('Ordenação: maior atraso primeiro')
    } else if (norm.includes('data') || norm.includes('entrega') || norm.includes('prazo')) {
      ordenacaoProposta = {
        codigoCampo: 'dt_LimiteEntrega',
        direcao: 'asc',
        rotulo: 'Data Limite (mais próxima)',
        origem: 'sugerido_ia',
      }
      resumoMudancas.push('Ordenação: Data Limite mais urgente')
    }
  }

  const proximaEstrutura = {
    colunas: [...rascunhoAtual.colunas, ...colunasAdicionadas],
    filtros: [...rascunhoAtual.filtros, ...filtrosAdicionados],
    ordenacao: ordenacaoProposta ?? rascunhoAtual.ordenacao,
  }

  return {
    proximaEstrutura,
    alteracoes: {
      colunasAdicionadas,
      filtrosAdicionados,
      ordenacaoProposta,
      resumoMudancas,
    },
  }
}

export function checar_impacto(consultaOid) {
  const dependentes = DEPENDENTES_CONSULTA[consultaOid] ?? []
  const temImpacto = dependentes.length > 0

  return {
    consultaOid,
    dependentes,
    temImpacto,
    nivelRisco: temImpacto ? 'alto' : 'baixo',
  }
}

export function gerar_previa(estrutura, perfil) {
  const enriquecidos = PEDIDOS_SIMULADOS.map((pedido) => enriquecerPedido(pedido, perfil))

  const filtrados = enriquecidos.filter((linha) => {
    return estrutura.filtros.every((filtro) => {
      const valorAtual = linha[filtro.codigoCampo]
      if (valorAtual === undefined || valorAtual === null) return false

      if (typeof valorAtual === 'number' && typeof filtro.valor === 'number') {
        if (filtro.operador === 'maior') return valorAtual > filtro.valor
        if (filtro.operador === 'maior_igual') return valorAtual >= filtro.valor
        if (filtro.operador === 'menor') return valorAtual < filtro.valor
        if (filtro.operador === 'igual') return valorAtual === filtro.valor
        if (filtro.operador === 'diferente') return valorAtual !== filtro.valor
      }

      const textoAtual = normalizarTexto(valorAtual)
      const textoComparado = normalizarTexto(filtro.valor)
      if (filtro.operador === 'contem') return textoAtual.includes(textoComparado)
      if (filtro.operador === 'igual') return textoAtual === textoComparado
      if (filtro.operador === 'diferente') return textoAtual !== textoComparado
      return true
    })
  })

  const ordenados = [...filtrados]
  if (estrutura.ordenacao) {
    const { codigoCampo, direcao } = estrutura.ordenacao
    ordenados.sort((a, b) => {
      const va = a[codigoCampo]
      const vb = b[codigoCampo]
      if (va === undefined || vb === undefined) return 0
      if (typeof va === 'number' && typeof vb === 'number') {
        return direcao === 'asc' ? va - vb : vb - va
      }
      return direcao === 'asc'
        ? String(va).localeCompare(String(vb), 'pt-BR')
        : String(vb).localeCompare(String(va), 'pt-BR')
    })
  }

  const somaQtdPedida = ordenados.reduce((acc, r) => acc + r.QtdPedida, 0)
  const somaQtdSaldo = ordenados.reduce((acc, r) => acc + r.QtdSaldo, 0)
  const somaValorTotal = ordenados.reduce((acc, r) => acc + r.ValorTotal, 0)
  const totalAtrasados = ordenados.filter((r) => (r.calc_DiasAtraso ?? 0) > 0).length

  let mediaMargemLucro
  if (perfil.podeAcessarRestrito && ordenados.length > 0) {
    const margens = ordenados
      .map((r) => r.pc_MargemLucro)
      .filter((v) => typeof v === 'number')
    if (margens.length > 0) {
      mediaMargemLucro = margens.reduce((a, b) => a + b, 0) / margens.length
    }
  }

  return {
    linhas: ordenados,
    totais: {
      totalRegistros: ordenados.length,
      totalBaseRegistros: enriquecidos.length,
      somaQtdPedida,
      somaQtdSaldo,
      somaValorTotal,
      mediaMargemLucro,
      totalAtrasados,
    },
    dataReferencia: DATA_REFERENCIA,
  }
}

export function montarEstruturaInicial() {
  return {
    colunas: [
      { id: 'novo-col-1', codigoCampo: 'nr_Pedido', origem: 'sugerido_ia' },
      { id: 'novo-col-2', codigoCampo: 'nm_Cliente', origem: 'sugerido_ia' },
      { id: 'novo-col-3', codigoCampo: 'dt_LimiteEntrega', origem: 'sugerido_ia' },
      { id: 'novo-col-4', codigoCampo: 'QtdSaldo', origem: 'sugerido_ia' },
      { id: 'novo-col-5', codigoCampo: 'ValorTotal', origem: 'sugerido_ia' },
    ],
    filtros: [],
    ordenacao: null,
  }
}

export function executarCopilotoGovernado({
  comando,
  estruturaAtual,
  consultaOid,
  perfil,
}) {
  const ferramentas = []

  const { autorizados, bloqueados } = buscar_campos(comando, perfil)

  if (bloqueados.length > 0) {
    const grupoExigido = bloqueados[0].grupoExigido ?? 'Gestão'
    ferramentas.push({
      id: 'ferramenta-1',
      nomeFerramenta: 'buscar_campos',
      rotulo: 'Dicionário bloqueado',
      status: 'bloqueado',
      detalhe: `Barrado (${perfil.grupo}): ${bloqueados
        .map((f) => `${f.nomeAmigavel} (${f.codigo})`)
        .join(', ')}`,
      duracaoMs: 220,
    })

    return {
      status: 'bloqueado',
      comando,
      ferramentas,
      bloqueioPermissao: {
        camposBloqueados: bloqueados,
        grupoExigido,
        perfilAtual: perfil,
        comandoOriginal: comando,
      },
      mensagemAssistente: `Acesso bloqueado para o perfil ${perfil.nome}.`,
    }
  }

  ferramentas.push({
    id: 'ferramenta-1',
    nomeFerramenta: 'buscar_campos',
    rotulo: 'Dicionário autorizado',
    status: 'sucesso',
    detalhe:
      autorizados.length > 0
        ? autorizados.map((f) => `${f.nomeAmigavel} (${f.codigo})`).join(', ')
        : 'Estrutura atual validada',
    duracaoMs: 200,
  })

  const { proximaEstrutura, alteracoes } = propor_estrutura(
    estruturaAtual,
    autorizados,
    comando
  )
  const teveAlteracao =
    alteracoes.colunasAdicionadas.length > 0 ||
    alteracoes.filtrosAdicionados.length > 0 ||
    alteracoes.ordenacaoProposta !== null

  if (!teveAlteracao) {
    ferramentas.push({
      id: 'ferramenta-2',
      nomeFerramenta: 'propor_estrutura',
      rotulo: 'Sem novas mudanças',
      status: 'alerta',
      detalhe: 'Nenhum novo campo ou filtro identificado.',
      duracaoMs: 170,
    })

    return {
      status: 'sem_correspondencia',
      comando,
      ferramentas,
      mensagemAssistente:
        'Tente pedir uma coluna (ex.: Dias de Atraso, Representante) ou filtro (ex.: Fernanda Costa, linha Automação, atraso acima de 10 dias, valor abaixo de R$ 20.000).',
    }
  }

  ferramentas.push({
    id: 'ferramenta-2',
    nomeFerramenta: 'propor_estrutura',
    rotulo: 'Rascunho montado',
    status: 'sucesso',
    detalhe: `${alteracoes.colunasAdicionadas.length} coluna(s), ${alteracoes.filtrosAdicionados.length} filtro(s)${
      alteracoes.ordenacaoProposta ? ', 1 ordenação' : ''
    }.`,
    duracaoMs: 260,
  })

  const impacto = checar_impacto(consultaOid)
  ferramentas.push({
    id: 'ferramenta-3',
    nomeFerramenta: 'checar_impacto',
    rotulo: impacto.temImpacto ? 'Locais dependentes encontrados' : 'Sem impacto compartilhado',
    status: impacto.temImpacto ? 'alerta' : 'sucesso',
    detalhe: impacto.temImpacto
      ? `Consulta ${consultaOid} usada em ${impacto.dependentes.length} locais.`
      : `Consulta ${consultaOid} sem dependentes.`,
    duracaoMs: 230,
  })

  const previa = gerar_previa(proximaEstrutura, perfil)
  ferramentas.push({
    id: 'ferramenta-4',
    nomeFerramenta: 'gerar_previa',
    rotulo: 'Prévia atualizada',
    status: 'sucesso',
    detalhe: `${previa.totais.totalRegistros} de ${previa.totais.totalBaseRegistros} pedidos exibidos.`,
    duracaoMs: 280,
  })

  return {
    status: 'proposto',
    comando,
    ferramentas,
    estruturaProposta: proximaEstrutura,
    alteracoes,
    impacto,
    previa,
    mensagemAssistente: 'Rascunho pronto para aprovação humana.',
  }
}
