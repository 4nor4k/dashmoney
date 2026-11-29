import { IconTrash, IconBackspace, IconX } from '@tabler/icons-react'
import { useStoredState } from '../lib/useStoredState'

const KEYS = [
  ['(', ')', '%', 'back'],
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', ',', '+', '='],
]

const LABEL = { '/': '÷', '-': '−' }

function safeEval(str) {
  if (!str) return '0'
  let clean = str.replace(/,/g, '.')
  if (!/^[0-9+\-*/().%\s]+$/.test(clean)) return '0'
  clean = clean.replace(/(\d+(\.\d+)?)%/g, '($1/100)')
  try {
    const val = Function('"use strict";return (' + clean + ')')()
    if (typeof val !== 'number' || !isFinite(val)) return '0'
    return String(Math.round(val * 10000) / 10000)
  } catch {
    return '...'
  }
}

export default function Calculadora() {
  // Fica salvo na sessão, então o cálculo continua ao trocar de tela.
  const [expr, setExpr] = useStoredState('financeiro:calculadora', '', sessionStorage)

  const result = safeEval(expr)

  function pressKey(k) {
    if (k === 'back') return setExpr((e) => e.slice(0, -1))
    if (k === '=') return setExpr(safeEval(expr).replace('.', ','))
    setExpr((e) => e + k)
  }

  return (
    <div className="max-w-md lg:max-w-2xl mx-auto px-4 pt-4 pb-56 lg:px-9 lg:pt-7 lg:pb-10">
      <div className="flex items-center justify-between mb-5">
        <span className="hud-title">Calculadora</span>
        <button onClick={() => setExpr('')} className="text-text-secondary">
          <IconTrash size={22} />
        </button>
      </div>

      <div className="hud-card rounded-2xl p-5 mb-4 min-h-[130px] flex flex-col justify-end">
        <p className="num text-lg text-text-secondary text-right mb-2 break-all">
          {expr ? expr.replace(/\*/g, ' X ').replace(/\//g, ' ÷ ') : '0'}
        </p>
        <p className="hud-num text-hud-green glow-green text-[52px] text-right break-all">{result}</p>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {KEYS.flat().map((k) => {
          const isOp = ['(', ')', '%', '/', '*', '-', '+'].includes(k)
          const isEquals = k === '='
          return (
            <button
              key={k}
              onClick={() => pressKey(k)}
              className="aspect-square rounded-2xl text-[26px] font-cond font-semibold flex items-center justify-center active:scale-95 transition-transform"
              style={
                isEquals
                  ? { background: 'var(--sunset)', color: '#fff', boxShadow: '0 0 0 2px #07050c, 0 4px 0 2px rgba(0,0,0,0.55)' }
                  : isOp || k === 'back'
                  ? { background: 'var(--color-bg-card)', color: k === 'back' ? 'var(--color-text-secondary)' : 'var(--accent-color)', boxShadow: 'inset 0 0 0 1px var(--color-line)' }
                  : { background: 'var(--color-bg-raised)', color: 'var(--color-text-primary)' }
              }
            >
              {k === 'back' ? <IconBackspace size={24} /> : k === '*' ? <IconX size={22} stroke={2.5} /> : LABEL[k] || k}
            </button>
          )
        })}
      </div>

      <p className="text-[12px] text-text-muted text-center mt-4">
        O cálculo continua salvo ao trocar de tela — só some ao tocar na lixeira
      </p>
    </div>
  )
}
