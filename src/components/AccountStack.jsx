import { useRef, useState } from 'react'

export default function AccountStack({ contas, mask }) {
  const [rot, setRot] = useState(0)
  const [fase, setFase] = useState('parado') // 'parado' | 'saindo' | 'entrando'
  const timeoutRef = useRef(null)

  if (contas.length === 0) {
    return (
      <div className="hud-card rounded-2xl p-4 mb-6 text-center">
        <p className="text-sm text-text-muted">Nenhuma conta ainda -- crie uma pelo botão "+".</p>
      </div>
    )
  }

  const atual = contas[rot % contas.length]

  function handleClick() {
    if (contas.length <= 1 || fase !== 'parado') return
    setFase('saindo')
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setRot((r) => r + 1)
      setFase('entrando')
      requestAnimationFrame(() => requestAnimationFrame(() => setFase('parado')))
    }, 260)
  }

  const style =
    fase === 'saindo'
      ? { transform: 'translateY(-40px) translateX(10px) rotate(10deg)', opacity: 0, transition: 'transform 0.26s cubic-bezier(.4,0,1,.6), opacity 0.26s ease' }
      : fase === 'entrando'
      ? { transform: 'translateY(16px)', opacity: 0, transition: 'none' }
      : { transform: 'translateY(0)', opacity: 1, transition: 'transform 0.28s cubic-bezier(.2,.7,.3,1), opacity 0.28s ease' }

  return (
    <div>
      {/* Mobile/tablet: um card por vez, toca pra girar -- como trocar de arma no HUD */}
      <div className="lg:hidden">
        <div className="mb-4" style={{ height: 112 }} onClick={handleClick}>
          <CartaoConta conta={atual} mask={mask} destaque style={style} />
        </div>
        {contas.length > 1 && (
          <div className="flex items-center justify-between -mt-2 mb-4 px-0.5">
            <p className="text-[11.5px] text-text-muted">Toque no card pra trocar de conta</p>
            <span className="num text-[13px] text-hud-pink">
              {(rot % contas.length) + 1}/{contas.length}
            </span>
          </div>
        )}
      </div>

      {/* Desktop: espaço sobra, mostra todas as contas lado a lado de uma vez */}
      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-3 lg:mb-6">
        {contas.map((c, i) => (
          <div key={c.id} style={{ height: 112 }}>
            <CartaoConta conta={c} mask={mask} destaque={i === 0} />
          </div>
        ))}
      </div>
    </div>
  )
}

function CartaoConta({ conta, mask, destaque, style }) {
  return (
    <div
      className={`rounded-2xl p-3.5 cursor-pointer h-full flex items-center gap-3.5 relative overflow-hidden ${destaque ? '' : 'hud-card'}`}
      style={{
        ...(destaque ? { background: 'var(--sunset)', boxShadow: '0 10px 30px -12px rgba(255,79,163,0.55)' } : {}),
        ...style,
      }}
    >
      {/* Ícone num "slot" com contorno grosso, como o da arma no HUD */}
      <div
        className="w-[68px] h-[68px] rounded-2xl flex items-center justify-center flex-shrink-0"
        style={
          destaque
            ? { background: '#ffd447', boxShadow: '0 0 0 3px #fff, 0 0 0 5px #07050c, 3px 5px 0 4px rgba(0,0,0,0.45)' }
            : { background: 'var(--color-bg-raised)', boxShadow: '0 0 0 2px var(--color-line)' }
        }
      >
        <i
          className={`ti ${conta.icone || 'ti-wallet'}`}
          style={{
            fontSize: 34,
            color: destaque ? '#ff4fa3' : 'var(--color-text-secondary)',
            filter: destaque ? 'drop-shadow(1.5px 2px 0 #07050c)' : 'none',
          }}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="font-cond font-bold uppercase tracking-[0.1em] text-[13px] truncate"
          style={{ color: destaque ? 'rgba(22,8,26,0.8)' : 'var(--color-text-secondary)' }}
        >
          {conta.nome}
        </p>
        <p className={`hud-num text-[30px] mt-1 truncate ${destaque ? 'text-white' : 'text-text-primary'}`}>
          {mask(conta.valorExibido)}
        </p>
        {conta.legenda && (
          <p
            className="font-cond uppercase tracking-wider text-[11px] mt-1"
            style={{ color: destaque ? 'rgba(22,8,26,0.7)' : 'var(--color-text-muted)' }}
          >
            {conta.legenda}
          </p>
        )}
      </div>
    </div>
  )
}
