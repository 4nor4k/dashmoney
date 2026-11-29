import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconMenu2, IconEye, IconEyeOff, IconChevronRight, IconChevronLeft } from '@tabler/icons-react'
import { useData } from '../context/DataContext'
import { usePreferencias } from '../context/PreferenciasContext'
import { formatBRL } from '../lib/format'
import { hojeISO, mesAtual, somarMeses, nomeDoMes } from '../lib/datas'
import { resumoContas, saldoTotal, totaisDoMes, despesasPorCategoria, balancoAnual, ehCartao, doMes, limitesDoMes } from '../lib/financas'
import { useStoredState } from '../lib/useStoredState'
import AccountStack from '../components/AccountStack'
import SideMenu from '../components/SideMenu'

const MESES_ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export default function Dashboard() {
  const { contas, categorias, transacoes, garantirRecorrenciasFixasAte } = useData()
  const { limitesAtivos } = usePreferencias()

  const [valuesHidden, setValuesHidden] = useStoredState('financeiro:valores-ocultos', true)
  const mask = (value) => (valuesHidden ? '••••' : value)
  const [menuAberto, setMenuAberto] = useState(false)
  const [mesRef, setMesRef] = useState(mesAtual)

  // Um mês distante pode passar do buffer de ocorrências pré-geradas das
  // despesas/receitas fixas -- garante que elas apareçam mesmo assim.
  useEffect(() => {
    garantirRecorrenciasFixasAte(mesRef)
  }, [mesRef, garantirRecorrenciasFixasAte])

  const hoje = hojeISO()
  const anoAtual = Number(mesRef.slice(0, 4))
  const mesAtualIdx = Number(mesRef.slice(5, 7)) - 1
  const { mes: nomeMes, ano: anoLabel } = nomeDoMes(mesRef)

  const resumo = useMemo(() => resumoContas(contas, transacoes), [contas, transacoes])
  const { receitas: receitasMes, despesas: despesasMes } = useMemo(() => totaisDoMes(transacoes, mesRef), [transacoes, mesRef])
  const porCategoria = useMemo(() => despesasPorCategoria(transacoes, categorias, mesRef), [transacoes, categorias, mesRef])
  const totalCategorias = porCategoria.reduce((acc, x) => acc + x.valor, 0) || 1
  const limites = useMemo(() => limitesDoMes(transacoes, categorias, mesRef), [transacoes, categorias, mesRef])
  const balancoPorMes = useMemo(() => balancoAnual(transacoes, anoAtual), [transacoes, anoAtual])
  const maiorValorMes = Math.max(...balancoPorMes.flatMap((m) => [m.despesa, m.receita]), 1)

  const contasParaStack = contas.map((c) => ({
    id: c.id,
    nome: c.nome,
    valorExibido: formatBRL(ehCartao(c) ? resumo[c.id]?.disponivel : resumo[c.id]?.saldo),
    legenda: ehCartao(c) ? 'disponível' : null,
  }))

  const proximasTransacoes = doMes(transacoes, mesRef)
    .filter((t) => t.tipo === 'despesa' && t.status === 'pendente')
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 3)

  return (
    <div className="noise-bg max-w-md lg:max-w-none mx-auto px-4 pt-4 pb-56 lg:px-9 lg:pt-7 lg:pb-10">
      <div className="grid grid-cols-[1fr_auto_1fr] lg:flex lg:items-center lg:justify-between items-center mb-5 pt-1">
        <div />
        <div className="flex items-center gap-1 bg-bg-card rounded-full px-1 py-1">
          <button onClick={() => setMesRef((m) => somarMeses(m, -1))} className="text-text-secondary p-1.5">
            <IconChevronLeft size={15} />
          </button>
          <span className="text-xs font-medium capitalize px-1 min-w-[92px] text-center">
            {nomeMes} {anoLabel}
          </span>
          <button onClick={() => setMesRef((m) => somarMeses(m, 1))} className="text-text-secondary p-1.5">
            <IconChevronRight size={15} />
          </button>
        </div>
        <div className="flex justify-end lg:hidden">
          <button onClick={() => setMenuAberto(true)} className="text-text-secondary">
            <IconMenu2 size={20} />
          </button>
        </div>
      </div>

      {menuAberto && <SideMenu onClose={() => setMenuAberto(false)} />}

      <div className="mb-6">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="text-sm text-text-secondary">Saldo atual</span>
          <button onClick={() => setValuesHidden(!valuesHidden)} className="text-text-muted">
            {valuesHidden ? <IconEyeOff size={15} /> : <IconEye size={15} />}
          </button>
        </div>
        <span className="text-[42px] font-medium tracking-tight text-text-primary block leading-none">
          {mask(formatBRL(saldoTotal(contas, resumo)))}
        </span>
      </div>

      <AccountStack contas={contasParaStack} mask={mask} />

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div className="bg-bg-card rounded-2xl p-4">
          <p className="text-xs text-text-secondary mb-2">Receitas</p>
          <p className="text-xl font-medium" style={{ color: '#7fd88f' }}>{mask(formatBRL(receitasMes))}</p>
        </div>
        <div className="bg-bg-card rounded-2xl p-4">
          <p className="text-xs text-text-secondary mb-2">Despesas</p>
          <p className="text-xl font-medium">{mask(formatBRL(despesasMes))}</p>
        </div>
      </div>

      {limitesAtivos && <LimitesDoMes limites={limites} mask={mask} />}

      <ChartsCarousel
        despesasPorCategoria={porCategoria}
        totalCategorias={totalCategorias}
        balancoPorMes={balancoPorMes}
        maiorValorMes={maiorValorMes}
        mesAtualIdx={mesAtualIdx}
        anoAtual={anoAtual}
        mask={mask}
      />

      <div className="flex items-center justify-between mb-2.5 mt-6">
        <p className="text-sm text-text-secondary">
          {mesRef === mesAtual() ? 'Próximas transações' : 'Transações pendentes'}
        </p>
        <Link to="/transacoes" className="text-xs text-text-secondary flex items-center gap-0.5">
          Ver todas <IconChevronRight size={13} />
        </Link>
      </div>
      <div className="bg-bg-card rounded-2xl overflow-hidden">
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
              className={`flex items-center justify-between px-4 py-3.5 ${
                i < proximasTransacoes.length - 1 ? 'border-b border-bg-raised' : ''
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full" style={{ background: vencido ? '#e2716f' : 'var(--accent-color)' }} />
                <span className="text-sm">
                  {t.anotacao || cat?.nome || 'Sem categoria'} · {t.data.slice(8, 10)}/{t.data.slice(5, 7)}
                </span>
              </div>
              <span className="text-sm text-text-secondary">{mask(formatBRL(t.valor))}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}


function ChartsCarousel({ despesasPorCategoria, totalCategorias, balancoPorMes, maiorValorMes, mesAtualIdx, anoAtual, mask }) {
  const trackRef = useRef(null)
  const [pagina, setPagina] = useState(0)

  function handleScroll() {
    const el = trackRef.current
    if (!el) return
    setPagina(Math.round(el.scrollLeft / el.offsetWidth))
  }

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex lg:grid lg:grid-cols-2 gap-3 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        <div className="min-w-full lg:min-w-0 snap-center bg-bg-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-text-secondary">Balanço de {anoAtual}</p>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[10px] text-text-muted">
                <span className="w-2 h-2 rounded-full" style={{ background: '#7fd88f' }} /> receitas
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-text-muted">
                <span className="w-2 h-2 rounded-full" style={{ background: '#e2716f' }} /> despesas
              </span>
            </div>
          </div>
          {balancoPorMes.length === 0 ? (
            <p className="text-sm text-text-muted">Sem transações registradas em {anoAtual} ainda.</p>
          ) : (
            <>
              <div className="flex items-end gap-2 h-20">
                {balancoPorMes.map(({ idx, despesa, receita }) => (
                  <div key={idx} className="flex-1 flex items-end justify-center gap-0.5 h-full">
                    <div
                      className="flex-1 max-w-[10px]"
                      style={{
                        height: `${Math.max((receita / maiorValorMes) * 100, receita > 0 ? 4 : 0)}%`,
                        background: '#7fd88f',
                        borderRadius: '4px 4px 1px 1px',
                        opacity: idx === mesAtualIdx ? 1 : 0.75,
                      }}
                    />
                    <div
                      className="flex-1 max-w-[10px]"
                      style={{
                        height: `${Math.max((despesa / maiorValorMes) * 100, despesa > 0 ? 4 : 0)}%`,
                        background: '#e2716f',
                        borderRadius: '4px 4px 1px 1px',
                        opacity: idx === mesAtualIdx ? 1 : 0.75,
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5 mt-2">
                {balancoPorMes.map(({ idx }) => (
                  <span
                    key={idx}
                    className="flex-1 text-center text-[9px]"
                    style={{ color: idx === mesAtualIdx ? 'var(--accent-color)' : '#5c5c59', fontWeight: idx === mesAtualIdx ? 500 : 400 }}
                  >
                    {MESES_ABREV[idx]}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="min-w-full lg:min-w-0 snap-center bg-bg-card rounded-2xl p-4">
          <p className="text-sm text-text-secondary mb-4">Despesas por categoria no mês</p>
          {despesasPorCategoria.length === 0 ? (
            <p className="text-sm text-text-muted">Sem despesas nesse mês.</p>
          ) : (
            <div className="flex items-center gap-4">
              <Donut fatias={despesasPorCategoria} total={totalCategorias} />
              <div className="flex-1 flex flex-col gap-2 max-h-[168px] overflow-y-auto pr-1">
                {despesasPorCategoria.map(({ categoria, valor }) => (
                  <div key={categoria.id} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: categoria.cor }} />
                    <span className="text-xs text-text-secondary truncate flex-1">{categoria.nome}</span>
                    <span className="text-xs flex-shrink-0">{mask(formatBRL(valor))}</span>
                    <span className="text-[11px] text-text-muted flex-shrink-0 w-9 text-right">
                      {Math.round((valor / totalCategorias) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex lg:hidden justify-center gap-1.5 mt-3">
        {[0, 1].map((i) => (
          <span
            key={i}
            className="rounded-full transition-all"
            style={{ width: i === pagina ? 14 : 5, height: 5, background: i === pagina ? 'var(--accent-color)' : '#2a2a28' }}
          />
        ))}
      </div>
    </div>
  )
}

function Donut({ fatias, total }) {
  let acumulado = 0
  const raio = 34
  const circ = 2 * Math.PI * raio
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" className="flex-shrink-0">
      <circle cx="44" cy="44" r={raio} fill="none" stroke="var(--card-tone-2)" strokeWidth="13" />
      {fatias.map(({ categoria, valor }) => {
        const frac = valor / total
        const dash = frac * circ
        const offset = circ - acumulado
        acumulado += dash
        return (
          <circle
            key={categoria.id}
            cx="44"
            cy="44"
            r={raio}
            fill="none"
            stroke={categoria.cor}
            strokeWidth="13"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={offset}
            transform="rotate(-90 44 44)"
          />
        )
      })}
    </svg>
  )
}

// Quanto já foi usado do limite mensal de cada categoria. Amarelo a partir
// de 80%, vermelho quando passa do limite.
function LimitesDoMes({ limites, mask }) {
  if (limites.length === 0) {
    return (
      <Link to="/categorias" className="flex items-center justify-between bg-bg-card rounded-2xl px-4 py-3 mb-4 text-xs text-text-secondary">
        Defina limites de gasto por categoria
        <IconChevronRight size={13} />
      </Link>
    )
  }

  return (
    <div className="bg-bg-card rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3.5">
        <p className="text-sm text-text-secondary">Limites do mês</p>
        <Link to="/categorias" className="text-xs text-text-secondary flex items-center gap-0.5">
          Editar <IconChevronRight size={13} />
        </Link>
      </div>
      <div className="flex flex-col gap-3.5">
        {limites.map(({ categoria, gasto, limite, pct }) => {
          const cor = pct >= 1 ? '#e2716f' : pct >= 0.8 ? '#d99b6a' : categoria.cor
          const restante = limite - gasto
          return (
            <div key={categoria.id}>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="flex items-center gap-2 text-xs min-w-0">
                  <i className={`ti ${categoria.icone}`} style={{ fontSize: 14, color: categoria.cor }} />
                  <span className="truncate">{categoria.nome}</span>
                </span>
                <span className="text-[11px] text-text-secondary flex-shrink-0">
                  {mask(formatBRL(gasto))} <span className="text-text-muted">de {mask(formatBRL(limite))}</span>
                </span>
              </div>
              <div className="h-1.5 bg-bg-raised rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 1) * 100}%`, background: cor }} />
              </div>
              <p className="text-[10px] mt-1" style={{ color: pct >= 1 ? '#e2716f' : '#5c5c59' }}>
                {restante >= 0 ? `Resta ${mask(formatBRL(restante))}` : `Passou ${mask(formatBRL(-restante))} do limite`}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
