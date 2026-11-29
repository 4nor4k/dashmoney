import { IconX } from '@tabler/icons-react'

export default function Overlay({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-[2px] flex items-end justify-center z-50" onClick={onClose}>
      <div
        className="w-full max-w-md bg-bg-card rounded-t-3xl p-5 pb-8 max-h-[92vh] overflow-y-auto"
        style={{ borderTop: '2px solid var(--accent-color)', boxShadow: '0 -10px 40px -10px rgba(255,79,163,0.35)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-1">
          <button onClick={onClose} className="text-text-secondary">
            <IconX size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
