import { useState } from 'react'
import { IconFingerprint, IconLock } from '@tabler/icons-react'
import { verificarBiometria } from '../lib/biometria'

export default function LockScreen({ onUnlock }) {
  const [erro, setErro] = useState(false)
  const [tentando, setTentando] = useState(false)

  async function handleDesbloquear() {
    setErro(false)
    setTentando(true)
    try {
      const ok = await verificarBiometria()
      if (ok) onUnlock()
      else setErro(true)
    } catch {
      setErro(true)
    }
    setTentando(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 max-w-sm mx-auto text-center">
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6" style={{ background: '#ffd447', boxShadow: '0 0 0 3px #fff, 0 0 0 5px #07050c, 3px 5px 0 4px rgba(0,0,0,0.45)' }}>
        <IconLock size={38} stroke={2.25} style={{ color: '#ff4fa3', filter: 'drop-shadow(1.5px 2px 0 #07050c)' }} />
      </div>
      <p className="hud-title text-[32px] mb-2">Financeiro bloqueado</p>
      <p className="text-sm text-text-secondary mb-10">Use a biometria do aparelho pra continuar</p>

      <button
        onClick={handleDesbloquear}
        disabled={tentando}
        className="btn-hud w-[72px] h-[72px] rounded-[22px] flex items-center justify-center mb-5"
        style={{ opacity: tentando ? 0.6 : 1 }}
      >
        <IconFingerprint size={34} color="var(--on-accent)" />
      </button>

      {erro && <p className="text-sm" style={{ color: 'var(--color-hud-red)' }}>Não foi possível verificar. Toca de novo pra tentar.</p>}
    </div>
  )
}
