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
  { nome: 'Alimentação', tipo: 'despesa', icone: 'ti-pizza', cor: '#eed58f' },
  { nome: 'Mercado', tipo: 'despesa', icone: 'ti-shopping-cart', cor: '#f2b08a' },
  { nome: 'Moradia', tipo: 'despesa', icone: 'ti-home', cor: '#ec8cb8' },
  { nome: 'Transporte', tipo: 'despesa', icone: 'ti-car', cor: '#8b9cf2' },
  { nome: 'Saúde', tipo: 'despesa', icone: 'ti-medical-cross', cor: '#ef7a86' },
  { nome: 'Lazer', tipo: 'despesa', icone: 'ti-movie', cor: '#a99cf0' },
  { nome: 'Assinaturas', tipo: 'despesa', icone: 'ti-device-laptop', cor: '#86c5d8' },
  { nome: NOME_OUTROS, tipo: 'despesa', icone: 'ti-dots', cor: '#8a8a87' },
  { nome: 'Salário', tipo: 'receita', icone: 'ti-cash', cor: '#7dd9a7' },
  { nome: 'Renda extra', tipo: 'receita', icone: 'ti-briefcase', cor: '#a8e6c4' },
  { nome: NOME_OUTROS, tipo: 'receita', icone: 'ti-dots', cor: '#8a8a87' },
]

export const ehOutros = (categoria) => categoria?.nome?.trim().toLowerCase() === NOME_OUTROS.toLowerCase()
