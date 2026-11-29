import { dataOcorrenciaMensal, mesesAFrente } from './datas'

// Uma recorrência 'fixa' não tem fim: mantemos sempre esse número de meses
// já gerados à frente de hoje, e completamos de novo a cada carregamento
// (ou quando o usuário navega pra um mês mais distante).
export const MESES_BUFFER_FIXA = 12

export function cutoffPadrao() {
  return mesesAFrente(MESES_BUFFER_FIXA)
}

function ocorrencia(base, recorrenciaId, data, parcela) {
  return {
    perfil_id: base.perfil_id,
    conta_id: base.conta_id,
    categoria_id: base.categoria_id ?? null,
    recorrencia_id: recorrenciaId,
    tipo: base.tipo,
    valor: base.valor,
    data,
    anotacao: base.anotacao || '',
    status: 'pendente',
    parcela_atual: parcela,
  }
}

// Ocorrências iniciais de uma recorrência nova (sem id: quem salva define).
export function gerarOcorrencias(base, { repetir, numeroParcelas, recorrenciaId }) {
  const parcelada = repetir === 'parcelada'
  const n = parcelada ? Math.max(2, numeroParcelas || 2) : MESES_BUFFER_FIXA
  return Array.from({ length: n }, (_, i) =>
    ocorrencia(base, recorrenciaId, dataOcorrenciaMensal(base.data, i), parcelada ? i + 1 : null)
  )
}

// Quantos meses separam duas datas 'YYYY-MM-DD'
function mesesEntre(inicio, fim) {
  const [a1, m1] = inicio.split('-').map(Number)
  const [a2, m2] = fim.split('-').map(Number)
  return (a2 - a1) * 12 + (m2 - m1)
}

// Ocorrências que faltam pra cada recorrência fixa ativa chegar até `cutoff`.
// A última ocorrência existente serve de modelo (assim edições do tipo
// "este e os próximos" valem também pros meses gerados depois).
export function ocorrenciasFaltantes(recorrencias, transacoes, cutoff = cutoffPadrao()) {
  const novas = []
  for (const rec of recorrencias) {
    if (rec.tipo !== 'fixa' || rec.ativa === false) continue

    let ultima = null
    for (const t of transacoes) {
      if (t.recorrencia_id === rec.id && (!ultima || t.data > ultima.data)) ultima = t
    }
    if (!ultima || ultima.data >= cutoff) continue

    // Conta pelo calendário (e não pela quantidade de ocorrências), pra não
    // duplicar mês quando alguma ocorrência avulsa foi excluída.
    let k = mesesEntre(rec.data_inicio, ultima.data) + 1
    let data = dataOcorrenciaMensal(rec.data_inicio, k)
    while (data < cutoff) {
      novas.push(ocorrencia(ultima, rec.id, data, null))
      k += 1
      data = dataOcorrenciaMensal(rec.data_inicio, k)
    }
  }
  return novas
}
