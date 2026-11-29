// O que um usuário novo já recebe no primeiro acesso, pra conseguir
// registrar o primeiro gasto sem configurar nada antes.

export const CONTA_PADRAO = {
  nome: 'Carteira',
  tipo: 'comum',
  limite: null,
  icone: 'ti-wallet',
  cor: '#8a8a87',
  ordem: 0,
}

// "Outros" existe nos dois tipos: é pra onde vai a transação salva sem
// categoria escolhida, assim nada fica de fora dos totais por categoria.
export const NOME_OUTROS = 'Outros'

export const CATEGORIAS_PADRAO = [
  { nome: 'Alimentação', tipo: 'despesa', icone: 'ti-pizza', cor: '#d9b56a' },
  { nome: 'Mercado', tipo: 'despesa', icone: 'ti-shopping-cart', cor: '#e0a458' },
  { nome: 'Moradia', tipo: 'despesa', icone: 'ti-home', cor: '#ff8a3d' },
  { nome: 'Transporte', tipo: 'despesa', icone: 'ti-car', cor: '#6ab8d9' },
  { nome: 'Saúde', tipo: 'despesa', icone: 'ti-medical-cross', cor: '#e2716f' },
  { nome: 'Lazer', tipo: 'despesa', icone: 'ti-movie', cor: '#c084e0' },
  { nome: 'Assinaturas', tipo: 'despesa', icone: 'ti-device-laptop', cor: '#8f9be0' },
  { nome: NOME_OUTROS, tipo: 'despesa', icone: 'ti-dots', cor: '#8a8a87' },
  { nome: 'Salário', tipo: 'receita', icone: 'ti-cash', cor: '#4fce7a' },
  { nome: 'Renda extra', tipo: 'receita', icone: 'ti-briefcase', cor: '#7fd88f' },
  { nome: NOME_OUTROS, tipo: 'receita', icone: 'ti-dots', cor: '#8a8a87' },
]

export const ehOutros = (categoria) => categoria?.nome?.trim().toLowerCase() === NOME_OUTROS.toLowerCase()
