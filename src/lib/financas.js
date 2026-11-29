// Regras de negócio puras (sem React, sem banco). As telas só chamam isso
// e cuidam da apresentação.
//
// Regras do app:
// - Toda transação nasce 'pendente' e só entra no saldo quando vira
//   'pago' (despesa) ou 'recebido' (receita).
// - Cartão de crédito não tem saldo: tem limite. O limite usado é a soma
//   das despesas ainda pendentes no cartão (pagar a parcela libera limite).

const valor = (t) => Number(t.valor) || 0

export const somar = (lista) => lista.reduce((acc, t) => acc + valor(t), 0)

export const ehCartao = (conta) => conta?.tipo === 'cartao_credito'

export function statusConsolidado(tipo) {
  return tipo === 'receita' ? 'recebido' : 'pago'
}

// 'pago' | 'recebido' | 'vencido' | 'pendente'
export function statusReal(t, hoje) {
  if (t.status !== 'pendente') return t.status
  return t.data < hoje ? 'vencido' : 'pendente'
}

export function doMes(transacoes, mesRef) {
  return transacoes.filter((t) => t.data.slice(0, 7) === mesRef)
}

// { [contaId]: { saldo, usado, disponivel } }
export function resumoContas(contas, transacoes) {
  const mapa = {}
  for (const c of contas) mapa[c.id] = { saldo: 0, usado: 0, disponivel: 0 }

  for (const t of transacoes) {
    const r = mapa[t.conta_id]
    if (!r) continue
    if (t.status === 'pendente') {
      if (t.tipo === 'despesa') r.usado += valor(t)
    } else {
      r.saldo += t.tipo === 'receita' ? valor(t) : -valor(t)
    }
  }

  for (const c of contas) {
    if (ehCartao(c)) mapa[c.id].disponivel = (Number(c.limite) || 0) - mapa[c.id].usado
  }
  return mapa
}

// Saldo total = soma das contas comuns (cartão fica de fora).
export function saldoTotal(contas, resumo) {
  return contas.filter((c) => !ehCartao(c)).reduce((acc, c) => acc + (resumo[c.id]?.saldo || 0), 0)
}

export function totaisDoMes(transacoes, mesRef) {
  const lista = doMes(transacoes, mesRef)
  const receitas = somar(lista.filter((t) => t.tipo === 'receita'))
  const despesas = somar(lista.filter((t) => t.tipo === 'despesa'))
  return { receitas, despesas, saldo: receitas - despesas }
}

// [{ categoria, valor }] em ordem decrescente
export function despesasPorCategoria(transacoes, categorias, mesRef) {
  const mapa = {}
  for (const t of doMes(transacoes, mesRef)) {
    if (t.tipo !== 'despesa') continue
    mapa[t.categoria_id] = (mapa[t.categoria_id] || 0) + valor(t)
  }
  return Object.entries(mapa)
    .map(([id, v]) => ({ categoria: categorias.find((c) => c.id === id), valor: v }))
    .filter((x) => x.categoria)
    .sort((a, b) => b.valor - a.valor)
}

// Categorias de despesa com limite mensal definido e quanto já foi usado no
// mês (pago + em aberto): [{ categoria, gasto, limite, pct }], mais usadas primeiro.
export function limitesDoMes(transacoes, categorias, mesRef) {
  const gastoPor = {}
  for (const t of doMes(transacoes, mesRef)) {
    if (t.tipo === 'despesa') gastoPor[t.categoria_id] = (gastoPor[t.categoria_id] || 0) + valor(t)
  }
  return categorias
    .filter((c) => c.tipo === 'despesa' && Number(c.limite_mensal) > 0)
    .map((c) => {
      const limite = Number(c.limite_mensal)
      const gasto = gastoPor[c.id] || 0
      return { categoria: c, gasto, limite, pct: gasto / limite }
    })
    .sort((a, b) => b.pct - a.pct)
}

// Categorias do tipo ordenadas pelas mais usadas (pra aparecerem primeiro
// no formulário); empate fica em ordem alfabética, e "Outros" vai pro fim.
export function categoriasPorUso(categorias, transacoes, tipo, ehOutros) {
  const usos = {}
  for (const t of transacoes) if (t.tipo === tipo) usos[t.categoria_id] = (usos[t.categoria_id] || 0) + 1
  return categorias
    .filter((c) => c.tipo === tipo)
    .sort((a, b) => {
      if (ehOutros(a) !== ehOutros(b)) return ehOutros(a) ? 1 : -1
      return (usos[b.id] || 0) - (usos[a.id] || 0) || a.nome.localeCompare(b.nome)
    })
}

// Meses do ano que têm movimento: [{ idx: 0..11, receita, despesa }]
export function balancoAnual(transacoes, ano) {
  const receitas = Array(12).fill(0)
  const despesas = Array(12).fill(0)
  for (const t of transacoes) {
    if (t.data.slice(0, 4) !== String(ano)) continue
    const i = Number(t.data.slice(5, 7)) - 1
    if (t.tipo === 'despesa') despesas[i] += valor(t)
    else receitas[i] += valor(t)
  }
  return receitas
    .map((receita, idx) => ({ idx, receita, despesa: despesas[idx] }))
    .filter((m) => m.receita > 0 || m.despesa > 0)
}
