// Linha de configuração com ícone, texto e chave liga/desliga.
export default function Interruptor({ icon: Icon, label, descricao, ativo, onClick, className = '' }) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={ativo}
      className={`w-full bg-bg-card rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 text-left ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon size={17} className="text-text-secondary flex-shrink-0" />
        <div className="min-w-0">
          <span className="text-xs block">{label}</span>
          {descricao && <span className="text-[10px] text-text-muted block">{descricao}</span>}
        </div>
      </div>
      <div className="w-9 h-5 rounded-full relative flex-shrink-0" style={{ background: ativo ? 'var(--accent-bg)' : '#1a1a1a' }}>
        <div
          className="w-4 h-4 rounded-full absolute top-0.5 transition-all"
          style={{ background: ativo ? 'var(--accent-color)' : '#5c5c59', left: ativo ? 18 : 2 }}
        />
      </div>
    </button>
  )
}
