// Dados de exemplo do modo demo: dá pra navegar o app inteiro sem conta
// nem Supabase configurado. As datas são relativas a hoje, então o demo
// sempre parece "atual".
//
// Perfil: profissional com salário líquido de R$ 7.200, morando de aluguel,
// com cartão de crédito, uma reserva de emergência e um freela de vez em
// quando. São 5 meses de histórico + o mês atual. Os valores variam de mês a
// mês, mas são sorteados com semente fixa: o demo é igual a cada vez que abre.

import { toISODate } from './datas'

const PERFIL = 'p-demo'
const MESES_HISTORICO = 5

// Sorteio determinístico (mulberry32): mesma semente, mesmos valores.
function sorteador(semente) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CONTAS = [
  { id: 'c-corrente', nome: 'Conta corrente', tipo: 'comum', limite: null, icone: 'ti-building-bank', cor: '#8a8a87' },
  { id: 'c-cartao', nome: 'Cartão de crédito', tipo: 'cartao_credito', limite: 10000, icone: 'ti-credit-card', cor: '#a99cf0' },
  { id: 'c-reserva', nome: 'Reserva de emergência', tipo: 'comum', limite: null, icone: 'ti-pig-money', cor: '#7dd9a7' },
  { id: 'c-carteira', nome: 'Carteira', tipo: 'comum', limite: null, icone: 'ti-wallet', cor: '#8a8a87' },
]

const CATEGORIAS = [
  { id: 'cat-moradia', nome: 'Moradia', tipo: 'despesa', icone: 'ti-home', cor: '#ec8cb8' },
  { id: 'cat-casa', nome: 'Contas da casa', tipo: 'despesa', icone: 'ti-bolt', cor: '#86c5d8' },
  { id: 'cat-mercado', nome: 'Mercado', tipo: 'despesa', icone: 'ti-shopping-cart', cor: '#eed58f', limite_mensal: 1100 },
  { id: 'cat-delivery', nome: 'Delivery e restaurantes', tipo: 'despesa', icone: 'ti-tools-kitchen-2', cor: '#f2b08a', limite_mensal: 450 },
  { id: 'cat-transporte', nome: 'Transporte', tipo: 'despesa', icone: 'ti-car', cor: '#8b9cf2', limite_mensal: 450 },
  { id: 'cat-saude', nome: 'Saúde', tipo: 'despesa', icone: 'ti-heartbeat', cor: '#ef7a86' },
  { id: 'cat-educacao', nome: 'Educação', tipo: 'despesa', icone: 'ti-school', cor: '#7fc4b8' },
  { id: 'cat-assinaturas', nome: 'Assinaturas', tipo: 'despesa', icone: 'ti-device-tv', cor: '#a99cf0' },
  { id: 'cat-lazer', nome: 'Lazer', tipo: 'despesa', icone: 'ti-confetti', cor: '#c9a0dc', limite_mensal: 350 },
  { id: 'cat-compras', nome: 'Compras', tipo: 'despesa', icone: 'ti-shopping-bag', cor: '#b8d98f' },
  { id: 'cat-pet', nome: 'Pet', tipo: 'despesa', icone: 'ti-paw', cor: '#d9b38c' },
  { id: 'cat-cuidados', nome: 'Cuidados pessoais', tipo: 'despesa', icone: 'ti-scissors', cor: '#f5c6d6' },
  { id: 'cat-outros-d', nome: 'Outros', tipo: 'despesa', icone: 'ti-dots', cor: '#8a8a87' },
  { id: 'cat-salario', nome: 'Salário', tipo: 'receita', icone: 'ti-cash', cor: '#7dd9a7' },
  { id: 'cat-freela', nome: 'Freelance', tipo: 'receita', icone: 'ti-briefcase', cor: '#a8e6c4' },
  { id: 'cat-rendimentos', nome: 'Rendimentos', tipo: 'receita', icone: 'ti-trending-up', cor: '#6fc3a0' },
  { id: 'cat-outros-r', nome: 'Outros', tipo: 'receita', icone: 'ti-dots', cor: '#8a8a87' },
]

// Contas e assinaturas que se repetem todo mês (recorrência "fixa").
const FIXAS = [
  { id: 'rec-salario', tipo: 'receita', valor: 7200, dia: 5, conta: 'c-corrente', cat: 'cat-salario', nome: 'Salário' },
  { id: 'rec-aluguel', tipo: 'despesa', valor: 1950, dia: 5, conta: 'c-corrente', cat: 'cat-moradia', nome: 'Aluguel' },
  { id: 'rec-condominio', tipo: 'despesa', valor: 480, dia: 10, conta: 'c-corrente', cat: 'cat-moradia', nome: 'Condomínio' },
  { id: 'rec-internet', tipo: 'despesa', valor: 109.9, dia: 12, conta: 'c-corrente', cat: 'cat-casa', nome: 'Internet fibra' },
  { id: 'rec-celular', tipo: 'despesa', valor: 59.9, dia: 15, conta: 'c-corrente', cat: 'cat-casa', nome: 'Plano de celular' },
  { id: 'rec-saude', tipo: 'despesa', valor: 389, dia: 20, conta: 'c-corrente', cat: 'cat-saude', nome: 'Plano de saúde' },
  { id: 'rec-academia', tipo: 'despesa', valor: 119.9, dia: 8, conta: 'c-cartao', cat: 'cat-saude', nome: 'Academia' },
  { id: 'rec-ingles', tipo: 'despesa', valor: 290, dia: 10, conta: 'c-corrente', cat: 'cat-educacao', nome: 'Curso de inglês' },
  { id: 'rec-netflix', tipo: 'despesa', valor: 44.9, dia: 18, conta: 'c-cartao', cat: 'cat-assinaturas', nome: 'Netflix' },
  { id: 'rec-spotify', tipo: 'despesa', valor: 21.9, dia: 22, conta: 'c-cartao', cat: 'cat-assinaturas', nome: 'Spotify' },
]

// Compras parceladas no cartão. `inicio` = quantos meses atrás foi a 1ª parcela.
const PARCELADAS = [
  { id: 'rec-notebook', valor: 349.9, parcelas: 10, inicio: 3, dia: 14, cat: 'cat-compras', nome: 'Notebook' },
  { id: 'rec-tenis', valor: 166.63, parcelas: 3, inicio: 1, dia: 21, cat: 'cat-compras', nome: 'Tênis de corrida' },
]

// Freelas: meses atrás -> valor (0 = mês atual, ainda a receber).
const FREELAS = { 4: 1800, 2: 1200, 0: 900 }

export function demo() {
  const hoje = new Date()
  const diaHoje = hoje.getDate()

  // Data de `mesesAtras` meses atrás (negativo = futuro), travando o dia no
  // último dia válido do mês (dia 31 em novembro vira 30).
  const noMes = (mesesAtras, dia) => {
    const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() - mesesAtras + 1, 0).getDate()
    return toISODate(new Date(hoje.getFullYear(), hoje.getMonth() - mesesAtras, Math.min(dia, ultimoDia)))
  }
  const centavos = (v) => Math.round(v * 100) / 100

  const transacoes = []
  let seq = 0
  function add({ mes, dia, tipo, valor, conta, cat, nome, status, recorrencia_id = null, parcela_atual = null }) {
    transacoes.push({
      id: `demo-${++seq}`,
      perfil_id: PERFIL,
      tipo,
      valor: centavos(valor),
      conta_id: conta,
      categoria_id: cat,
      anotacao: nome,
      data: noMes(mes, dia),
      status,
      recorrencia_id,
      parcela_atual,
    })
  }

  // Meses passados: tudo pago. Mês atual: pago até hoje; o que vence depois
  // fica em aberto. Meses futuros: em aberto.
  // (No cartão também: o app ainda não tem "fatura" com vencimento, então uma
  // compra em aberto com data passada apareceria como vencida.)
  const pago = (tipo) => (tipo === 'receita' ? 'recebido' : 'pago')
  function statusDe(tipo, mes, dia) {
    if (mes > 0) return pago(tipo)
    if (mes < 0) return 'pendente'
    return dia <= diaHoje ? pago(tipo) : 'pendente'
  }

  // Saldos de partida (um pouco antes do histórico começar)
  const inicio = MESES_HISTORICO + 1
  add({ mes: inicio, dia: 28, tipo: 'receita', valor: 1500, conta: 'c-corrente', cat: 'cat-outros-r', nome: 'Saldo inicial', status: 'recebido' })
  add({ mes: inicio, dia: 28, tipo: 'receita', valor: 12000, conta: 'c-reserva', cat: 'cat-outros-r', nome: 'Saldo inicial', status: 'recebido' })
  add({ mes: inicio, dia: 28, tipo: 'receita', valor: 450, conta: 'c-carteira', cat: 'cat-outros-r', nome: 'Saldo inicial', status: 'recebido' })

  for (let mes = MESES_HISTORICO; mes >= 0; mes--) {
    const r = sorteador(4200 + mes * 97)
    const entre = (min, max) => min + r() * (max - min)
    const atual = mes === 0

    // Gastos do dia a dia: no mês atual, só o que já aconteceu até hoje.
    function gasto(dia, valor, conta, cat, nome) {
      if (atual && dia > diaHoje) return
      add({ mes, dia, tipo: 'despesa', valor, conta, cat, nome, status: statusDe('despesa', mes, dia) })
    }

    // Fixas
    for (const f of FIXAS) {
      add({
        mes, dia: f.dia, tipo: f.tipo, valor: f.valor, conta: f.conta, cat: f.cat, nome: f.nome,
        status: statusDe(f.tipo, mes, f.dia), recorrencia_id: f.id,
      })
    }

    // Contas de consumo (variam todo mês). A de luz do mês atual ficou
    // esquecida: aparece como vencida se o dia já passou.
    add({ mes, dia: 14, tipo: 'despesa', valor: entre(138, 205), conta: 'c-corrente', cat: 'cat-casa', nome: 'Conta de luz', status: atual ? 'pendente' : 'pago' })
    add({ mes, dia: 16, tipo: 'despesa', valor: entre(64, 92), conta: 'c-corrente', cat: 'cat-casa', nome: 'Conta de água', status: statusDe('despesa', mes, 16) })
    if (mes % 2 === 0) gasto(9, entre(108, 125), 'c-corrente', 'cat-casa', 'Botijão de gás')

    // Mercado
    gasto(6, entre(240, 360), 'c-corrente', 'cat-mercado', 'Supermercado')
    gasto(16, entre(180, 300), 'c-cartao', 'cat-mercado', 'Supermercado')
    gasto(26, entre(210, 340), 'c-corrente', 'cat-mercado', 'Supermercado')
    gasto(12, entre(38, 72), 'c-carteira', 'cat-mercado', 'Feira')

    // Delivery, padaria e restaurante
    for (const dia of [3, 9, 15, 20, 27]) gasto(dia, entre(36, 82), 'c-cartao', 'cat-delivery', 'iFood')
    for (const dia of [7, 18, 24]) gasto(dia, entre(14, 32), 'c-corrente', 'cat-delivery', 'Padaria')
    gasto(13, entre(95, 175), 'c-cartao', 'cat-delivery', 'Restaurante')

    // Transporte
    gasto(2, 150, 'c-corrente', 'cat-transporte', 'Recarga do bilhete')
    for (const dia of [4, 8, 11, 17, 21, 25, 28]) gasto(dia, entre(14, 39), 'c-cartao', 'cat-transporte', 'Uber')

    // Saúde, pet, cuidados
    gasto(19, entre(32, 118), 'c-cartao', 'cat-saude', 'Farmácia')
    gasto(9, 189.9, 'c-cartao', 'cat-pet', 'Ração')
    if (mes % 2 === 1) gasto(23, 75, 'c-corrente', 'cat-pet', 'Banho e tosa')
    gasto(13, 55, 'c-corrente', 'cat-cuidados', 'Barbeiro')

    // Lazer
    gasto(11, entre(58, 82), 'c-cartao', 'cat-lazer', 'Cinema')
    gasto(23, entre(110, 190), 'c-cartao', 'cat-lazer', 'Bar com amigos')
    if (mes === 3) gasto(27, 280, 'c-cartao', 'cat-lazer', 'Ingresso de show')

    // Compras e imprevistos
    if (mes % 2 === 0) gasto(17, entre(140, 260), 'c-cartao', 'cat-compras', 'Roupas')
    if (mes === 4) gasto(24, 120, 'c-cartao', 'cat-outros-d', 'Presente de aniversário')
    if (mes === 2) gasto(15, 350, 'c-corrente', 'cat-outros-d', 'Conserto do celular')

    // Receitas variáveis
    if (FREELAS[mes]) {
      add({ mes, dia: 25, tipo: 'receita', valor: FREELAS[mes], conta: 'c-corrente', cat: 'cat-freela', nome: 'Freela de design', status: statusDe('receita', mes, 25) })
    }
    if (!atual || diaHoje >= 28) {
      add({ mes, dia: 28, tipo: 'receita', valor: entre(108, 126), conta: 'c-reserva', cat: 'cat-rendimentos', nome: 'Rendimento da reserva', status: 'recebido' })
    }
  }

  // Parcelas: as passadas já pagas; as futuras usam o limite do cartão.
  for (const p of PARCELADAS) {
    for (let i = 0; i < p.parcelas; i++) {
      const mes = p.inicio - i
      add({
        mes, dia: p.dia, tipo: 'despesa', valor: p.valor, conta: 'c-cartao', cat: p.cat, nome: p.nome,
        status: statusDe('despesa', mes, p.dia), recorrencia_id: p.id, parcela_atual: i + 1,
      })
    }
  }

  const recorrencias = [
    ...FIXAS.map((f) => ({ id: f.id, tipo: 'fixa', valor_original: f.valor, data_inicio: noMes(MESES_HISTORICO, f.dia), numero_parcelas: null, ativa: true })),
    ...PARCELADAS.map((p) => ({ id: p.id, tipo: 'parcelada', valor_original: p.valor, data_inicio: noMes(p.inicio, p.dia), numero_parcelas: p.parcelas, ativa: true })),
  ].map((r) => ({ perfil_id: PERFIL, ...r }))

  return {
    perfil: { id: PERFIL, nome: 'Pessoal', cor: '#f5f5f3', cor_bg: '#2a2a28' },
    contas: CONTAS.map((c, ordem) => ({ perfil_id: PERFIL, ordem, ...c })),
    categorias: CATEGORIAS.map((c) => ({ perfil_id: PERFIL, ...c })),
    recorrencias,
    transacoes,
  }
}
