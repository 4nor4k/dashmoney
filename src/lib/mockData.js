// Dados de exemplo do modo demo: dá pra navegar o app inteiro sem conta
// nem Supabase configurado. As datas são relativas a hoje, então o demo
// sempre parece "atual". O histórico é realista: receita cobre despesa.

import { toISODate } from './datas'

const PERFIL = 'p-demo'

export function demo() {
  const hoje = new Date()
  const diasAPartirDeHoje = (n) => toISODate(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n))
  const noMes = (mesesAtras, dia) => toISODate(new Date(hoje.getFullYear(), hoje.getMonth() - mesesAtras, dia))

  const perfil = { id: PERFIL, nome: 'Pessoal', cor: '#f5f5f3', cor_bg: '#2a2a28' }

  const contas = [
    { id: 'c-carteira', nome: 'Carteira', tipo: 'comum', limite: null, icone: 'ti-wallet', cor: '#8a8a87', ordem: 0 },
    { id: 'c-corrente', nome: 'Conta corrente', tipo: 'comum', limite: null, icone: 'ti-building-bank', cor: '#8a8a87', ordem: 1 },
    { id: 'c-poupanca', nome: 'Poupança', tipo: 'comum', limite: null, icone: 'ti-pig-money', cor: '#8a8a87', ordem: 2 },
    { id: 'c-cartao', nome: 'Cartão Nubank', tipo: 'cartao_credito', limite: 2000, icone: 'ti-credit-card', cor: '#c084e0', ordem: 3 },
  ].map((c) => ({ perfil_id: PERFIL, ...c }))

  const categorias = [
    { id: 'cat-moradia', nome: 'Moradia', tipo: 'despesa', icone: 'ti-home', cor: '#ff8a3d' },
    { id: 'cat-assinaturas', nome: 'Assinaturas', tipo: 'despesa', icone: 'ti-device-laptop', cor: '#c96a2e' },
    { id: 'cat-eletronicos', nome: 'Eletrônicos', tipo: 'despesa', icone: 'ti-device-gamepad-2', cor: '#7a4a25' },
    { id: 'cat-alimentacao', nome: 'Alimentação', tipo: 'despesa', icone: 'ti-shopping-cart', cor: '#d9b56a', limite_mensal: 600 },
    { id: 'cat-transporte', nome: 'Transporte', tipo: 'despesa', icone: 'ti-car', cor: '#6ab8d9', limite_mensal: 250 },
    { id: 'cat-lazer', nome: 'Lazer', tipo: 'despesa', icone: 'ti-movie', cor: '#c084e0', limite_mensal: 200 },
    { id: 'cat-outros-d', nome: 'Outros', tipo: 'despesa', icone: 'ti-dots', cor: '#8a8a87' },
    { id: 'cat-renda', nome: 'Renda', tipo: 'receita', icone: 'ti-cash', cor: '#4fce7a' },
    { id: 'cat-extra', nome: 'Renda extra', tipo: 'receita', icone: 'ti-briefcase', cor: '#7fd88f' },
    { id: 'cat-rendimento', nome: 'Rendimento', tipo: 'receita', icone: 'ti-trending-up', cor: '#4fce7a' },
    { id: 'cat-outros-r', nome: 'Outros', tipo: 'receita', icone: 'ti-dots', cor: '#8a8a87' },
  ].map((c) => ({ perfil_id: PERFIL, ...c }))

  const recorrencias = [
    { id: 'rec-aluguel', tipo: 'fixa', valor_original: 1200, data_inicio: noMes(5, 5), numero_parcelas: null, ativa: true },
    { id: 'rec-fone', tipo: 'parcelada', valor_original: 100, data_inicio: noMes(2, 12), numero_parcelas: 10, ativa: true },
  ].map((r) => ({ perfil_id: PERFIL, ...r }))

  // Meses passados (5 a 1 meses atrás), tudo já consolidado.
  const historico = [
    { mes: 5, salario: 4200, alimentacao: 380, transporte: 180, lazer: 0, extra: 0, poupanca: 200 },
    { mes: 4, salario: 4200, alimentacao: 420, transporte: 210, lazer: 150, extra: 600, poupanca: 250 },
    { mes: 3, salario: 4200, alimentacao: 510, transporte: 190, lazer: 0, extra: 0, poupanca: 200 },
    { mes: 2, salario: 4300, alimentacao: 340, transporte: 220, lazer: 220, extra: 900, poupanca: 300 },
    { mes: 1, salario: 4300, alimentacao: 460, transporte: 175, lazer: 90, extra: 0, poupanca: 250 },
  ]

  const passadas = historico.flatMap((m, i) => {
    const linhas = [
      { id: `h-sal-${i}`, categoria_id: 'cat-renda', conta_id: 'c-corrente', tipo: 'receita', valor: m.salario, dia: 1, anotacao: 'Salário' },
      { id: `h-alu-${i}`, categoria_id: 'cat-moradia', conta_id: 'c-corrente', tipo: 'despesa', valor: 1200, dia: 5, anotacao: 'Aluguel', recorrencia_id: 'rec-aluguel' },
      { id: `h-ali-${i}`, categoria_id: 'cat-alimentacao', conta_id: 'c-corrente', tipo: 'despesa', valor: m.alimentacao, dia: 17, anotacao: 'Mercado' },
      { id: `h-tra-${i}`, categoria_id: 'cat-transporte', conta_id: 'c-corrente', tipo: 'despesa', valor: m.transporte, dia: 10, anotacao: 'Combustível' },
      { id: `h-ass-${i}`, categoria_id: 'cat-assinaturas', conta_id: 'c-corrente', tipo: 'despesa', valor: 120, dia: 8, anotacao: 'Internet + streaming' },
      { id: `h-pou-${i}`, categoria_id: 'cat-rendimento', conta_id: 'c-poupanca', tipo: 'receita', valor: m.poupanca, dia: 28, anotacao: 'Rendimento' },
    ]
    if (m.lazer) linhas.push({ id: `h-laz-${i}`, categoria_id: 'cat-lazer', conta_id: 'c-corrente', tipo: 'despesa', valor: m.lazer, dia: 22, anotacao: 'Cinema' })
    if (m.extra) linhas.push({ id: `h-ext-${i}`, categoria_id: 'cat-extra', conta_id: 'c-corrente', tipo: 'receita', valor: m.extra, dia: 20, anotacao: 'Freelance' })
    return linhas.map(({ dia, ...t }) => ({
      status: t.tipo === 'receita' ? 'recebido' : 'pago',
      ...t,
      data: noMes(m.mes, dia),
    }))
  })

  // Mês atual: parte já paga/recebida, parte pendente.
  const atuais = [
    { id: 't-sal', categoria_id: 'cat-renda', conta_id: 'c-corrente', tipo: 'receita', valor: 4300, data: noMes(0, 1), anotacao: 'Salário', status: 'recebido' },
    { id: 't-ali', categoria_id: 'cat-alimentacao', conta_id: 'c-corrente', tipo: 'despesa', valor: 260, data: diasAPartirDeHoje(-6), anotacao: 'Mercado', status: 'pago' },
    { id: 't-saq', categoria_id: 'cat-outros-r', conta_id: 'c-carteira', tipo: 'receita', valor: 200, data: noMes(0, 2), anotacao: 'Saque', status: 'recebido' },
    { id: 't-caf', categoria_id: 'cat-alimentacao', conta_id: 'c-carteira', tipo: 'despesa', valor: 18, data: diasAPartirDeHoje(-1), anotacao: 'Padaria', status: 'pago' },
    { id: 't-pou', categoria_id: 'cat-rendimento', conta_id: 'c-poupanca', tipo: 'receita', valor: 260, data: diasAPartirDeHoje(-3), anotacao: 'Rendimento', status: 'recebido' },
    { id: 't-alu', categoria_id: 'cat-moradia', conta_id: 'c-corrente', tipo: 'despesa', valor: 1200, data: noMes(0, 5), anotacao: 'Aluguel', status: 'pendente', recorrencia_id: 'rec-aluguel' },
    { id: 't-ass', categoria_id: 'cat-assinaturas', conta_id: 'c-corrente', tipo: 'despesa', valor: 120, data: diasAPartirDeHoje(3), anotacao: 'Internet + streaming', status: 'pendente' },
    { id: 't-fon', categoria_id: 'cat-eletronicos', conta_id: 'c-cartao', tipo: 'despesa', valor: 100, data: diasAPartirDeHoje(5), anotacao: 'Fone bluetooth', status: 'pendente', recorrencia_id: 'rec-fone', parcela_atual: 3 },
    { id: 't-tra', categoria_id: 'cat-transporte', conta_id: 'c-corrente', tipo: 'despesa', valor: 195, data: diasAPartirDeHoje(8), anotacao: 'Combustível', status: 'pendente' },
  ]

  const transacoes = [...passadas, ...atuais].map((t) => ({
    perfil_id: PERFIL,
    recorrencia_id: null,
    parcela_atual: null,
    ...t,
  }))

  return { perfil, contas, categorias, recorrencias, transacoes }
}
