import {
  IconHome2,
  IconArrowsExchange,
  IconCreditCard,
  IconCategory2,
  IconCalculator,
  IconChartLine,
} from '@tabler/icons-react'

// Lista única de telas, usada pela Sidebar (desktop) e pelo SideMenu (mobile).
export const NAV_ITEMS = [
  { label: 'Visão geral', icon: IconHome2, path: '/', end: true },
  { label: 'Transações', icon: IconArrowsExchange, path: '/transacoes' },
  { label: 'Contas', icon: IconCreditCard, path: '/contas' },
  { label: 'Categorias', icon: IconCategory2, path: '/categorias' },
  { label: 'Calculadora', icon: IconCalculator, path: '/calculadora' },
  { label: 'Juros compostos', icon: IconChartLine, path: '/juros-compostos' },
]
