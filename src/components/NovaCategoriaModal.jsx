import { useState } from 'react'
import Overlay from './Overlay'
import ColorPicker from './ColorPicker'
import { COR_PADRAO } from '../lib/colors'

const ICONES = [
  'ti-home', 'ti-car', 'ti-shopping-cart', 'ti-device-laptop', 'ti-tools', 'ti-heart', 'ti-plane', 'ti-school', 'ti-paw', 'ti-gift', 'ti-cash', 'ti-dots',
  'ti-bolt', 'ti-droplet', 'ti-wifi', 'ti-pizza', 'ti-medical-cross', 'ti-golf',
]

export default function NovaCategoriaModal({ tipoInicial = 'despesa', onClose, onCreated, addCategoria }) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState(tipoInicial)
  const [icone, setIcone] = useState(ICONES[0])
  const [cor, setCor] = useState(COR_PADRAO)

  async function handleCriar() {
    if (!nome.trim()) return
    const nova = await addCategoria({ nome, tipo, icone, cor })
    onCreated?.(nova)
    onClose()
  }

  return (
    <Overlay onClose={onClose}>
      <p className="hud-title text-[22px] text-center mb-5">Nova categoria</p>
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Nome da categoria"
        className="w-full bg-bg-raised border border-line focus:border-accent rounded-lg px-3 py-3 text-[15px] outline-none mb-3 placeholder:text-text-muted"
      />
      <div className="flex gap-1.5 bg-bg-raised rounded-full p-1 mb-3">
        {['despesa', 'receita'].map((t) => (
          <button
            key={t}
            onClick={() => setTipo(t)}
            className="flex-1 text-center text-[14px] py-2 rounded-full font-cond font-semibold uppercase tracking-wider"
            style={t === tipo ? { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' } : { color: 'var(--color-text-secondary)' }}
          >
            {t}
          </button>
        ))}
      </div>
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
        Criar categoria
      </button>
    </Overlay>
  )
}
