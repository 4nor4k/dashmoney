import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconChevronLeft, IconChevronRight, IconAdjustments, IconArrowDown, IconArrowUp, IconCheck, IconArrowBackUp, IconEdit, IconTrash, IconRepeat, IconPlus } from '@tabler/icons-react'
import { useData } from '../context/DataContext'
import { formatBRL } from '../lib/format'
import { hojeISO, mesAtual, somarMeses, nomeDoMes } from '../lib/datas'
import { statusReal, doMes, totaisDoMes, somar } from '../lib/financas'
import { useStoredState, memoria } from '../lib/useStoredState'
import SwipeableRow from '../components/SwipeableRow'
import Overlay from '../components/Overlay'
import PickerField from '../components/PickerField'

const FILTROS_INICIAIS = {
  tipo: 'despesa',
  contaId: '',
  categoriaId: '',
  statusFiltro: '',
  mesRef: mesAtual(),
  ordenacao: 'categoria',
}

export default function Transacoes() {
  const navigate = useNavigate()
  const {
    transacoes,
    categorias,
    contas,
    consolidarTransacao,
    desfazerConsolidacao,
    garantirRecorrenciasFixasAte,
    excluirTransacao,
  } = useData()
  // Em memória: os filtros sobrevivem ao ir editar uma transação e voltar,
  // mas recomeçam do mês atual quando o app é reaberto.
  const [filtrosTransacoes, setFiltrosTransacoes] = useStoredState('transacoes:filtros', FILTROS_INICIAIS, memoria)
  const { tipo: filtroTipo, contaId: filtroContaId, categoriaId: filtroCategoriaId, statusFiltro, mesRef, ordenacao } = filtrosTransacoes
  const [excluindo, setExcluindo] = useState(null)
  const [modalFiltros, setModalFiltros] = useState(false)
  const [sortState, setSortState] = useState({ col: null, dir: 1 })
  const hoje = hojeISO()

  // Um mês distante pode passar do buffer de ocorrências pré-geradas das
  // despesas/receitas fixas -- garante que elas apareçam mesmo assim.
  useEffect(() => {
    garantirRecorrenciasFixasAte(mesRef)
  }, [mesRef, garantirRecorrenciasFixasAte])

  function handleSort(col) {
    setSortState((prev) => {
      if (prev.col !== col) return { col, dir: 1 }
      if (prev.dir === 1) return { col, dir: -1 }
      return { col: null, dir: 1 }
    })
  }

  function setFiltroTipo(tipo) {
    setFiltrosTransacoes((f) => ({ ...f, tipo }))
  }
  function setFiltroContaId(contaId) {
    setFiltrosTransacoes((f) => ({ ...f, contaId }))
  }
  function setFiltroCategoriaId(categoriaId) {
    setFiltrosTransacoes((f) => ({ ...f, categoriaId }))
  }
  function setFiltroStatus(statusFiltro) {
    setFiltrosTransacoes((f) => ({ ...f, statusFiltro }))
  }
  function setOrdenacao(ordenacao) {
    setFiltrosTransacoes((f) => ({ ...f, ordenacao }))
  }

  const filtrosAtivos = !!filtroContaId || !!filtroCategoriaId || !!statusFiltro

  function mudarMes(delta) {
    setFiltrosTransacoes((f) => ({ ...f, mesRef: somarMeses(f.mesRef, delta) }))
  }

  // Transações do mês com os filtros de conta/categoria (sem filtrar tipo).
  const doMesFiltradas = useMemo(() => {
    let lista = doMes(transacoes, mesRef)
    if (filtroContaId) lista = lista.filter((t) => t.conta_id === filtroContaId)
    if (filtroCategoriaId) lista = lista.filter((t) => t.categoria_id === filtroCategoriaId)
    return lista
  }, [transacoes, mesRef, filtroContaId, filtroCategoriaId])

  const filtradas = useMemo(() => {
    let lista = doMesFiltradas.filter((t) => t.tipo === filtroTipo)
    if (statusFiltro) {
      lista = lista.filter((t) => {
        const label = statusReal(t, hoje)
        if (statusFiltro === 'pago') return label === 'pago' || label === 'recebido'
        return label === statusFiltro
      })
    }
    lista = [...lista].sort((a, b) => {
      if (ordenacao === 'valor') return b.valor - a.valor
      if (ordenacao === 'categoria') {
        const nomeA = categorias.find((c) => c.id === a.categoria_id)?.nome || ''
        const nomeB = categorias.find((c) => c.id === b.categoria_id)?.nome || ''
        return nomeA.localeCompare(nomeB)
      }
      return a.data.localeCompare(b.data)
    })
    return lista
  }, [doMesFiltradas, filtroTipo, statusFiltro, hoje, ordenacao, categorias])

  // Resumo com base na mesma lista que aparece na tela, então o total bate
  // sempre com o que está listado (mês, tipo e filtros ativos).
  const totalTipo = somar(filtradas)
  const totalPago = somar(filtradas.filter((t) => t.status !== 'pendente'))
  const totalPendente = somar(filtradas.filter((t) => t.status === 'pendente'))

  // Saldo do mês: receitas - despesas (respeita conta/categoria, soma os dois tipos)
  const saldoMes = totaisDoMes(doMesFiltradas, mesRef).saldo
  const corTipo = filtroTipo === 'receita' ? 'var(--color-hud-green)' : 'var(--color-hud-pink)'
  const labelTipo = filtroTipo === 'receita' ? 'Receitas' : 'Despesas'
  const labelPago = filtroTipo === 'receita' ? 'Recebido' : 'Pago'

  const { mes: nomeMes, ano } = nomeDoMes(mesRef)

  function handleExcluir(t) {
    if (t.recorrencia_id) {
      setExcluindo(t)
    } else {
      excluirTransacao(t.id, 'este')
    }
  }

  async function confirmarExclusao(modo) {
    await excluirTransacao(excluindo.id, modo)
    setExcluindo(null)
  }

  const linhas = filtradas.map((t) => {
    const cat = categorias.find((c) => c.id === t.categoria_id)
    const conta = contas.find((c) => c.id === t.conta_id)
    const statusLabel = statusReal(t, hoje)
    const vencido = statusLabel === 'vencido'
    const statusColor =
      t.status === 'pago' || t.status === 'recebido'
        ? { bg: 'var(--color-hud-green-dim)', text: 'var(--color-hud-green)' }
        : vencido
        ? { bg: 'var(--color-hud-orange-dim)', text: 'var(--color-hud-orange)' }
        : { bg: 'var(--bg-hi)', text: 'var(--color-text-secondary)' }
    return { t, cat, conta, vencido, statusLabel, statusColor }
  })

  // Ordenação da tabela desktop -- independente do "ordenar por" da barra lateral,
  // ativada clicando nos cabeçalhos de coluna (categoria/data/status/valor).
  // pago/recebido < vencido < pendente, pra "pagos, depois vencidos, depois pendentes".
  const statusRank = (label) => (label === 'pago' || label === 'recebido' ? 0 : label === 'vencido' ? 1 : 2)
  const linhasOrdenadas = useMemo(() => {
    if (!sortState.col) return linhas
    const arr = [...linhas]
    arr.sort((a, b) => {
      let res = 0
      if (sortState.col === 'categoria') res = (a.cat?.nome || '').localeCompare(b.cat?.nome || '')
      else if (sortState.col === 'data') res = a.t.data.localeCompare(b.t.data)
      else if (sortState.col === 'status') res = statusRank(a.statusLabel) - statusRank(b.statusLabel)
      else if (sortState.col === 'valor') res = a.t.valor - b.t.valor
      return res * sortState.dir
    })
    return arr
  }, [linhas, sortState])

  return (
    <div className="max-w-md lg:max-w-none mx-auto px-4 pt-4 pb-56 lg:px-9 lg:pt-7 lg:pb-10">
      <div className="flex items-center justify-between mb-3.5">
        <button onClick={() => navigate(-1)} className="text-text-secondary">
          <IconChevronLeft size={24} />
        </button>
        <span className="hud-title">Transações</span>
        <button onClick={() => setModalFiltros(true)} className="relative lg:hidden">
          <IconAdjustments size={24} style={{ color: filtrosAtivos ? 'var(--accent-color)' : 'var(--color-text-secondary)' }} />
          {filtrosAtivos && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full" style={{ background: 'var(--accent-color)' }} />
          )}
        </button>
        <button
          onClick={() => navigate('/transacoes/nova')}
          className="btn-hud hidden lg:flex items-center gap-1.5 text-[13px] px-4 py-2.5 rounded-xl"
        >
          <IconPlus size={14} /> Nova transação
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[236px_1fr] lg:gap-5 lg:items-start">
        {/* Painel de filtros -- fixo ao lado no desktop, some no mobile (vira modal) */}
        <div className="hidden lg:flex lg:flex-col lg:gap-4 hud-card rounded-2xl p-4">
          <div className="flex items-center justify-between bg-bg-raised rounded-lg px-2 py-2">
            <button onClick={() => mudarMes(-1)} className="text-text-secondary p-1"><IconChevronLeft size={15} /></button>
            <span className="hud-num text-hud-cyan text-[19px] uppercase">{nomeMes} {ano}</span>
            <button onClick={() => mudarMes(1)} className="text-text-secondary p-1"><IconChevronRight size={15} /></button>
          </div>

          <div>
            <p className="hud-label text-[11px] text-text-muted mb-1.5">Tipo</p>
            <div className="flex gap-1.5 bg-bg-raised rounded-full p-1">
              {['despesa', 'receita'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFiltroTipo(t)}
                  className="flex-1 text-center text-[13px] py-1.5 rounded-full font-cond font-semibold uppercase tracking-wider"
                  style={
                    filtroTipo === t
                      ? t === 'despesa'
                        ? { background: 'var(--accent-bg)', color: 'var(--color-hud-pink)', fontWeight: 700 }
                        : { background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', fontWeight: 700 }
                      : { color: 'var(--color-text-secondary)' }
                  }
                >
                  {t === 'despesa' ? 'Despesas' : 'Receitas'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="hud-label text-[11px] text-text-muted mb-1.5">Conta</p>
            <PickerField placeholder="Todas as contas" options={contas} value={filtroContaId} onChange={setFiltroContaId} />
          </div>
          <div>
            <p className="hud-label text-[11px] text-text-muted mb-1.5">Categoria</p>
            <PickerField placeholder="Todas as categorias" options={categorias} value={filtroCategoriaId} onChange={setFiltroCategoriaId} />
          </div>
          <div>
            <p className="hud-label text-[11px] text-text-muted mb-1.5">Status</p>
            <div className="flex gap-1.5 bg-bg-raised rounded-full p-1">
              {[
                { value: '', label: 'Todos' },
                { value: 'pago', label: 'Pagos' },
                { value: 'vencido', label: 'Vencidos' },
                { value: 'pendente', label: 'Pendentes' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFiltroStatus(opt.value)}
                  className="flex-1 text-center text-[12px] py-1.5 rounded-full font-cond font-semibold uppercase tracking-wide"
                  style={
                    statusFiltro === opt.value
                      ? opt.value === 'pago'
                        ? { background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', fontWeight: 700 }
                        : opt.value === 'vencido'
                        ? { background: 'var(--color-hud-orange-dim)', color: 'var(--color-hud-orange)', fontWeight: 700 }
                        : opt.value === 'pendente'
                        ? { background: 'var(--bg-hi)', color: 'var(--color-text-primary)', fontWeight: 700 }
                        : { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' }
                      : { color: 'var(--color-text-secondary)' }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="hud-label text-[11px] text-text-muted mb-1.5">Ordenar por</p>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value)}
              className="w-full bg-bg-raised border border-line rounded-lg px-3 py-2.5 text-sm outline-none"
            >
              <option value="data">Vencimento</option>
              <option value="valor">Valor</option>
              <option value="categoria">Categoria</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <p className="hud-label text-[11px] text-text-muted">
              Resumo de {labelTipo.toLowerCase()}{filtrosAtivos ? ' (filtro)' : ' do mês'}
            </p>
            <div className="bg-bg-raised rounded-lg px-3 py-3 flex items-center justify-between">
              <span className="text-[13px] text-text-secondary">Total</span>
              <span className="hud-num text-[17px]" style={{ color: corTipo }}>{formatBRL(totalTipo)}</span>
            </div>
            <div className="bg-bg-raised rounded-lg px-3 py-3 flex items-center justify-between">
              <span className="text-[13px] text-text-secondary">{labelPago}</span>
              <span className="hud-num text-[17px]">{formatBRL(totalPago)}</span>
            </div>
            <div className="bg-bg-raised rounded-lg px-3 py-3 flex items-center justify-between">
              <span className="text-[13px] text-text-secondary">Pendente</span>
              <span className="hud-num text-[17px]" style={{ color: 'var(--color-hud-orange)' }}>{formatBRL(totalPendente)}</span>
            </div>
            <div className="bg-bg-raised rounded-lg px-3 py-3 flex items-center justify-between">
              <span className="text-[13px] text-text-secondary">Saldo do mês</span>
              <span className="hud-num text-[17px]" style={{ color: saldoMes >= 0 ? 'var(--color-hud-green)' : 'var(--color-hud-red)' }}>{formatBRL(saldoMes)}</span>
            </div>
          </div>

          {filtrosAtivos && (
            <button
              onClick={() => {
                setFiltroContaId('')
                setFiltroCategoriaId('')
                setFiltroStatus('')
              }}
              className="text-[13px] text-text-secondary"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Coluna principal */}
        <div>
          <div className="lg:hidden flex items-center justify-between hud-card rounded-xl px-3.5 py-3 mb-3">
            <button onClick={() => mudarMes(-1)} className="text-text-secondary"><IconChevronLeft size={22} stroke={2.5} /></button>
            <span className="hud-num glow-cyan text-hud-cyan text-[24px] uppercase">{nomeMes} {ano}</span>
            <button onClick={() => mudarMes(1)} className="text-text-secondary"><IconChevronRight size={22} stroke={2.5} /></button>
          </div>

          <div className="lg:hidden flex gap-2 mb-3.5">
            <FilterBtn active={filtroTipo === 'despesa'} onClick={() => setFiltroTipo('despesa')} color="var(--color-hud-pink)" bg="var(--accent-bg)">
              <IconArrowUp size={17} stroke={2.5} /> Despesas
            </FilterBtn>
            <FilterBtn active={filtroTipo === 'receita'} onClick={() => setFiltroTipo('receita')} color="var(--color-hud-green)" bg="var(--color-hud-green-dim)">
              <IconArrowDown size={17} stroke={2.5} /> Receitas
            </FilterBtn>
          </div>

          <p className="lg:hidden hud-label text-[11px] text-text-muted mb-1.5">
            Resumo de {labelTipo.toLowerCase()}{filtrosAtivos ? ' (filtro)' : ' do mês'}
          </p>
          <div className="lg:hidden grid grid-cols-3 gap-2 mb-3.5">
            <div className="hud-card rounded-xl p-3 min-w-0">
              <p className="hud-label text-[10.5px] tracking-[0.08em] mb-1.5">Total</p>
              <p className="hud-num text-[18px] truncate" style={{ color: corTipo }}>{formatBRL(totalTipo)}</p>
            </div>
            <div className="hud-card rounded-xl p-3 min-w-0">
              <p className="hud-label text-[10.5px] tracking-[0.08em] mb-1.5">{labelPago}</p>
              <p className="hud-num text-[18px] truncate">{formatBRL(totalPago)}</p>
            </div>
            <div className="hud-card rounded-xl p-3 min-w-0">
              <p className="hud-label text-[10.5px] tracking-[0.08em] mb-1.5">Pendente</p>
              <p className="hud-num text-[18px] truncate" style={{ color: 'var(--color-hud-orange)' }}>{formatBRL(totalPendente)}</p>
            </div>
          </div>

          <div className="lg:hidden hud-card rounded-xl px-3.5 py-3 flex items-center justify-between mb-3.5">
            <span className="hud-label">Saldo do mês</span>
            <span className="hud-num text-[24px]" style={{ color: saldoMes >= 0 ? 'var(--color-hud-green)' : 'var(--color-hud-red)' }}>{formatBRL(saldoMes)}</span>
          </div>

          <div className="lg:hidden flex justify-between items-center mb-2">
            <span className="text-[12.5px] text-text-muted">Ordenar por</span>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value)}
              className="bg-transparent text-[12.5px] text-text-secondary font-semibold outline-none text-right min-w-[110px]"
            >
              <option value="data">vencimento</option>
              <option value="valor">valor</option>
              <option value="categoria">categoria</option>
            </select>
          </div>
          <p className="lg:hidden text-[12px] text-text-muted mb-2.5">Deslize um item pra pagar, editar ou excluir</p>

          {/* Lista mobile: swipe pra revelar ações */}
          <div className="lg:hidden flex flex-col gap-2">
            {linhas.length === 0 && (
              <p className="text-sm text-text-muted text-center py-6">Nenhuma transação nesse mês.</p>
            )}
            {linhas.map(({ t, cat, conta, statusLabel, statusColor }) => {
              const acoes = [
                { icon: IconEdit, bg: 'var(--bg-hi)', color: 'var(--color-text-secondary)', onClick: () => navigate('/transacoes/nova', { state: { editId: t.id } }) },
                { icon: IconTrash, bg: 'var(--color-hud-red-dim)', color: 'var(--color-hud-red)', onClick: () => handleExcluir(t) },
              ]
              if (t.status === 'pendente') {
                acoes.unshift({ icon: IconCheck, bg: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', onClick: () => consolidarTransacao(t.id) })
              } else if (t.status === 'pago' || t.status === 'recebido') {
                acoes.unshift({ icon: IconArrowBackUp, bg: 'var(--color-hud-yellow-dim)', color: 'var(--color-hud-yellow)', onClick: () => desfazerConsolidacao(t.id) })
              }

              return (
                <SwipeableRow key={t.id} actions={acoes}>
                  <div className="relative p-3.5 pl-4.5 flex items-center justify-between gap-2">
                    <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-0.5" style={{ height: '60%', width: 4 }}>
                      <span
                        className="flex-1 rounded-full"
                        style={{
                          background: t.tipo === 'despesa' ? 'var(--color-hud-pink)' : 'var(--color-hud-green)',
                          boxShadow: `0 0 8px 1px ${t.tipo === 'despesa' ? 'color-mix(in srgb, var(--color-hud-pink) 65%, transparent)' : 'color-mix(in srgb, var(--color-hud-green) 65%, transparent)'}`,
                        }}
                      />
                      <span
                        className="flex-1 rounded-full"
                        style={{
                          background: cat?.cor || 'var(--color-text-muted)',
                          boxShadow: `0 0 8px 1px ${cat?.cor ? `${cat.cor}a6` : 'transparent'}`,
                        }}
                      />
                    </div>
                    <div>
                      <p className="text-[15px] font-medium">
                        {t.anotacao || cat?.nome || 'Sem categoria'}
                        {t.parcela_atual ? ` · parcela ${t.parcela_atual}` : ''}
                      </p>
                      <p className="text-[12.5px] text-text-secondary mt-0.5">
                        {t.anotacao && cat?.nome ? `${cat.nome} · ` : ''}{conta?.nome} · {t.data.slice(8, 10)}/{t.data.slice(5, 7)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-md font-cond font-semibold uppercase tracking-wider"
                        style={{ background: statusColor.bg, color: statusColor.text }}
                      >
                        {statusLabel}
                      </span>
                      <span className="num text-base">{formatBRL(t.valor)}</span>
                    </div>
                  </div>
                </SwipeableRow>
              )
            })}
          </div>

          {/* Lista desktop: tabela com ações reveladas no hover */}
          <div className="hidden lg:block hud-card rounded-2xl overflow-hidden">
            <div className="grid grid-cols-[20px_1.6fr_1fr_1fr_84px_88px_100px] gap-2.5 px-4 py-3 hud-label text-[11px] text-text-muted border-b border-line">
              <span />
              <span>Descrição</span>
              <SortHeader label="Categoria" col="categoria" sortState={sortState} onSort={handleSort} />
              <span>Conta</span>
              <SortHeader label="Data" col="data" sortState={sortState} onSort={handleSort} />
              <SortHeader label="Status" col="status" sortState={sortState} onSort={handleSort} />
              <SortHeader label="Valor" col="valor" sortState={sortState} onSort={handleSort} align="right" />
            </div>
            {linhas.length === 0 && (
              <p className="text-sm text-text-muted text-center py-8">Nenhuma transação nesse mês.</p>
            )}
            {linhasOrdenadas.map(({ t, cat, conta, statusLabel, statusColor }) => (
              <div
                key={t.id}
                className="group relative grid grid-cols-[20px_1.6fr_1fr_1fr_84px_88px_100px] gap-2.5 items-center px-4 py-3 border-b border-line last:border-b-0 hover:bg-bg-raised"
              >
                <span className="w-2 h-2 rounded-full" style={{ background: t.tipo === 'despesa' ? 'var(--color-hud-pink)' : 'var(--color-hud-green)' }} />
                <span className="text-sm truncate">
                  {t.anotacao || cat?.nome || 'Sem categoria'}
                  {t.parcela_atual ? ` · parcela ${t.parcela_atual}` : ''}
                </span>
                <span className="text-[13px] text-text-secondary truncate flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: cat?.cor || 'var(--color-text-muted)' }}
                  />
                  <span className="truncate">{cat?.nome || '—'}</span>
                </span>
                <span className="text-[13px] text-text-secondary truncate">{conta?.nome}</span>
                <span className="num text-[14px] text-text-secondary">{t.data.slice(8, 10)}/{t.data.slice(5, 7)}</span>
                <span>
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-md whitespace-nowrap font-cond font-semibold uppercase tracking-wider"
                    style={{ background: statusColor.bg, color: statusColor.text }}
                  >
                    {statusLabel}
                  </span>
                </span>
                <span className="num text-[15px] text-right group-hover:opacity-0 transition-opacity">{formatBRL(t.valor)}</span>

                {/* Ações -- aparecem sobre a coluna de valor só no hover */}
                <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity bg-bg-raised pl-2">
                  {t.status === 'pendente' && (
                    <button
                      onClick={() => consolidarTransacao(t.id)}
                      className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)' }}
                      aria-label="Marcar como pago"
                    >
                      <IconCheck size={13} />
                    </button>
                  )}
                  {(t.status === 'pago' || t.status === 'recebido') && (
                    <button
                      onClick={() => desfazerConsolidacao(t.id)}
                      className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ background: 'var(--color-hud-yellow-dim)', color: 'var(--color-hud-yellow)' }}
                      aria-label="Desfazer confirmação"
                    >
                      <IconArrowBackUp size={13} />
                    </button>
                  )}
                  <button
                    onClick={() => navigate('/transacoes/nova', { state: { editId: t.id } })}
                    className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--bg-hi)', color: 'var(--color-text-secondary)' }}
                    aria-label="Editar"
                  >
                    <IconEdit size={12} />
                  </button>
                  <button
                    onClick={() => handleExcluir(t)}
                    className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--color-hud-red-dim)', color: 'var(--color-hud-red)' }}
                    aria-label="Excluir"
                  >
                    <IconTrash size={12} />
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {excluindo && (
        <Overlay onClose={() => setExcluindo(null)}>
          <div className="flex justify-center mb-3.5">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-bg)' }}>
              <IconRepeat size={20} style={{ color: 'var(--accent-color)' }} />
            </div>
          </div>
          <p className="hud-title text-[22px] text-center mb-2">Essa transação se repete</p>
          <p className="text-sm text-text-secondary text-center mb-5">
            {excluindo.anotacao || categorias.find((c) => c.id === excluindo.categoria_id)?.nome} · o que você quer excluir?
          </p>

          <button
            onClick={() => confirmarExclusao('este')}
            className="w-full bg-bg-raised rounded-xl p-3.5 mb-2 text-left"
          >
            <p className="text-[15px] font-medium">Somente este mês</p>
            <p className="text-[12.5px] text-text-muted mt-0.5">Os outros meses continuam como estavam</p>
          </button>

          <button
            onClick={() => confirmarExclusao('proximos')}
            className="w-full rounded-xl p-3.5 mb-4 text-left"
            style={{ background: 'var(--accent-bg)' }}
          >
            <p className="text-[15px] font-semibold" style={{ color: 'var(--accent-color)' }}>Este e os próximos meses</p>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--accent-color)', opacity: 0.8 }}>Remove todas as ocorrências futuras</p>
          </button>

          <button onClick={() => setExcluindo(null)} className="w-full text-sm text-text-secondary py-1.5">
            Cancelar
          </button>
        </Overlay>
      )}

      {modalFiltros && (
        <Overlay onClose={() => setModalFiltros(false)}>
          <p className="hud-title text-[22px] text-center mb-5">Filtrar transações</p>

          <p className="hud-label text-[11.5px] mb-2">Conta</p>
          <div className="mb-4">
            <PickerField
              placeholder="Todas as contas"
              options={contas}
              value={filtroContaId}
              onChange={setFiltroContaId}
            />
          </div>

          <p className="hud-label text-[11.5px] mb-2">Categoria</p>
          <div className="mb-4">
            <PickerField
              placeholder="Todas as categorias"
              options={categorias}
              value={filtroCategoriaId}
              onChange={setFiltroCategoriaId}
            />
          </div>

          <p className="hud-label text-[11.5px] mb-2">Status</p>
          <div className="flex gap-1.5 bg-bg-raised rounded-full p-1 mb-5">
            {[
              { value: '', label: 'Todos' },
              { value: 'pago', label: 'Pagos' },
              { value: 'vencido', label: 'Vencidos' },
              { value: 'pendente', label: 'Pendentes' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFiltroStatus(opt.value)}
                className="flex-1 text-center text-[12px] py-1.5 rounded-full font-cond font-semibold uppercase tracking-wide"
                style={
                  statusFiltro === opt.value
                    ? opt.value === 'pago'
                      ? { background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', fontWeight: 700 }
                      : opt.value === 'vencido'
                      ? { background: 'var(--color-hud-orange-dim)', color: 'var(--color-hud-orange)', fontWeight: 700 }
                      : opt.value === 'pendente'
                      ? { background: 'var(--bg-hi)', color: 'var(--color-text-primary)', fontWeight: 700 }
                      : { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' }
                    : { color: 'var(--color-text-secondary)' }
                }
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setModalFiltros(false)}
            className="btn-hud w-full rounded-xl py-3.5 text-[15px] mb-3"
          >
            Aplicar
          </button>
          {filtrosAtivos && (
            <button
              onClick={() => {
                setFiltroContaId('')
                setFiltroCategoriaId('')
                setFiltroStatus('')
              }}
              className="w-full text-sm text-text-secondary py-1.5"
            >
              Limpar filtros
            </button>
          )}
        </Overlay>
      )}
    </div>
  )
}

function SortHeader({ label, col, sortState, onSort, align }) {
  const active = sortState.col === col
  return (
    <button
      onClick={() => onSort(col)}
      className={`flex items-center gap-0.5 font-cond font-semibold text-[11px] uppercase tracking-[0.1em] hover:text-text-secondary transition-colors ${
        active ? 'text-text-primary' : 'text-text-muted'
      } ${align === 'right' ? 'justify-end w-full' : ''}`}
    >
      {label}
      {active && (sortState.dir === 1 ? <IconArrowUp size={11} /> : <IconArrowDown size={11} />)}
    </button>
  )
}

function FilterBtn({ active, onClick, children, color, bg }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 flex items-center justify-center gap-1.5 text-[15px] py-3 rounded-xl font-cond font-semibold uppercase tracking-wider"
      style={
        active
          ? { background: bg || 'var(--seg-active)', color: color || 'var(--color-text-primary)', boxShadow: `inset 0 0 0 1.5px ${color || 'var(--color-line)'}` }
          : { background: 'var(--color-bg-card)', color: 'var(--color-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--color-line)' }
      }
    >
      {children}
    </button>
  )
}
