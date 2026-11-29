import { useEffect, useState } from 'react'

// Input que só salva quando você sai do campo (ou aperta Enter), em vez de
// mandar uma atualização pro banco a cada letra digitada.
export default function CampoTexto({ valor, onSalvar, ...props }) {
  const [texto, setTexto] = useState(valor ?? '')

  useEffect(() => setTexto(valor ?? ''), [valor])

  function salvar() {
    const limpo = texto.trim()
    if (!limpo) return setTexto(valor ?? '') // nome vazio: volta ao anterior
    if (limpo !== valor) onSalvar(limpo)
  }

  return (
    <input
      {...props}
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={salvar}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}
