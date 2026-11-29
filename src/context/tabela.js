import { supabase } from '../lib/supabaseClient'

// Erros do Supabase nunca falham em silêncio: vão pro console e pro usuário.
export function avisarErro(error, contexto) {
  if (!error) return false
  console.error(`Erro em ${contexto}:`, error)
  alert(`Não foi possível ${contexto}. Detalhe: ${error.message || error}`)
  return true
}

let seq = 0
const idLocal = () => `local-${Date.now()}-${seq++}`

// CRUD otimista de uma tabela: atualiza a tela na hora e, se o banco
// recusar, desfaz. No modo demo, só mexe no estado em memória.
//
// `estado` é um ref com a versão mais recente das listas (pra rollback sem
// depender de closures velhas); `chave` é o nome da lista dentro dele.
export function criarTabela({ nome, chave, setLista, estado, isDemo }) {
  const atuais = () => estado.current[chave]

  return {
    async inserir(linhas, contexto) {
      let salvas
      if (isDemo) {
        salvas = linhas.map((l) => ({ id: idLocal(), ...l }))
      } else {
        const { data, error } = await supabase.from(nome).insert(linhas).select()
        if (avisarErro(error, contexto)) return null
        salvas = data || []
      }
      estado.current[chave] = [...atuais(), ...salvas]
      setLista((prev) => [...prev, ...salvas])
      return salvas
    },

    async atualizar(ids, patch, contexto) {
      const anteriores = atuais().filter((x) => ids.includes(x.id))
      setLista((prev) => prev.map((x) => (ids.includes(x.id) ? { ...x, ...patch } : x)))
      if (isDemo) return true
      const { error } = await supabase.from(nome).update(patch).in('id', ids)
      if (avisarErro(error, contexto)) {
        setLista((prev) => prev.map((x) => anteriores.find((a) => a.id === x.id) || x))
        return false
      }
      return true
    },

    async remover(ids, contexto) {
      const removidas = atuais().filter((x) => ids.includes(x.id))
      setLista((prev) => prev.filter((x) => !ids.includes(x.id)))
      if (isDemo) return true
      const { error } = await supabase.from(nome).delete().in('id', ids)
      if (avisarErro(error, contexto)) {
        setLista((prev) => [...prev, ...removidas])
        return false
      }
      return true
    },
  }
}
