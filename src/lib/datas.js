// Datas sempre no fuso local, no formato do banco ('YYYY-MM-DD').
// Evitamos toISOString() de propósito: ele converte pra UTC, e no Brasil
// (UTC-3) isso fazia o app "virar o dia/mês" às 21h.

const pad = (n) => String(n).padStart(2, '0')

export function toISODate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function hojeISO() {
  return toISODate(new Date())
}

// Mês no formato 'YYYY-MM'
export function mesAtual() {
  return hojeISO().slice(0, 7)
}

export function somarMeses(mesRef, delta) {
  const [ano, mes] = mesRef.split('-').map(Number)
  const d = new Date(ano, mes - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

// { mes: 'novembro', ano: '2026' }
export function nomeDoMes(mesRef) {
  const [mes, ano] = new Date(mesRef + '-02T12:00:00')
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    .split(' de ')
  return { mes, ano }
}

// Data da k-ésima ocorrência mensal a partir de dataInicio, travando no
// último dia válido do mês de destino (dia 31 num mês de 30 vira dia 30,
// em vez de estourar pro mês seguinte).
export function dataOcorrenciaMensal(dataInicio, k) {
  const [ano, mes, dia] = dataInicio.split('-').map(Number)
  const ultimoDia = new Date(ano, mes + k, 0).getDate()
  return toISODate(new Date(ano, mes - 1 + k, Math.min(dia, ultimoDia)))
}

export function mesesAFrente(n) {
  const hoje = new Date()
  return toISODate(new Date(hoje.getFullYear(), hoje.getMonth() + n, hoje.getDate()))
}
