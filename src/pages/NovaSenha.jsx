import { useState } from 'react'
import { IconLock } from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'
import CampoSenha from '../components/CampoSenha'

// Aberta pelo link de "esqueci minha senha" (o Supabase já fez o login pelo
// link) ou pelo "Alterar senha" do menu. Aqui o usuário só escolhe a senha nova.
export default function NovaSenha() {
  const { definirNovaSenha, fecharAlterarSenha } = useAuth()
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    if (senha !== confirmacao) return setErro('As senhas não são iguais.')
    setSalvando(true)
    const error = await definirNovaSenha(senha)
    setSalvando(false)
    if (error) setErro(`Não foi possível salvar: ${error.message}`)
  }

  return (
    <div className="noise-bg min-h-screen flex flex-col justify-center px-6 max-w-sm mx-auto">
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: '#ffd447', boxShadow: '0 0 0 3px #fff, 0 0 0 5px #07050c' }}>
          <IconLock size={30} stroke={2.25} style={{ color: '#ff4fa3' }} />
        </div>
        <h1 className="hud-title text-[30px]">Crie uma nova senha</h1>
        <p className="text-[13px] text-text-secondary mt-1">Depois disso você já entra no app.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
        <CampoSenha
          required
          autoFocus
          autoComplete="new-password"
          placeholder="Nova senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="hud-card focus:border-accent rounded-xl px-4 py-3.5 text-[15px] outline-none placeholder:text-text-muted"
        />
        <CampoSenha
          required
          autoComplete="new-password"
          placeholder="Repita a nova senha"
          value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
          className="hud-card focus:border-accent rounded-xl px-4 py-3.5 text-[15px] outline-none placeholder:text-text-muted"
        />

        {erro && <p className="text-[13px] text-hud-red">{erro}</p>}

        <button
          type="submit"
          disabled={salvando}
          className="btn-hud rounded-xl py-3.5 text-[15px] mt-2"
        >
          {salvando ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>

      <button onClick={fecharAlterarSenha} className="text-[13px] text-text-secondary">
        Cancelar
      </button>
    </div>
  )
}
