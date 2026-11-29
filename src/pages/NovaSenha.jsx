import { useState } from 'react'
import { IconLock } from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'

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
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--accent-bg)' }}>
          <IconLock size={26} style={{ color: 'var(--accent-color)' }} />
        </div>
        <h1 className="text-lg font-medium">Crie uma nova senha</h1>
        <p className="text-xs text-text-secondary mt-1">Depois disso você já entra no app.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
        <input
          type="password"
          required
          autoFocus
          autoComplete="new-password"
          placeholder="Nova senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="bg-bg-card rounded-xl px-4 py-3 text-sm outline-none placeholder:text-text-muted"
        />
        <input
          type="password"
          required
          autoComplete="new-password"
          placeholder="Repita a nova senha"
          value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
          className="bg-bg-card rounded-xl px-4 py-3 text-sm outline-none placeholder:text-text-muted"
        />

        {erro && <p className="text-xs text-red-400">{erro}</p>}

        <button
          type="submit"
          disabled={salvando}
          className="rounded-xl py-3 text-sm font-medium mt-1"
          style={{ background: 'var(--accent-color)', color: '#1a0d05' }}
        >
          {salvando ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>

      <button onClick={fecharAlterarSenha} className="text-xs text-text-secondary">
        Cancelar
      </button>
    </div>
  )
}
