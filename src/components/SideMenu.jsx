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
    <div className="fixed inset-0 z-50 bg-bg-base flex flex-col px-4 pt-5 pb-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-bg)' }}>
            <IconUser size={17} style={{ color: 'var(--accent-color)' }} />
          </div>
          <p className="text-xs font-medium">{isDemo ? 'Modo demo' : user?.email?.split('@')[0]}</p>
        </div>
        <button onClick={onClose} className="text-text-secondary">
          <IconX size={18} />
        </button>
      </div>

      <p className="text-[11px] text-text-secondary mb-2">Navegar</p>
      <div className="flex flex-col gap-1 mb-auto">
        {NAV_ITEMS.filter((item) => !item.end).map((item) => (
          <button
            key={item.path}
            onClick={() => irPara(item.path)}
            className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-bg-card text-left"
          >
            <item.icon size={18} className="text-text-secondary flex-shrink-0" />
            <span className="text-sm flex-1">{item.label}</span>
          </button>
        ))}
      </div>

      <p className="text-[11px] text-text-secondary mb-2 mt-2">Configurações</p>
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
          className="w-full bg-bg-card rounded-xl px-3 py-2.5 flex items-center justify-between mb-2"
        >
          <span className="flex items-center gap-2.5">
            <IconKey size={17} className="text-text-secondary" />
            <span className="text-xs">Alterar senha</span>
          </span>
          <IconChevronRight size={15} className="text-text-muted" />
        </button>
      )}
      {bioErro && <p className="text-[10px] text-center mb-2" style={{ color: '#e2716f' }}>{bioErro}</p>}

      <button
        onClick={() => setConfirmandoSair(true)}
        className="w-full bg-[#1e1414] text-[#e2716f] rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2 mt-2"
      >
        <IconLogout size={16} />
        Sair da conta
      </button>

      {confirmandoSair && (
        <Overlay onClose={() => setConfirmandoSair(false)}>
          <div className="flex justify-center mb-3.5">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#1e1414' }}>
              <IconLogout size={20} color="#e2716f" />
            </div>
          </div>
          <p className="text-sm font-medium text-center mb-1.5">Sair da conta?</p>
          <p className="text-xs text-text-secondary text-center mb-5">
            Você vai precisar entrar de novo com seu email e senha pra acessar seus dados.
          </p>
          <button
            onClick={confirmarSair}
            className="w-full rounded-xl py-3.5 text-sm font-medium mb-2"
            style={{ background: '#1e1414', color: '#e2716f' }}
          >
            Sair da conta
          </button>
          <button onClick={() => setConfirmandoSair(false)} className="w-full text-xs text-text-secondary py-1">
            Cancelar
          </button>
        </Overlay>
      )}
    </div>
  )
}
