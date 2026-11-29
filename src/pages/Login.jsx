import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { IconMailCheck } from '@tabler/icons-react'
import logo from '../assets/logo.png'
import CampoSenha from '../components/CampoSenha'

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
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
          style={{ background: '#ffd447', boxShadow: '0 0 0 3px #fff, 0 0 0 5px #07050c' }}
        >
          <IconMailCheck size={30} stroke={2.25} style={{ color: '#ff4fa3' }} />
        </div>
        <h1 className="hud-title text-[30px] mb-3">
          {emailEnviado === 'cadastro' ? 'Confirme seu email' : 'Verifique seu email'}
        </h1>
        <p className="text-[15px] text-text-secondary mb-1">
          {emailEnviado === 'cadastro' ? 'Enviamos um link de confirmação para' : 'Enviamos um link para criar uma nova senha para'}
        </p>
        <p className="text-[15px] font-medium mb-6">{email}</p>
        <p className="text-[13px] text-text-muted mb-8">
          Verifique sua caixa de entrada (e a pasta de spam) e toque no link
          {emailEnviado === 'cadastro' ? ' pra ativar sua conta.' : ' pra escolher a senha nova.'}
        </p>
        <button
          onClick={() => {
            setEmailEnviado(null)
            setMode('entrar')
          }}
          className="text-[13px] text-text-secondary"
        >
          Voltar pro login
        </button>
      </div>
    )
  }

  return (
    <div className="noise-bg min-h-screen flex flex-col justify-center px-6 max-w-sm mx-auto">
      <div className="flex flex-col items-center mb-8">
        <img src={logo} alt="Financeiro" className="w-16 h-16 mb-4" style={{ filter: 'drop-shadow(0 0 22px rgba(76,240,143,0.3))' }} />
        <h1 className="hud-title text-[44px]">Financeiro</h1>
        <p className="text-[15px] text-text-secondary mt-2">Seu controle financeiro do dia a dia</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
        <input
          type="email"
          required
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => handleEmailChange(e.target.value)}
          className="hud-card focus:border-accent rounded-xl px-4 py-3.5 text-[15px] outline-none placeholder:text-text-muted"
        />
        {mode === 'recuperar' ? (
          <p className="text-[13px] text-text-secondary px-1">
            Digite o email da sua conta e enviaremos um link pra você criar uma senha nova.
          </p>
        ) : (
          <CampoSenha
            required
            autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="hud-card focus:border-accent rounded-xl px-4 py-3.5 text-[15px] outline-none placeholder:text-text-muted"
          />
        )}

        {erro && <p className="text-[13px] text-hud-red">{erro}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="btn-hud rounded-xl py-3.5 text-[15px] mt-2"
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
            className="text-[13px] text-text-secondary self-end"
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
        className="text-[13px] text-text-secondary mb-8"
      >
        {mode === 'entrar' ? 'Não tem conta? Criar uma' : 'Voltar pro login'}
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-px bg-line flex-1" />
        <span className="text-[12.5px] text-text-muted">ou</span>
        <div className="h-px bg-line flex-1" />
      </div>

      <button
        onClick={enterDemo}
        className="hud-card rounded-xl py-3.5 text-[15px] text-hud-cyan font-cond font-semibold uppercase tracking-wider"
      >
        Visualizar modo demo
      </button>
      <p className="text-[12.5px] text-text-muted text-center mt-2">
        Explore o app com dados de exemplo, sem criar conta
      </p>
    </div>
  )
}
