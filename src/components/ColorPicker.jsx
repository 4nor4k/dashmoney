import { useState } from 'react'
import { IconTrash, IconCheck } from '@tabler/icons-react'
import { getPaleta, addCorPaleta, removeCorPaleta } from '../lib/colors'
import ColorWheel from './ColorWheel'

export default function ColorPicker({ value, onChange }) {
  const [paleta, setPaleta] = useState(getPaleta())
  const [removendo, setRemovendo] = useState(false)
  const [salvo, setSalvo] = useState(false)

  function handleSalvarCor() {
    addCorPaleta(value)
    setPaleta(getPaleta())
    setSalvo(true)
    setTimeout(() => setSalvo(false), 1200)
  }

  function handleRemoverDaPaleta(cor) {
    removeCorPaleta(cor)
    setPaleta(getPaleta())
  }

  return (
    <div>
      <div className="flex justify-center mb-3">
        <ColorWheel value={value} onChange={onChange} />
      </div>
      <p className="text-[13px] font-mono text-text-secondary text-center mb-3">{value}</p>

      <button
        onClick={handleSalvarCor}
        className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-cond font-semibold uppercase tracking-wider mb-4"
        style={{ background: salvo ? 'var(--color-hud-green-dim)' : 'var(--accent-bg)', color: salvo ? 'var(--color-hud-green)' : 'var(--accent-color)' }}
      >
        {salvo ? <IconCheck size={14} /> : null}
        {salvo ? 'Cor salva na paleta' : 'Salvar cor na paleta'}
      </button>

      {paleta.length > 0 && (
        <div className="mb-1">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[12.5px] text-text-muted">Sua paleta</p>
            <button onClick={() => setRemovendo((v) => !v)} className="text-[11.5px] text-text-muted">
              {removendo ? 'concluir' : 'excluir cores'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {paleta.map((cor) => (
              <button
                key={cor}
                onClick={() => (removendo ? handleRemoverDaPaleta(cor) : onChange(cor))}
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: removendo ? 'var(--color-hud-red-dim)' : cor, border: cor === value && !removendo ? '2px solid var(--color-text-primary)' : '2px solid transparent' }}
              >
                {removendo && <IconTrash size={12} color="var(--color-hud-red)" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
