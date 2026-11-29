import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { IconMailCheck } from '@tabler/icons-react'
import logo from '../assets/logo.svg'

const EMAIL_KEY = 'financeiro:last-email'

export default function Login() {
  const { enterDemo } = useAuth()
  const [mode, setMode] = useState('entrar') // 'entrar' | 'criar' | 'recuperar'
  const [email, setEmail] = useState(() => localStorage.getItem(EMAIL_KEY) || '')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [emailEnviado, setEmailEnviado] = useState(null) // null | 'cadastro' | 'recuperacao'

  function handleEmailChange(v) {
    setEmail(v)
    localStorage.setItem(EMAIL_KEY, v)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    const action =
      mode === 'entrar'
        ? supabase.auth.signInWithPassword({ email, password: senha })
        : mode === 'criar'
        ? supabase.auth.signUp({ email, password: senha })
        : // O link do e-mail volta pra este mesmo endereço, que abre a tela de nova senha.
          supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    const { error } = await action
    setCarregando(false)
    if (error) {
      setErro(error.message)
      return
    }
    if (mode === 'criar') setEmailEnviado('cadastro')
    if (mode === 'recuperar') setEmailEnviado('recuperacao')
  }

  if (emailEnviado) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-6 max-w-sm mx-auto text-center">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'var(--accent-bg)' }}
        >
          <IconMailCheck size={26} style={{ color: 'var(--accent-color)' }} />
        </div>
        <h1 className="text-lg font-medium mb-2">
          {emailEnviado === 'cadastro' ? 'Confirme seu email' : 'Verifique seu email'}
        </h1>
        <p className="text-sm text-text-secondary mb-1">
          {emailEnviado === 'cadastro' ? 'Enviamos um link de confirmação para' : 'Enviamos um link para criar uma nova senha para'}
        </p>
        <p className="text-sm font-medium mb-6">{email}</p>
        <p className="text-xs text-text-muted mb-8">
          Verifique sua caixa de entrada (e a pasta de spam) e toque no link
          {emailEnviado === 'cadastro' ? ' pra ativar sua conta.' : ' pra escolher a senha nova.'}
        </p>
        <button
          onClick={() => {
            setEmailEnviado(null)
            setMode('entrar')
          }}
          className="text-xs text-text-secondary"
        >
          Voltar pro login
        </button>
      </div>
    )
  }

  return (
    <div className="noise-bg min-h-screen flex flex-col justify-center px-6 max-w-sm mx-auto">
      <div className="flex flex-col items-center mb-8">
        <img src={logo} alt="Financeiro" className="w-14 h-14 mb-3" />
        <h1 className="text-lg font-medium">Financeiro</h1>
        <p className="text-xs text-text-secondary mt-1">Seu controle financeiro do dia a dia</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
        <input
          type="email"
          required
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => handleEmailChange(e.target.value)}
          className="bg-bg-card rounded-xl px-4 py-3 text-sm outline-none placeholder:text-text-muted"
        />
        {mode === 'recuperar' ? (
          <p className="text-xs text-text-secondary px-1">
            Digite o email da sua conta e enviaremos um link pra você criar uma senha nova.
          </p>
        ) : (
          <input
            type="password"
            required
            autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="bg-bg-card rounded-xl px-4 py-3 text-sm outline-none placeholder:text-text-muted"
          />
        )}

        {erro && <p className="text-xs text-red-400">{erro}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="rounded-xl py-3 text-sm font-medium mt-1"
          style={{ background: 'var(--accent-color)', color: '#1a0d05' }}
        >
          {carregando
            ? 'Aguarde...'
            : { entrar: 'Entrar', criar: 'Criar conta', recuperar: 'Enviar link' }[mode]}
        </button>
        {mode === 'entrar' && (
          <button
            type="button"
            onClick={() => {
              setErro('')
              setMode('recuperar')
            }}
            className="text-xs text-text-secondary self-end"
          >
            Esqueci minha senha
          </button>
        )}
      </form>

      <button
        onClick={() => {
          setErro('')
          setMode(mode === 'criar' ? 'entrar' : mode === 'recuperar' ? 'entrar' : 'criar')
        }}
        className="text-xs text-text-secondary mb-8"
      >
        {mode === 'entrar' ? 'Não tem conta? Criar uma' : 'Voltar pro login'}
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-px bg-bg-card flex-1" />
        <span className="text-[11px] text-text-muted">ou</span>
        <div className="h-px bg-bg-card flex-1" />
      </div>

      <button
        onClick={enterDemo}
        className="bg-bg-card rounded-xl py-3 text-sm text-text-primary font-medium"
      >
        Visualizar modo demo
      </button>
      <p className="text-[11px] text-text-muted text-center mt-2">
        Explore o app com dados de exemplo, sem criar conta
      </p>
    </div>
  )
}
