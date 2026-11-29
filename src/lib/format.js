export function formatBRL(v) {
  // Arredonda pros centavos antes de formatar: somas com centavos podem dar
  // algo como -0.0000001, que apareceria como "-R$ 0,00". O "|| 0" também
  // transforma o -0 em 0.
  const n = Number(v) || 0
  const centavos = (Math.sign(n) * Math.round(Math.abs(n) * 100)) / 100 || 0
  return centavos.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// Campo de valor "estilo POS": você digita só os números e os últimos dois
// viram centavos automaticamente (ex: digitar 12345 mostra R$ 123,45).
// Funciona tanto digitando quanto apagando, porque sempre reprocessa a
// string inteira a partir dos dígitos que sobraram.
export function digitsToCurrencyDisplay(raw) {
  const digits = (raw || '').replace(/\D/g, '')
  if (!digits) return ''
  const valor = parseInt(digits, 10) / 100
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function currencyDisplayToNumber(display) {
  if (!display) return 0
  return Number(display.replace(/\./g, '').replace(',', '.')) || 0
}

export function numberToCurrencyDisplay(num) {
  if (!num && num !== 0) return ''
  return Number(num).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

