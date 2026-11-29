import { createContext, useContext } from 'react'
import { useStoredState } from '../lib/useStoredState'

// Preferências do app que ligam/desligam recursos. Ficam salvas no
// aparelho (localStorage); desligar um recurso só esconde, não apaga dados.
const PreferenciasContext = createContext(null)

export function PreferenciasProvider({ children }) {
  const [limitesAtivos, setLimitesAtivos] = useStoredState('financeiro:limites-ativos', true)

  return (
    <PreferenciasContext.Provider value={{ limitesAtivos, setLimitesAtivos }}>
      {children}
    </PreferenciasContext.Provider>
  )
}

export function usePreferencias() {
  const ctx = useContext(PreferenciasContext)
  if (!ctx) throw new Error('usePreferencias precisa estar dentro de um PreferenciasProvider')
  return ctx
}
