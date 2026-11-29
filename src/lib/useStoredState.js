import { useEffect, useState } from 'react'

// useState que persiste no navegador. Usado pra estado de interface que
// precisa sobreviver à troca de tela (ex: filtros, conta da calculadora).
// storage: localStorage (permanente), sessionStorage (enquanto a aba estiver
// aberta) ou `memoria` (só até recarregar a página).
const mapa = new Map()
export const memoria = {
  getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
  setItem: (k, v) => mapa.set(k, v),
}

export function useStoredState(key, inicial, storage = localStorage) {
  const [valor, setValor] = useState(() => {
    try {
      const salvo = storage.getItem(key)
      return salvo !== null ? JSON.parse(salvo) : inicial
    } catch {
      return inicial
    }
  })

  useEffect(() => {
    try {
      storage.setItem(key, JSON.stringify(valor))
    } catch {
      // storage cheio ou bloqueado (aba anônima): segue só em memória
    }
  }, [key, valor, storage])

  return [valor, setValor]
}
