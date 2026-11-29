import { useState } from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'

// Campo de senha com o "olho" pra mostrar/ocultar o que está sendo digitado.
export default function CampoSenha({ className = '', ...props }) {
  const [visivel, setVisivel] = useState(false)

  return (
    <div className="relative">
      <input {...props} type={visivel ? 'text' : 'password'} className={`w-full pr-11 ${className}`} />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        className="absolute right-0 top-0 h-full px-3.5 flex items-center text-text-muted"
      >
        {visivel ? <IconEyeOff size={17} /> : <IconEye size={17} />}
      </button>
    </div>
  )
}
