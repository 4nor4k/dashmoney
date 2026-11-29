import { NavLink, useNavigate } from 'react-router-dom'
import { IconLogout, IconTargetArrow, IconKey } from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'
import { usePreferencias } from '../context/PreferenciasContext'
import { NAV_ITEMS } from './navItems'
import Interruptor from './Interruptor'
import logo from '../assets/logo.png'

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
    <aside className="hidden lg:flex w-[240px] shrink-0 h-screen sticky top-0 flex-col gap-5 px-3.5 py-6 border-r border-line bg-bg-base/60">
      <div className="flex items-center gap-2.5 px-1.5">
        <img src={logo} alt="" className="w-7 h-7" />
        <span className="hud-title text-[24px]">Financeiro</span>
      </div>

      <nav className="flex flex-col gap-0.5 flex-1 overflow-y-auto">
        <span className="hud-label text-[11px] text-text-muted px-2.5 mb-1.5">Navegar</span>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-cond font-semibold uppercase tracking-[0.06em] text-[15px] ${
                isActive ? 'bg-accent/15 text-text-primary' : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-accent" />}
                <item.icon size={19} className="flex-shrink-0" style={{ color: isActive ? 'var(--accent-color)' : undefined }} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div>
        <span className="hud-label text-[11px] text-text-muted px-2.5 mb-1.5 block">Configurações</span>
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
          className="flex items-center gap-2 px-2.5 py-2 -mt-3 rounded-lg text-text-secondary hover:bg-bg-card text-sm"
        >
          <IconKey size={15} /> Alterar senha
        </button>
      )}

      <button
        onClick={handleSair}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-hud-red-dim text-hud-red text-sm font-cond font-semibold uppercase tracking-wider"
      >
        <IconLogout size={15} /> Sair da conta
      </button>
    </aside>
  )
}
