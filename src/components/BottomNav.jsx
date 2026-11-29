import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { IconHome, IconArrowsExchange, IconPlus, IconCalculator, IconMenu2 } from '@tabler/icons-react'
import SideMenu from './SideMenu'

// Telas que só se abrem pelo menu: com uma delas aberta, o ☰ fica aceso.
const TELAS_DO_MENU = ['/contas', '/categorias', '/juros-compostos']

function Marcador({ icon: Icon, ativo }) {
  return (
    <>
          <Icon
            size={23}
            stroke={ativo ? 2.25 : 1.75}
            style={{ color: ativo ? 'var(--accent-color)' : 'var(--color-text-muted)' }}
          />
          <span
            className="h-1 rounded-full transition-all"
            style={{ width: ativo ? 14 : 0, background: 'var(--accent-color)' }}
          />
    </>
  )
}

function Item({ to, end, icon, label }) {
  return (
    <NavLink to={to} end={end} aria-label={label} className="flex flex-col items-center gap-1 w-12">
      {({ isActive }) => <Marcador icon={icon} ativo={isActive} />}
    </NavLink>
  )
}

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuAberto, setMenuAberto] = useState(false)
  const menuAtivo = menuAberto || TELAS_DO_MENU.some((p) => pathname.startsWith(p))

  return (
    <>
      {menuAberto && <SideMenu onClose={() => setMenuAberto(false)} />}
      <div className="fixed bottom-[30px] left-0 right-0 h-[80px] z-40">
        <nav
          className="absolute left-4 right-4 bottom-0 rounded-[22px] px-4 pt-3.5 pb-2.5 flex items-center justify-around backdrop-blur-md"
          style={{
            background: 'color-mix(in srgb, var(--color-bg-card) 88%, transparent)',
            border: '1px solid var(--color-line)',
            boxShadow: '0 12px 30px -10px rgba(0,0,0,0.7)',
          }}
        >
          <Item to="/" end icon={IconHome} label="Visão geral" />
          <Item to="/transacoes" end icon={IconArrowsExchange} label="Transações" />
          <span className="w-14" />
          <Item to="/calculadora" icon={IconCalculator} label="Calculadora" />
          <button
            onClick={() => setMenuAberto(true)}
            aria-label="Menu"
            aria-expanded={menuAberto}
            className="flex flex-col items-center gap-1 w-12"
          >
            <Marcador icon={IconMenu2} ativo={menuAtivo} />
          </button>
        </nav>
        <button
          onClick={() => navigate('/transacoes/nova')}
          aria-label="Nova transação"
          className="absolute left-1/2 -translate-x-1/2 bottom-6 w-[62px] h-[62px] rounded-[20px] flex items-center justify-center active:translate-y-0.5 transition-transform"
          style={{
            background: 'var(--sunset)',
            boxShadow: '0 8px 20px -8px rgba(0,0,0,0.6)',
          }}
        >
          <IconPlus size={28} stroke={2.5} color="#1a1020" />
        </button>
      </div>
    </>
  )
}
