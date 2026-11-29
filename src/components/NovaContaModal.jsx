import { useState } from 'react'
import Overlay from './Overlay'
import ColorPicker from './ColorPicker'
import { COR_PADRAO } from '../lib/colors'
import { digitsToCurrencyDisplay, currencyDisplayToNumber } from '../lib/format'

const ICONES = [
  'ti-building-bank', 'ti-pig-money', 'ti-credit-card', 'ti-cash', 'ti-wallet', 'ti-coin',
  'ti-currency-dollar', 'ti-receipt', 'ti-building', 'ti-report-money', 'ti-safe', 'ti-currency-real',
]

export default function NovaContaModal({ onClose, onCreated, addConta }) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState('comum')
  const [limite, setLimite] = useState('')
  const [icone, setIcone] = useState(ICONES[0])
  const [cor, setCor] = useState(COR_PADRAO)

  async function handleCriar() {
    if (!nome.trim()) return
    const nova = await addConta({
      nome,
      tipo,
      limite: tipo === 'cartao_credito' ? currencyDisplayToNumber(limite) : null,
      icone,
      cor,
    })
    onCreated?.(nova)
    onClose()
  }

  return (
    <Overlay onClose={onClose}>
      <p className="hud-title text-[22px] text-center mb-5">Nova conta</p>
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Nome da conta"
        className="w-full bg-bg-raised border border-line focus:border-accent rounded-lg px-3 py-3 text-[15px] outline-none mb-3 placeholder:text-text-muted"
      />
      <div className="flex gap-1.5 bg-bg-raised rounded-full p-1 mb-3">
        {['comum', 'cartao_credito'].map((t) => (
          <button
            key={t}
            onClick={() => setTipo(t)}
            className="flex-1 text-center text-[14px] py-2 rounded-full font-cond font-semibold uppercase tracking-wider"
            style={t === tipo ? { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' } : { color: 'var(--color-text-secondary)' }}
          >
            {t === 'comum' ? 'Comum' : 'Cartão de crédito'}
          </button>
        ))}
      </div>
      {tipo === 'cartao_credito' && (
        <input
          value={limite}
          onChange={(e) => setLimite(digitsToCurrencyDisplay(e.target.value))}
          placeholder="Limite (ex: 2.000,00)"
          inputMode="numeric"
          className="w-full bg-bg-raised border border-line focus:border-accent rounded-lg px-3 py-3 text-[15px] outline-none mb-3 placeholder:text-text-muted"
        />
      )}
      <p className="hud-label text-[11.5px] mb-2">Ícone</p>
      <div className="grid grid-cols-6 gap-2 mb-4">
        {ICONES.map((ic) => (
          <button
            key={ic}
            onClick={() => setIcone(ic)}
            className="aspect-square rounded-lg flex items-center justify-center"
            style={{ background: ic === icone ? 'var(--accent-bg)' : 'var(--color-bg-raised)', boxShadow: ic === icone ? 'inset 0 0 0 1.5px var(--accent-color)' : 'none' }}
          >
            <i className={`ti ${ic}`} style={{ fontSize: 20, color: ic === icone ? 'var(--accent-color)' : 'var(--color-text-secondary)' }} />
          </button>
        ))}
      </div>
      <p className="hud-label text-[11.5px] mb-2">Cor</p>
      <ColorPicker value={cor} onChange={setCor} />
      <button onClick={handleCriar} className="btn-hud w-full rounded-xl py-3.5 text-[15px] mt-5">
        Criar conta
      </button>
    </Overlay>
  )
}
