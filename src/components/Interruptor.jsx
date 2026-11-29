// Linha de configuração com ícone, texto e chave liga/desliga.
export default function Interruptor({ icon: Icon, label, descricao, ativo, onClick, className = '' }) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={ativo}
      className={`w-full hud-card rounded-xl px-3.5 py-3 flex items-center justify-between gap-3 text-left ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon size={19} className="text-text-secondary flex-shrink-0" />
        <div className="min-w-0">
          <span className="text-sm block">{label}</span>
          {descricao && <span className="text-[11.5px] text-text-muted block">{descricao}</span>}
        </div>
      </div>
      <div className="w-10 h-[22px] rounded-full relative flex-shrink-0" style={{ background: ativo ? 'var(--accent-bg)' : 'var(--color-bg-raised)', boxShadow: ativo ? 'inset 0 0 0 1px var(--accent-color)' : 'inset 0 0 0 1px var(--color-line)' }}>
        <div
          className="w-4 h-4 rounded-full absolute top-[3px] transition-all"
          style={{ background: ativo ? 'var(--accent-color)' : 'var(--color-text-muted)', left: ativo ? 21 : 3, boxShadow: ativo ? '0 0 8px var(--accent-color)' : 'none' }}
        />
      </div>
    </button>
  )
}
