export function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatarInteiro(valor) {
  return Number(valor).toLocaleString('pt-BR')
}

export function formatarPercentual(valor) {
  return `${Number(valor).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`
}

export function formatarDataBR(dataIso) {
  const partes = String(dataIso).split('-')
  if (partes.length !== 3) return dataIso
  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

export function formatarHoraAtual() {
  const agora = new Date()
  const dia = String(agora.getDate()).padStart(2, '0')
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const horas = String(agora.getHours()).padStart(2, '0')
  const minutos = String(agora.getMinutes()).padStart(2, '0')
  const segundos = String(agora.getSeconds()).padStart(2, '0')
  return `${dia}/${mes} ${horas}:${minutos}:${segundos}`
}

export function incrementarVersao(versao) {
  const numero = parseInt(versao, 10)
  if (Number.isNaN(numero)) return '00000001'
  return String(numero + 1).padStart(versao.length, '0')
}

export function obterSaudacao() {
  const hora = new Date().getHours()
  if (hora >= 5 && hora < 12) return 'Bom dia'
  if (hora >= 12 && hora < 18) return 'Boa tarde'
  return 'Boa noite'
}
