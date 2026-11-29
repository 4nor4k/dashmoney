import { NavLink, useNavigate } from 'react-router-dom'
import { IconLogout, IconTargetArrow, IconKey } from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'
import { usePreferencias } from '../context/PreferenciasContext'
import { NAV_ITEMS } from './navItems'
import Interruptor from './Interruptor'
import logo from '../assets/logo.svg'

// Barra lateral fixa das telas grandes (no mobile, o equivalente é o SideMenu).
export default function Sidebar() {
  const navigate = useNavigate()
  const { signOut, isDemo, abrirAlterarSenha } = useAuth()
  const { limitesAtivos, setLimitesAtivos } = usePreferencias()

  async function handleSair() {
    if (confirm('Sair da conta?')) {
      await signOut()
      navigate('/')
    }
  }

  return (
    <aside className="hidden lg:flex w-[232px] shrink-0 h-screen sticky top-0 flex-col gap-5 px-3.5 py-5 border-r border-bg-raised">
      <div className="flex items-center gap-2.5 px-1.5">
        <img src={logo} alt="" className="w-6 h-6" />
        <span className="text-[13.5px] font-semibold tracking-tight">Financeiro</span>
      </div>

      <nav className="flex flex-col gap-0.5 flex-1 overflow-y-auto">
        <span className="text-[10px] uppercase tracking-wide text-text-muted px-2.5 mb-1.5">Navegar</span>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] ${
                isActive ? 'bg-bg-card text-text-primary' : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={16} className="flex-shrink-0" style={{ color: isActive ? 'var(--accent-color)' : undefined }} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div>
        <span className="text-[10px] uppercase tracking-wide text-text-muted px-2.5 mb-1.5 block">Configurações</span>
        <Interruptor
          icon={IconTargetArrow}
          label="Limites por categoria"
          ativo={limitesAtivos}
          onClick={() => setLimitesAtivos(!limitesAtivos)}
        />
      </div>

      {!isDemo && (
        <button
          onClick={abrirAlterarSenha}
          className="flex items-center gap-2 px-2.5 py-2 -mt-3 rounded-lg text-text-secondary hover:bg-bg-card text-xs"
        >
          <IconKey size={15} /> Alterar senha
        </button>
      )}

      <button
        onClick={handleSair}
        className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#1e1414] text-[#e2716f] text-xs"
      >
        <IconLogout size={15} /> Sair da conta
      </button>
    </aside>
  )
}
