import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  IconEye,
  IconEyeOff,
  IconChevronRight,
  IconChevronLeft,
  IconArrowDown,
  IconArrowUp,
  IconStarFilled,
} from '@tabler/icons-react'
import { useData } from '../context/DataContext'
import { usePreferencias } from '../context/PreferenciasContext'
import { formatBRL } from '../lib/format'
import { hojeISO, mesAtual, somarMeses, nomeDoMes } from '../lib/datas'
import {
  resumoContas,
  saldoTotal,
  totaisDoMes,
  despesasPorCategoria,
  doMes,
  limitesDoMes,
  nivelDeAlerta,
} from '../lib/financas'
import { useStoredState } from '../lib/useStoredState'

export default function Dashboard() {
  const { contas, categorias, transacoes, garantirRecorrenciasFixasAte } = useData()
  const { limitesAtivos } = usePreferencias()

  const [valuesHidden, setValuesHidden] = useStoredState('financeiro:valores-ocultos', true)
  const mask = (value) => (valuesHidden ? '••••' : value)
  const [mesRef, setMesRef] = useState(mesAtual)

  // Um mês distante pode passar do buffer de ocorrências pré-geradas das
  // despesas/receitas fixas -- garante que elas apareçam mesmo assim.
  useEffect(() => {
    garantirRecorrenciasFixasAte(mesRef)
  }, [mesRef, garantirRecorrenciasFixasAte])

  const hoje = hojeISO()
  const { mes: nomeMes, ano: anoLabel } = nomeDoMes(mesRef)

  const resumo = useMemo(() => resumoContas(contas, transacoes), [contas, transacoes])
  const { receitas: receitasMes, despesas: despesasMes } = useMemo(() => totaisDoMes(transacoes, mesRef), [transacoes, mesRef])
  const porCategoria = useMemo(() => despesasPorCategoria(transacoes, categorias, mesRef), [transacoes, categorias, mesRef])
  const limites = useMemo(() => limitesDoMes(transacoes, categorias, mesRef), [transacoes, categorias, mesRef])
  const estrelas = nivelDeAlerta(receitasMes, despesasMes)
  const saldo = saldoTotal(contas, resumo)

  const proximasTransacoes = doMes(transacoes, mesRef)
    .filter((t) => t.tipo === 'despesa' && t.status === 'pendente')
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 3)

  return (
    <div className="max-w-md lg:max-w-none mx-auto px-4 pt-4 pb-56 lg:px-9 lg:pt-7 lg:pb-10">
      {/* Topo: mês centralizado */}
      <div className="flex items-center justify-center gap-1 pt-1">
        <button onClick={() => setMesRef((m) => somarMeses(m, -1))} className="text-text-secondary p-1.5" aria-label="Mês anterior">
          <IconChevronLeft size={20} stroke={2.5} />
        </button>
        <span className="hud-num text-hud-lilac text-[26px] uppercase min-w-[180px] text-center">
          {nomeMes} {anoLabel}
        </span>
        <button onClick={() => setMesRef((m) => somarMeses(m, 1))} className="text-text-secondary p-1.5" aria-label="Próximo mês">
          <IconChevronRight size={20} stroke={2.5} />
        </button>
      </div>

      {/* Primeira vista: saldo centralizado, com respiro antes do resto */}
      <div className="flex flex-col items-center text-center mt-10 mb-12">
        <div className="flex items-center gap-2.5 mb-2.5">
          <span className="hud-label">Saldo atual</span>
          <button
            onClick={() => setValuesHidden(!valuesHidden)}
            className="text-text-muted"
            aria-label={valuesHidden ? 'Mostrar valores' : 'Ocultar valores'}
          >
            {valuesHidden ? <IconEyeOff size={17} /> : <IconEye size={17} />}
          </button>
        </div>
        <span className="hud-num block text-[clamp(44px,14vw,64px)] text-text-primary">
          {mask(formatBRL(saldo))}
        </span>
        <NivelProcurado estrelas={estrelas} />
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-6">
        <StatHud label="Entradas" valor={mask(formatBRL(receitasMes))} cor="var(--color-hud-green)" icon={IconArrowDown} />
        <StatHud label="Saídas" valor={mask(formatBRL(despesasMes))} cor="var(--color-hud-pink)" icon={IconArrowUp} />
      </div>

      <DespesasPorCategoria itens={porCategoria} total={despesasMes} mask={mask} />

      {limitesAtivos && (
        <div className="mt-4">
          <LimitesDoMes limites={limites} mask={mask} />
        </div>
      )}

      <div className="flex items-center justify-between mb-2.5 mt-7">
        <p className="hud-label">{mesRef === mesAtual() ? 'Próximas transações' : 'Transações pendentes'}</p>
        <Link to="/transacoes" className="text-xs font-semibold text-hud-pink flex items-center gap-0.5 uppercase tracking-wider font-cond">
          Ver todas <IconChevronRight size={14} />
        </Link>
      </div>
      <div className="hud-card rounded-2xl overflow-hidden">
        {proximasTransacoes.length === 0 && (
          <p className="text-sm text-text-muted p-4">Nenhuma transação pendente.</p>
        )}
        {proximasTransacoes.map((t, i) => {
          const cat = categorias.find((c) => c.id === t.categoria_id)
          const vencido = t.data < hoje
          return (
            <Link
              to="/transacoes"
              key={t.id}
              className={`flex items-center justify-between gap-3 px-4 py-3.5 ${
                i < proximasTransacoes.length - 1 ? 'border-b border-line' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="num text-[13px] w-11 text-center rounded-md py-1 flex-shrink-0"
                  style={
                    vencido
                      ? { background: 'var(--color-hud-red-dim)', color: 'var(--color-hud-red)' }
                      : { background: 'var(--color-hud-lilac-dim)', color: 'var(--color-hud-lilac)' }
                  }
                >
                  {t.data.slice(8, 10)}/{t.data.slice(5, 7)}
                </span>
                <span className="text-[15px] truncate">{t.anotacao || cat?.nome || 'Sem categoria'}</span>
              </div>
              <span className="num text-base flex-shrink-0">{mask(formatBRL(t.valor))}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

// Estrelas de "procurado": acendem conforme o gasto do mês se aproxima (ou
// passa) da receita. Zero estrelas = tudo tranquilo.
function NivelProcurado({ estrelas }) {
  return (
    <div className="flex items-center justify-center gap-2.5 mt-4">
      <div className="flex gap-1" aria-label={`Nível de alerta ${estrelas} de 5`}>
        {[0, 1, 2, 3, 4].map((i) => {
          const acesa = i < estrelas
          return (
            <IconStarFilled
              key={i}
              size={18}
              style={{
                color: acesa ? 'var(--color-hud-blue)' : 'var(--color-bg-raised)',
              }}
            />
          )
        })}
      </div>
      <span className="text-[11px] text-text-muted font-cond uppercase tracking-wider">
        {estrelas === 0 ? 'Gastos sob controle' : estrelas >= 4 ? 'Gastando mais do que entra' : 'Nível de alerta'}
      </span>
    </div>
  )
}

function StatHud({ label, valor, cor, icon: Icon }) {
  return (
    <div className="hud-card rounded-2xl p-3.5">
      <div className="flex items-center gap-2 mb-2.5">
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `color-mix(in srgb, ${cor} 16%, transparent)`, color: cor }}
        >
          <Icon size={17} stroke={2.5} />
        </span>
        <span className="hud-label text-[11.5px]">{label}</span>
      </div>
      <p className="hud-num text-[26px] truncate" style={{ color: cor }}>
        {valor}
      </p>
    </div>
  )
}

// Barra única dividida por categoria (maior primeiro). Tocar num pedaço mostra
// embaixo o nome e o valor dela, com um colchete apontando o pedaço escolhido.
// Deslizar o card pro lado troca de categoria (esquerda = próxima, direita =
// anterior); tocar no quadro de baixo também passa pra próxima.
const LIMIAR_DESLIZE = 45 // px de arrasto pra contar como deslize

function DespesasPorCategoria({ itens, total, mask }) {
  const [selId, setSelId] = useState(null)
  const [arrasto, setArrasto] = useState(0) // deslocamento do dedo, em px
  const [entrada, setEntrada] = useState(null) // de que lado a nova categoria entra
  const gesto = useRef(null)
  const ignorarClique = useRef(false)

  if (itens.length === 0) {
    return (
      <div className="hud-card rounded-2xl p-4">
        <p className="hud-label mb-2">Despesas por categoria</p>
        <p className="text-sm text-text-muted">Sem despesas nesse mês.</p>
      </div>
    )
  }

  const soma = itens.reduce((acc, x) => acc + x.valor, 0) || 1
  // Se a categoria escolhida sumiu (trocou de mês), volta pra maior.
  const selIdx = Math.max(0, itens.findIndex((x) => x.categoria.id === selId))
  const sel = itens[selIdx]

  let acumulado = 0
  const fatias = itens.map((x) => {
    const inicio = acumulado
    const largura = (x.valor / soma) * 100
    acumulado += largura
    return { ...x, inicio, largura }
  })
  const fatiaSel = fatias[selIdx]

  function selecionar(idx, lado) {
    setEntrada(lado)
    setSelId(itens[idx].categoria.id)
  }
  // passo +1 = próxima, -1 = anterior (dá a volta nas pontas)
  function ir(passo) {
    selecionar((selIdx + passo + itens.length) % itens.length, passo > 0 ? 'direita' : 'esquerda')
  }

  // Gesto: só vira deslize se o movimento for mais horizontal que vertical,
  // assim rolar a tela pra baixo continua funcionando.
  function onPointerDown(e) {
    ignorarClique.current = false
    gesto.current = { x: e.clientX, y: e.clientY, dx: 0, horizontal: null }
  }
  function onPointerMove(e) {
    const g = gesto.current
    if (!g) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (g.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      g.horizontal = Math.abs(dx) > Math.abs(dy)
      if (g.horizontal) e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    if (g.horizontal) {
      g.dx = dx
      setArrasto(dx)
    }
  }
  function onPointerUp() {
    const g = gesto.current
    gesto.current = null
    setArrasto(0)
    if (!g?.horizontal) return
    ignorarClique.current = true // o soltar do dedo não vale como toque
    if (g.dx <= -LIMIAR_DESLIZE) ir(1)
    else if (g.dx >= LIMIAR_DESLIZE) ir(-1)
  }

  return (
    <div
      className="hud-card rounded-2xl p-4 select-none"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={(e) => {
        if (ignorarClique.current) {
          e.stopPropagation()
          ignorarClique.current = false
        }
      }}
    >
      <div className="flex items-baseline justify-between mb-3">
        <p className="hud-label">Despesas por categoria</p>
        <span className="num text-[13px] text-text-muted">{itens.length} categorias</span>
      </div>

      {/* A barra */}
      <div className="flex h-7 rounded-lg overflow-hidden">
        {fatias.map((f, i) => (
          <button
            key={f.categoria.id}
            onClick={() => selecionar(i, i > selIdx ? 'direita' : 'esquerda')}
            aria-label={`${f.categoria.nome}: ${Math.round(f.largura)}%`}
            className="h-full flex-shrink-0 transition-opacity"
            style={{
              width: `${f.largura}%`,
              background: f.categoria.cor,
              opacity: i === selIdx ? 1 : 0.3,
              // divisória escura entre os pedaços, desenhada por dentro pra não deslocar o colchete
              boxShadow: i < fatias.length - 1 ? 'inset -2px 0 0 var(--color-bg-card)' : 'none',
            }}
          />
        ))}
      </div>

      {/* Colchete ligando o pedaço escolhido ao quadro de baixo */}
      <div className="relative h-4">
        <div
          className="absolute top-1 h-2 transition-all duration-300"
          style={{
            left: `${fatiaSel.inicio}%`,
            width: `max(${fatiaSel.largura}%, 6px)`,
            border: `2px solid ${sel.categoria.cor}`,
            borderTop: 'none',
            borderRadius: '0 0 4px 4px',
          }}
        />
        <div
          className="absolute top-3 w-0.5 h-1 transition-all duration-300"
          style={{ left: `calc(${fatiaSel.inicio + fatiaSel.largura / 2}% - 1px)`, background: sel.categoria.cor }}
        />
      </div>

      {/* Quadro da categoria escolhida: acompanha o dedo e desliza pra dentro ao trocar */}
      <button
        onClick={() => ir(1)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') ir(1)
          if (e.key === 'ArrowLeft') ir(-1)
        }}
        aria-label={`${sel.categoria.nome}. Deslize ou toque para ver outra categoria`}
        className="w-full rounded-xl px-3.5 py-3 text-left overflow-hidden"
        style={{
          background: 'var(--color-bg-raised)',
          boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${sel.categoria.cor} 55%, transparent)`,
        }}
      >
        <span
          key={sel.categoria.id}
          className="flex items-center justify-between gap-3"
          style={{
            transform: `translateX(${arrasto * 0.6}px)`,
            opacity: 1 - Math.min(Math.abs(arrasto) / 220, 0.6),
            transition: arrasto ? 'none' : 'transform 0.2s ease, opacity 0.2s ease',
            animation: entrada ? `${entrada === 'direita' ? 'entra-da-direita' : 'entra-da-esquerda'} 0.22s ease-out` : 'none',
          }}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <i className={`ti ${sel.categoria.icone}`} style={{ fontSize: 22, color: sel.categoria.cor }} />
            <span className="min-w-0">
              <span className="block font-cond font-bold uppercase tracking-[0.08em] text-[16px] truncate">{sel.categoria.nome}</span>
              <span className="block text-[12px] text-text-muted">
                {Math.round((sel.valor / (total || soma)) * 100)}% das saídas · {selIdx + 1}/{itens.length}
              </span>
            </span>
          </span>
          <span className="hud-num text-[24px] flex-shrink-0">{mask(formatBRL(sel.valor))}</span>
        </span>
      </button>
      <p className="text-[11.5px] text-text-muted text-center mt-2">Deslize para o lado para ver as outras categorias</p>
    </div>
  )
}

// Quanto já foi usado do limite mensal de cada categoria. Pêssego a partir
// de 80%, coral quando passa do limite.
function LimitesDoMes({ limites, mask }) {
  if (limites.length === 0) {
    return (
      <Link to="/categorias" className="flex items-center justify-between hud-card rounded-2xl px-4 py-3.5 mb-4 text-sm text-text-secondary">
        Defina limites de gasto por categoria
        <IconChevronRight size={15} />
      </Link>
    )
  }

  return (
    <div className="hud-card rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <p className="hud-label">Limites do mês</p>
        <Link to="/categorias" className="text-xs font-semibold text-hud-pink flex items-center gap-0.5 uppercase tracking-wider font-cond">
          Editar <IconChevronRight size={14} />
        </Link>
      </div>
      <div className="flex flex-col gap-4">
        {limites.map(({ categoria, gasto, limite, pct }) => {
          const cor = pct >= 1 ? 'var(--color-hud-red)' : pct >= 0.8 ? 'var(--color-hud-peach)' : categoria.cor
          const restante = limite - gasto
          return (
            <div key={categoria.id}>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="flex items-center gap-2 text-sm min-w-0">
                  <i className={`ti ${categoria.icone}`} style={{ fontSize: 16, color: categoria.cor }} />
                  <span className="truncate">{categoria.nome}</span>
                </span>
                <span className="num text-[13px] flex-shrink-0">
                  {mask(formatBRL(gasto))} <span className="text-text-muted">/ {mask(formatBRL(limite))}</span>
                </span>
              </div>
                            <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: 'var(--color-bg-raised)' }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.min(pct, 1) * 100}%`, background: cor }}
                />
              </div>
              <p className="text-[11.5px] mt-1.5" style={{ color: pct >= 1 ? 'var(--color-hud-red)' : 'var(--color-text-muted)' }}>
                {restante >= 0 ? `Resta ${mask(formatBRL(restante))}` : `Passou ${mask(formatBRL(-restante))} do limite`}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
