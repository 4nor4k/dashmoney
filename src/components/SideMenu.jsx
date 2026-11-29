import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconX, IconFingerprint, IconLogout, IconUser, IconTargetArrow, IconKey, IconChevronRight } from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'
import { usePreferencias } from '../context/PreferenciasContext'
import Overlay from './Overlay'
import Interruptor from './Interruptor'
import { NAV_ITEMS } from './navItems'
import { biometriaAtiva, biometriaDisponivel, registrarBiometria, desativarBiometria } from '../lib/biometria'

// Menu de tela cheia do mobile (aberto pelo ☰ do Dashboard).
export default function SideMenu({ onClose }) {
  const navigate = useNavigate()
  const { user, isDemo, signOut, abrirAlterarSenha } = useAuth()
  const { limitesAtivos, setLimitesAtivos } = usePreferencias()
  const [bioAtiva, setBioAtiva] = useState(biometriaAtiva())
  const [bioErro, setBioErro] = useState('')
  const [confirmandoSair, setConfirmandoSair] = useState(false)

  async function toggleBiometria() {
    setBioErro('')
    if (bioAtiva) {
      desativarBiometria()
      setBioAtiva(false)
      return
    }
    if (!(await biometriaDisponivel())) {
      setBioErro('Esse aparelho/navegador não tem biometria disponível.')
      return
    }
    try {
      await registrarBiometria(isDemo ? 'demo' : user?.email)
      setBioAtiva(true)
    } catch {
      setBioErro('Não foi possível ativar. Tenta de novo.')
    }
  }

  function irPara(path) {
    onClose()
    navigate(path)
  }

  async function confirmarSair() {
    await signOut()
    onClose()
    navigate('/')
  }

  return (
    <div className="fixed inset-0 z-50 bg-bg-base flex flex-col px-4 pt-5 pb-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#ffd447', boxShadow: '0 0 0 2px #fff, 0 0 0 4px #07050c' }}>
            <IconUser size={22} stroke={2.25} style={{ color: '#ff4fa3' }} />
          </div>
          <p className="hud-title text-[22px] ml-1">{isDemo ? 'Modo demo' : user?.email?.split('@')[0]}</p>
        </div>
        <button onClick={onClose} className="text-text-secondary">
          <IconX size={24} />
        </button>
      </div>

      <p className="hud-label mb-2">Navegar</p>
      <div className="flex flex-col gap-1 mb-auto">
        {NAV_ITEMS.filter((item) => !item.end).map((item) => (
          <button
            key={item.path}
            onClick={() => irPara(item.path)}
            className="flex items-center gap-3.5 px-2.5 py-3 rounded-xl hover:bg-bg-card active:bg-bg-card text-left"
          >
            <item.icon size={24} className="text-hud-pink flex-shrink-0" />
            <span className="font-cond font-semibold uppercase tracking-[0.06em] text-[20px] flex-1">{item.label}</span>
          </button>
        ))}
      </div>

      <p className="hud-label mb-2 mt-4">Configurações</p>
      <Interruptor
        icon={IconTargetArrow}
        label="Limites por categoria"
        descricao="Mostra quanto do limite mensal já foi gasto"
        ativo={limitesAtivos}
        onClick={() => setLimitesAtivos(!limitesAtivos)}
        className="mb-2"
      />
      <Interruptor
        icon={IconFingerprint}
        label="Desbloqueio por biometria"
        ativo={bioAtiva}
        onClick={toggleBiometria}
        className="mb-2"
      />
      {!isDemo && (
        <button
          onClick={() => {
            onClose()
            abrirAlterarSenha()
          }}
          className="w-full hud-card rounded-xl px-3.5 py-3 flex items-center justify-between mb-2"
        >
          <span className="flex items-center gap-2.5">
            <IconKey size={19} className="text-text-secondary" />
            <span className="text-[15px]">Alterar senha</span>
          </span>
          <IconChevronRight size={15} className="text-text-muted" />
        </button>
      )}
      {bioErro && <p className="text-[11.5px] text-center mb-2" style={{ color: 'var(--color-hud-red)' }}>{bioErro}</p>}

      <button
        onClick={() => setConfirmandoSair(true)}
        className="w-full bg-hud-red-dim text-hud-red rounded-xl py-3.5 text-[15px] font-cond font-semibold uppercase tracking-wider flex items-center justify-center gap-2 mt-2"
      >
        <IconLogout size={16} />
        Sair da conta
      </button>

      {confirmandoSair && (
        <Overlay onClose={() => setConfirmandoSair(false)}>
          <div className="flex justify-center mb-3.5">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'var(--color-hud-red-dim)' }}>
              <IconLogout size={20} color="var(--color-hud-red)" />
            </div>
          </div>
          <p className="hud-title text-[22px] text-center mb-2">Sair da conta?</p>
          <p className="text-[13px] text-text-secondary text-center mb-5">
            Você vai precisar entrar de novo com seu email e senha pra acessar seus dados.
          </p>
          <button
            onClick={confirmarSair}
            className="w-full rounded-xl py-3.5 text-[15px] font-cond font-semibold uppercase tracking-wider mb-2"
            style={{ background: 'var(--color-hud-red-dim)', color: 'var(--color-hud-red)' }}
          >
            Sair da conta
          </button>
          <button onClick={() => setConfirmandoSair(false)} className="w-full text-[13px] text-text-secondary py-1">
            Cancelar
          </button>
        </Overlay>
      )}
    </div>
  )
}
