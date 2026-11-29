import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'
import { criarTabela, avisarErro } from './tabela'
import { demo } from '../lib/mockData'
import { hojeISO, somarMeses } from '../lib/datas'
import { statusConsolidado } from '../lib/financas'
import { gerarOcorrencias, ocorrenciasFaltantes, cutoffPadrao } from '../lib/recorrencias'
import { CONTA_PADRAO, CATEGORIAS_PADRAO, NOME_OUTROS, ehOutros } from '../lib/padroes'

const DataContext = createContext(null)

// O banco continua organizado por perfil (perfil_id em tudo), mas o app usa
// um perfil só: o primeiro da conta. Se não existir, é criado no 1º acesso.
async function carregarPerfil(user) {
  const { data, error } = await supabase.from('perfis').select('*').order('criado_em').limit(1)
  if (avisarErro(error, 'carregar o perfil')) return null
  if (data?.length) return data[0]

  const { data: novo, error: erroNovo } = await supabase
    .from('perfis')
    .insert({ usuario_id: user.id, nome: 'Pessoal', cor: '#f5f5f3', cor_bg: '#2a2a28' })
    .select()
    .single()
  if (avisarErro(erroNovo, 'criar o perfil inicial') || !novo) return null

  // Primeiro acesso: já deixa a conta "Carteira" e categorias básicas.
  const [conta, cats] = await Promise.all([
    supabase.from('contas').insert({ perfil_id: novo.id, ...CONTA_PADRAO }),
    supabase.from('categorias').insert(CATEGORIAS_PADRAO.map((c) => ({ perfil_id: novo.id, ...c }))),
  ])
  avisarErro(conta.error, 'criar a conta Carteira')
  avisarErro(cats.error, 'criar as categorias iniciais')
  return novo
}

async function carregarDados(perfilId) {
  const doPerfil = (tabela) => supabase.from(tabela).select('*').eq('perfil_id', perfilId)
  const [contas, categorias, recorrencias, transacoes] = await Promise.all([
    doPerfil('contas'),
    doPerfil('categorias'),
    doPerfil('recorrencias'),
    doPerfil('transacoes').order('data'),
  ])
  for (const r of [contas, categorias, recorrencias, transacoes]) avisarErro(r.error, 'carregar os dados')
  return {
    contas: contas.data || [],
    categorias: categorias.data || [],
    recorrencias: recorrencias.data || [],
    transacoes: transacoes.data || [],
  }
}

export function DataProvider({ children }) {
  const { isDemo, user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [perfil, setPerfil] = useState(null)
  const [contas, setContas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [recorrencias, setRecorrencias] = useState([])
  const [transacoes, setTransacoes] = useState([])

  // Espelho sempre atualizado do estado, lido pelas ações (evita closures velhas).
  const estado = useRef({})
  estado.current = { perfil, contas, categorias, recorrencias, transacoes }

  // Geração de recorrências fixas roda em fila, uma de cada vez, pra duas
  // telas pedindo ao mesmo tempo não inserirem a mesma ocorrência duas vezes.
  const fila = useRef(Promise.resolve())
  const enfileirar = (tarefa) => {
    fila.current = fila.current.then(tarefa).catch((e) => console.error(e))
    return fila.current
  }

  const acoes = useMemo(() => {
    const tbl = (nome, chave, setLista) => criarTabela({ nome, chave, setLista, estado, isDemo })
    const contasT = tbl('contas', 'contas', setContas)
    const categoriasT = tbl('categorias', 'categorias', setCategorias)
    const recorrenciasT = tbl('recorrencias', 'recorrencias', setRecorrencias)
    const transacoesT = tbl('transacoes', 'transacoes', setTransacoes)
    const perfilId = () => estado.current.perfil?.id
    const buscar = (id) => estado.current.transacoes.find((t) => t.id === id)

    async function addCategoria({ nome, tipo, icone, cor, limite_mensal }) {
      const linha = { perfil_id: perfilId(), nome, tipo, icone, cor }
      // Só manda a coluna quando tem valor: o app funciona mesmo antes da
      // migration que cria limite_mensal ser rodada no Supabase.
      if (limite_mensal) linha.limite_mensal = limite_mensal
      const [nova] = (await categoriasT.inserir([linha], 'criar a categoria')) || []
      return nova ?? null
    }

    // Id da categoria "Outros" do tipo, criando se ainda não existir.
    async function categoriaOutros(tipo) {
      const existente = estado.current.categorias.find((c) => c.tipo === tipo && ehOutros(c))
      if (existente) return existente.id
      const nova = await addCategoria({ nome: NOME_OUTROS, tipo, icone: 'ti-dots', cor: '#8a8a87' })
      return nova?.id ?? null
    }

    function estenderFixas(cutoff = cutoffPadrao()) {
      return enfileirar(async () => {
        const { recorrencias, transacoes } = estado.current
        const novas = ocorrenciasFaltantes(recorrencias, transacoes, cutoff)
        if (novas.length) await transacoesT.inserir(novas, 'gerar as próximas despesas/receitas fixas')
      })
    }

    return {
      estenderFixas,

      // Garante que as fixas apareçam num mês distante (ex: anos à frente).
      // O corte é o dia 1º do mês seguinte, pra incluir vencimentos no dia 29-31.
      garantirRecorrenciasFixasAte(mesRef) {
        const cutoff = somarMeses(mesRef, 1) + '-01'
        return estenderFixas(cutoff > cutoffPadrao() ? cutoff : cutoffPadrao())
      },

      // ---------- Contas ----------
      async addConta({ nome, tipo, limite, icone, cor }) {
        const atuais = estado.current.contas
        const ordem = atuais.length ? Math.max(...atuais.map((c) => c.ordem ?? 0)) + 1 : 0
        const [nova] =
          (await contasT.inserir(
            [
              {
                perfil_id: perfilId(),
                nome,
                tipo,
                limite: tipo === 'cartao_credito' ? limite ?? 0 : null,
                icone: icone || (tipo === 'cartao_credito' ? 'ti-credit-card' : 'ti-building-bank'),
                cor: cor || '#8a8a87',
                ordem,
              },
            ],
            'criar a conta'
          )) || []
        return nova ?? null
      },

      updateConta: (id, patch) => contasT.atualizar([id], patch, 'atualizar a conta'),

      async reordenarContas(idsOrdenados) {
        const anterior = estado.current.contas
        setContas((prev) =>
          prev.map((c) => {
            const ordem = idsOrdenados.indexOf(c.id)
            return ordem === -1 ? c : { ...c, ordem }
          })
        )
        if (isDemo) return
        const res = await Promise.all(
          idsOrdenados.map((id, ordem) => supabase.from('contas').update({ ordem }).eq('id', id))
        )
        if (res.some((r) => avisarErro(r.error, 'reordenar as contas'))) setContas(anterior)
      },

      // O banco apaga as transações da conta em cascata; aqui só espelhamos.
      async deleteConta(id) {
        const removidas = estado.current.transacoes.filter((t) => t.conta_id === id)
        setTransacoes((prev) => prev.filter((t) => t.conta_id !== id))
        const ok = await contasT.remover([id], 'excluir a conta')
        if (!ok) setTransacoes((prev) => [...prev, ...removidas])
      },

      // ---------- Categorias ----------
      addCategoria,
      categoriaOutros,

      updateCategoria: (id, patch) => categoriasT.atualizar([id], patch, 'atualizar a categoria'),

      // As transações da categoria excluída passam pra "Outros", pra nada
      // ficar sem categoria. (Excluir a própria "Outros" deixa sem categoria,
      // que é o que o banco faz com on delete set null.)
      async deleteCategoria(id) {
        const cat = estado.current.categorias.find((c) => c.id === id)
        if (!cat) return
        const destino = ehOutros(cat) ? null : await categoriaOutros(cat.tipo)
        const afetadas = estado.current.transacoes.filter((t) => t.categoria_id === id).map((t) => t.id)
        if (destino && afetadas.length) {
          const ok = await transacoesT.atualizar(afetadas, { categoria_id: destino }, 'mover as transações para Outros')
          if (!ok) return
        }
        const ok = await categoriasT.remover([id], 'excluir a categoria')
        if (ok && !destino) setTransacoes((prev) => prev.map((t) => (t.categoria_id === id ? { ...t, categoria_id: null } : t)))
      },

      // ---------- Transações ----------
      // payload: campos da transação (inclusive status) + repetir ('fixa' |
      // 'parcelada' | null) + numeroParcelas. Numa recorrência, o status
      // escolhido vale só pra 1ª ocorrência; as próximas nascem em aberto.
      async addTransacao({ repetir, numeroParcelas, ...dados }) {
        const base = { perfil_id: perfilId(), tipo: 'despesa', status: 'pendente', data: hojeISO(), ...dados }

        if (repetir !== 'fixa' && repetir !== 'parcelada') {
          const salvas = await transacoesT.inserir([base], 'criar a transação')
          return salvas?.[0] ?? null
        }

        const parcelada = repetir === 'parcelada'
        const [rec] =
          (await recorrenciasT.inserir(
            [
              {
                perfil_id: base.perfil_id,
                tipo: repetir,
                valor_original: base.valor,
                data_inicio: base.data,
                numero_parcelas: parcelada ? Math.max(2, numeroParcelas || 2) : null,
                ativa: true,
              },
            ],
            'criar a recorrência'
          )) || []
        if (!rec) return null

        const ocorrencias = gerarOcorrencias(base, { repetir, numeroParcelas, recorrenciaId: rec.id })
        ocorrencias[0].status = base.status
        return transacoesT.inserir(ocorrencias, 'criar as transações recorrentes')
      },

      // modo 'proximos': aplica também às ocorrências futuras ainda em aberto
      // da mesma recorrência (menos data e status, que são de cada uma).
      async updateTransacao(id, patch, modo = 'este') {
        const atual = buscar(id)
        if (!atual) return
        await transacoesT.atualizar([id], patch, 'editar a transação')

        if (modo !== 'proximos' || !atual.recorrencia_id) return
        const { data: _data, status: _status, ...patchFuturo } = patch
        const futuras = estado.current.transacoes
          .filter(
            (t) =>
              t.id !== id &&
              t.recorrencia_id === atual.recorrencia_id &&
              t.data >= atual.data &&
              t.status === 'pendente'
          )
          .map((t) => t.id)
        if (futuras.length) await transacoesT.atualizar(futuras, patchFuturo, 'editar as transações futuras')
      },

      async consolidarTransacao(id) {
        const t = buscar(id)
        if (t) await transacoesT.atualizar([id], { status: statusConsolidado(t.tipo) }, 'confirmar o pagamento')
      },

      desfazerConsolidacao: (id) => transacoesT.atualizar([id], { status: 'pendente' }, 'desfazer o pagamento'),

      async excluirTransacao(id, modo = 'este') {
        const alvo = buscar(id)
        if (!alvo) return

        if (modo !== 'proximos' || !alvo.recorrencia_id) {
          await transacoesT.remover([id], 'excluir a transação')
          return
        }

        const ids = estado.current.transacoes
          .filter((t) => t.recorrencia_id === alvo.recorrencia_id && t.data >= alvo.data)
          .map((t) => t.id)
        await transacoesT.remover(ids, 'excluir as transações')
        // Desativa a recorrência, senão o buffer das fixas recria o que foi excluído.
        await recorrenciasT.atualizar([alvo.recorrencia_id], { ativa: false }, 'encerrar a recorrência')
      },
    }
  }, [isDemo])

  // Carregamento inicial: dados de exemplo no modo demo, Supabase quando logado.
  useEffect(() => {
    let cancelado = false

    async function carregar() {
      setLoading(true)
      let dados
      if (isDemo) {
        dados = demo()
      } else if (user) {
        const p = await carregarPerfil(user)
        dados = p ? { perfil: p, ...(await carregarDados(p.id)) } : null
      }
      if (cancelado) return

      setPerfil(dados?.perfil ?? null)
      setContas(dados?.contas ?? [])
      setCategorias(dados?.categorias ?? [])
      setRecorrencias(dados?.recorrencias ?? [])
      setTransacoes(dados?.transacoes ?? [])
      Object.assign(estado.current, dados ?? {})
      setLoading(false)

      // Sem await: entra na fila logo depois deste carregamento terminar.
      if (dados) acoes.estenderFixas()
    }

    enfileirar(carregar)
    return () => {
      cancelado = true
    }
  }, [isDemo, user, acoes])

  // Cor de destaque do app vem do perfil.
  useEffect(() => {
    if (!perfil) return
    document.documentElement.style.setProperty('--accent-color', perfil.cor)
    document.documentElement.style.setProperty('--accent-bg', perfil.cor_bg)
  }, [perfil])

  const contasOrdenadas = useMemo(
    () => [...contas].sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999)),
    [contas]
  )

  const value = {
    loading,
    perfil,
    contas: contasOrdenadas,
    categorias,
    transacoes,
    ...acoes,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData precisa estar dentro de um DataProvider')
  return ctx
}
