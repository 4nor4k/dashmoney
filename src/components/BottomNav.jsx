import { NavLink, useNavigate } from 'react-router-dom'
import { IconHome, IconArrowsExchange, IconPlus, IconCalculator, IconCreditCard } from '@tabler/icons-react'

function Item({ to, end, icon: Icon, label }) {
  return (
    <NavLink to={to} end={end} aria-label={label} className="flex flex-col items-center gap-1 w-12">
      {({ isActive }) => (
        <>
          <Icon
            size={23}
            stroke={isActive ? 2.25 : 1.75}
            style={{
              color: isActive ? 'var(--accent-color)' : 'var(--color-text-muted)',
              filter: isActive ? 'drop-shadow(0 0 6px rgba(255,79,163,0.6))' : 'none',
            }}
          />
          <span
            className="h-1 rounded-full transition-all"
            style={{ width: isActive ? 14 : 0, background: 'var(--accent-color)' }}
          />
        </>
      )}
    </NavLink>
  )
}

export default function BottomNav() {
  const navigate = useNavigate()

  return (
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
        <Item to="/contas" icon={IconCreditCard} label="Contas" />
      </nav>
      <button
        onClick={() => navigate('/transacoes/nova')}
        aria-label="Nova transação"
        className="absolute left-1/2 -translate-x-1/2 bottom-6 w-[62px] h-[62px] rounded-[20px] flex items-center justify-center active:translate-y-0.5 transition-transform"
        style={{
          background: 'var(--sunset)',
          boxShadow: '0 0 0 3px #07050c, 0 5px 0 3px rgba(0,0,0,0.55), 0 0 28px -2px rgba(255,79,163,0.6)',
        }}
      >
        <IconPlus size={30} stroke={3} color="#fff" style={{ filter: 'drop-shadow(1.5px 2px 0 #07050c)' }} />
      </button>
    </div>
  )
}
