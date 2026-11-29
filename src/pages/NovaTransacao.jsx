import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconX, IconPlus, IconChevronDown, IconTrash, IconRepeat, IconCheck, IconClock } from '@tabler/icons-react'
import { useData } from '../context/DataContext'
import { digitsToCurrencyDisplay, currencyDisplayToNumber, numberToCurrencyDisplay } from '../lib/format'
import { hojeISO } from '../lib/datas'
import { ehCartao, statusConsolidado, categoriasPorUso } from '../lib/financas'
import { ehOutros } from '../lib/padroes'
import { useStoredState } from '../lib/useStoredState'
import NovaContaModal from '../components/NovaContaModal'
import NovaCategoriaModal from '../components/NovaCategoriaModal'
import Overlay from '../components/Overlay'

export default function NovaTransacao() {
  const navigate = useNavigate()
  const location = useLocation()
  const editId = location.state?.editId
  const {
    contas,
    categorias,
    transacoes,
    addConta,
    addCategoria,
    categoriaOutros,
    addTransacao,
    updateTransacao,
    excluirTransacao,
  } = useData()

  const transacaoEditando = editId ? transacoes.find((t) => t.id === editId) : null
  const [ultimaContaId, setUltimaContaId] = useStoredState('financeiro:ultima-conta', '')

  const [tipo, setTipo] = useState(transacaoEditando?.tipo || 'despesa')
  const [valor, setValor] = useState(transacaoEditando ? numberToCurrencyDisplay(transacaoEditando.valor) : '')
  const [contaId, setContaId] = useState(transacaoEditando?.conta_id || '')
  const [categoriaId, setCategoriaId] = useState(transacaoEditando?.categoria_id || '')
  const [data, setData] = useState(transacaoEditando?.data || hojeISO())
  const [anotacao, setAnotacao] = useState(transacaoEditando?.anotacao || '')
  // null = automático (decide pela data e pela conta); senão a escolha do usuário
  const [pagoManual, setPagoManual] = useState(transacaoEditando ? transacaoEditando.status !== 'pendente' : null)
  const [repetirAberto, setRepetirAberto] = useState(false)
  const [repetirTipo, setRepetirTipo] = useState('fixa')
  const [numeroParcelas, setNumeroParcelas] = useState(10)
  const [salvando, setSalvando] = useState(false)
  const [modalConta, setModalConta] = useState(false)
  const [modalCategoria, setModalCategoria] = useState(false)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [confirmandoEdicao, setConfirmandoEdicao] = useState(false)

  // Conta já vem escolhida: a última usada ou, se não houver, a primeira.
  useEffect(() => {
    if (contaId || !contas.length) return
    setContaId(contas.find((c) => c.id === ultimaContaId)?.id || contas[0].id)
  }, [contas, contaId, ultimaContaId])

  const conta = contas.find((c) => c.id === contaId)
  const categoriasDoTipo = useMemo(
    () => categoriasPorUso(categorias, transacoes, tipo, ehOutros),
    [categorias, transacoes, tipo]
  )

  // Gasto de hoje (ou passado) numa conta comum normalmente já foi pago.
  // Data futura ou cartão de crédito (que só se paga na fatura) ficam em aberto.
  const pagoAuto = !ehCartao(conta) && data <= hojeISO()
  const pago = pagoManual ?? pagoAuto
  const labels =
    tipo === 'receita'
      ? { feito: 'Já recebi', aberto: 'Vou receber' }
      : { feito: 'Já paguei', aberto: 'Vou pagar' }

  function voltar() {
    // Abriu direto pela URL (sem histórico no app): vai pro início.
    if (location.key === 'default') navigate('/')
    else navigate(-1)
  }

  async function handleExcluir(modo = 'este') {
    await excluirTransacao(transacaoEditando.id, modo)
    navigate('/transacoes')
  }

  function handleClickExcluir() {
    if (transacaoEditando.recorrencia_id) {
      setConfirmandoExclusao(true)
    } else {
      handleExcluir('este')
    }
  }

  // Sem categoria escolhida, a transação vai pra "Outros" (nada fica de fora
  // dos totais por categoria).
  async function montarPayload() {
    return {
      tipo,
      valor: currencyDisplayToNumber(valor),
      conta_id: contaId,
      categoria_id: categoriaId || (await categoriaOutros(tipo)),
      data,
      anotacao,
      status: pago ? statusConsolidado(tipo) : 'pendente',
    }
  }

  async function handleConfirm() {
    if (!valor || !contaId) return

    if (transacaoEditando) {
      if (transacaoEditando.recorrencia_id) {
        setConfirmandoEdicao(true)
        return
      }
      setSalvando(true)
      await updateTransacao(transacaoEditando.id, await montarPayload())
      navigate('/transacoes')
      return
    }

    setSalvando(true)
    setUltimaContaId(contaId)
    await addTransacao({
      ...(await montarPayload()),
      repetir: repetirAberto ? repetirTipo : null,
      numeroParcelas: repetirTipo === 'parcelada' ? Number(numeroParcelas) : undefined,
    })
    voltar()
  }

  async function handleConfirmarEdicao(modo) {
    setConfirmandoEdicao(false)
    setSalvando(true)
    await updateTransacao(transacaoEditando.id, await montarPayload(), modo)
    navigate('/transacoes')
  }


  return (
    <div className="max-w-md lg:max-w-xl mx-auto px-4 pt-4 pb-56 lg:px-9 lg:pt-7 lg:pb-10">
      <div className="flex items-center justify-between mb-4">
        <button onClick={voltar} className="text-text-secondary">
          <IconX size={24} />
        </button>
        <span className="hud-title">{transacaoEditando ? 'Editar transação' : 'Nova transação'}</span>
        {transacaoEditando ? (
          <button onClick={handleClickExcluir} className="text-text-secondary">
            <IconTrash size={22} />
          </button>
        ) : (
          <div className="w-[18px]" />
        )}
      </div>

      <div className="flex gap-1.5 bg-bg-raised rounded-full p-1 mb-4">
        {['despesa', 'receita'].map((t) => {
          const isActive = t === tipo
          const style = isActive
            ? t === 'despesa'
              ? { background: 'var(--accent-bg)', color: 'var(--color-hud-pink)', fontWeight: 700, boxShadow: 'inset 0 0 0 1.5px var(--color-hud-pink)' }
              : { background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', fontWeight: 700, boxShadow: 'inset 0 0 0 1.5px var(--color-hud-green)' }
            : { color: 'var(--color-text-secondary)' }
          return (
            <button
              key={t}
              onClick={() => {
                setTipo(t)
                setCategoriaId('')
              }}
              className="flex-1 text-center text-[14px] py-2 rounded-full font-cond font-semibold uppercase tracking-wider"
              style={style}
            >
              {t}
            </button>
          )
        })}
      </div>

      <div className="text-center mb-5">
        <p className="hud-label mb-2">Valor</p>
        <input
          value={valor}
          onChange={(e) => setValor(digitsToCurrencyDisplay(e.target.value))}
          placeholder="0,00"
          inputMode="numeric"
          autoFocus={!transacaoEditando}
          className={`hud-num bg-transparent text-center text-[56px] w-full outline-none placeholder:text-text-muted ${tipo === 'receita' ? 'text-hud-green glow-green' : 'text-hud-pink glow-pink'}`}
        />
      </div>

      <Secao label="Categoria" dica={!categoriaId ? 'Se não escolher, vai para Outros' : null}>
        <div className="flex flex-wrap gap-2">
          {categoriasDoTipo.map((c) => (
            <Chip key={c.id} item={c} ativo={c.id === categoriaId} onClick={() => setCategoriaId(c.id === categoriaId ? '' : c.id)} />
          ))}
          <ChipNovo onClick={() => setModalCategoria(true)} />
        </div>
      </Secao>

      <Secao label="Conta">
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1">
          {contas.map((c) => (
            <Chip key={c.id} item={c} ativo={c.id === contaId} onClick={() => setContaId(c.id)} />
          ))}
          <ChipNovo onClick={() => setModalConta(true)} />
        </div>
      </Secao>

      <Secao label="Situação">
        <div className="flex gap-1.5 bg-bg-raised rounded-full p-1">
          {[true, false].map((opcao) => (
            <button
              key={String(opcao)}
              onClick={() => setPagoManual(opcao)}
              className="flex-1 flex items-center justify-center gap-1.5 text-[14px] py-2 rounded-full font-cond font-semibold uppercase tracking-wider"
              style={
                pago === opcao
                  ? opcao
                    ? { background: 'var(--color-hud-green-dim)', color: 'var(--color-hud-green)', fontWeight: 700 }
                    : { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' }
                  : { color: 'var(--color-text-secondary)' }
              }
            >
              {opcao ? <IconCheck size={14} /> : <IconClock size={14} />}
              {opcao ? labels.feito : labels.aberto}
            </button>
          ))}
        </div>
        {ehCartao(conta) && tipo === 'despesa' && (
          <p className="text-[11.5px] text-text-muted mt-1.5">
            No cartão, a compra fica em aberto e usa o limite até você pagar a fatura.
          </p>
        )}
      </Secao>

      <div className="mb-3">
        <p className="hud-label text-[11.5px] mb-2">Data</p>
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          className="w-full bg-bg-card border border-line focus:border-accent rounded-xl px-3.5 py-3 text-[15px] outline-none"
        />
      </div>

      <div className="mb-3">
        <p className="hud-label text-[11.5px] mb-2">Descrição</p>
        <input
          value={anotacao}
          onChange={(e) => setAnotacao(e.target.value)}
          placeholder="Ex: Conta de luz"
          className="w-full bg-bg-card border border-line focus:border-accent rounded-xl px-3.5 py-3 text-[15px] outline-none placeholder:text-text-muted"
        />
      </div>

      {!transacaoEditando && (
        <div className="hud-card rounded-xl p-3.5 mb-6">
          <button
            onClick={() => setRepetirAberto((v) => !v)}
            className="w-full flex justify-between items-center"
          >
            <span className="text-[15px] font-medium">Repetir essa transação</span>
            <IconChevronDown size={16} className={`text-text-secondary transition-transform ${repetirAberto ? 'rotate-180' : ''}`} />
          </button>

          {repetirAberto && (
            <div className="mt-3.5">
              <div className="flex gap-1.5 bg-bg-raised rounded-full p-1 mb-3">
                {['fixa', 'parcelada'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setRepetirTipo(t)}
                    className="flex-1 text-center text-[14px] py-2 rounded-full font-cond font-semibold uppercase tracking-wider"
                    style={t === repetirTipo ? { background: 'var(--seg-active)', color: 'var(--color-text-primary)', fontWeight: 700, boxShadow: 'inset 0 0 0 1px var(--color-line)' } : { color: 'var(--color-text-secondary)' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {repetirTipo === 'fixa' ? (
                <p className="text-[13px] text-text-secondary leading-relaxed">
                  Essa despesa se repete todo mês, sem data pra acabar. Você pode editar ou encerrar quando quiser.
                </p>
              ) : (
                <div>
                  <p className="hud-label text-[11.5px] mb-2">Número de parcelas</p>
                  <input
                    type="number"
                    min={2}
                    value={numeroParcelas}
                    onChange={(e) => setNumeroParcelas(e.target.value)}
                    className="w-full bg-bg-raised border border-line focus:border-accent rounded-lg px-3 py-3 text-[15px] outline-none"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleConfirm}
        disabled={!valor || !contaId || salvando}
        className="btn-hud w-full rounded-2xl py-4 text-[17px]"
      >
        {salvando ? 'Salvando...' : transacaoEditando ? 'Salvar alterações' : 'Salvar transação'}
      </button>

      {modalConta && (
        <NovaContaModal
          onClose={() => setModalConta(false)}
          addConta={addConta}
          onCreated={(nova) => nova && setContaId(nova.id)}
        />
      )}
      {modalCategoria && (
        <NovaCategoriaModal
          tipoInicial={tipo}
          onClose={() => setModalCategoria(false)}
          addCategoria={addCategoria}
          onCreated={(nova) => nova && setCategoriaId(nova.id)}
        />
      )}

      {confirmandoEdicao && (
        <Overlay onClose={() => setConfirmandoEdicao(false)}>
          <div className="flex justify-center mb-3.5">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-bg)' }}>
              <IconRepeat size={20} style={{ color: 'var(--accent-color)' }} />
            </div>
          </div>
          <p className="hud-title text-[22px] text-center mb-2">Essa transação se repete</p>
          <p className="text-[13px] text-text-secondary text-center mb-5">O que você quer alterar?</p>

          <button
            onClick={() => handleConfirmarEdicao('este')}
            className="w-full bg-bg-raised rounded-xl p-3.5 mb-2 text-left"
          >
            <p className="text-[15px]">Somente este mês</p>
            <p className="text-[12.5px] text-text-muted mt-0.5">Os outros meses continuam como estavam</p>
          </button>

          <button
            onClick={() => handleConfirmarEdicao('proximos')}
            className="w-full rounded-xl p-3.5 mb-4 text-left"
            style={{ background: 'var(--accent-bg)' }}
          >
            <p className="text-[15px] font-medium" style={{ color: 'var(--accent-color)' }}>Este e os próximos meses</p>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--accent-color)', opacity: 0.75 }}>Aplica a mudança às ocorrências futuras ainda em aberto</p>
          </button>

          <button onClick={() => setConfirmandoEdicao(false)} className="w-full text-[13px] text-text-secondary py-1">
            Cancelar
          </button>
        </Overlay>
      )}

      {confirmandoExclusao && (
        <Overlay onClose={() => setConfirmandoExclusao(false)}>
          <div className="flex justify-center mb-3.5">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-bg)' }}>
              <IconRepeat size={20} style={{ color: 'var(--accent-color)' }} />
            </div>
          </div>
          <p className="hud-title text-[22px] text-center mb-2">Essa transação se repete</p>
          <p className="text-[13px] text-text-secondary text-center mb-5">O que você quer excluir?</p>

          <button
            onClick={() => handleExcluir('este')}
            className="w-full bg-bg-raised rounded-xl p-3.5 mb-2 text-left"
          >
            <p className="text-[15px]">Somente este mês</p>
            <p className="text-[12.5px] text-text-muted mt-0.5">Os outros meses continuam como estavam</p>
          </button>

          <button
            onClick={() => handleExcluir('proximos')}
            className="w-full rounded-xl p-3.5 mb-4 text-left"
            style={{ background: 'var(--accent-bg)' }}
          >
            <p className="text-[15px] font-medium" style={{ color: 'var(--accent-color)' }}>Este e os próximos meses</p>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--accent-color)', opacity: 0.75 }}>Remove todas as ocorrências futuras</p>
          </button>

          <button onClick={() => setConfirmandoExclusao(false)} className="w-full text-[13px] text-text-secondary py-1">
            Cancelar
          </button>
        </Overlay>
      )}
    </div>
  )
}

function Secao({ label, dica, children }) {
  return (
    <div className="mb-4">
      <div className="flex items-baseline justify-between mb-1.5">
        <p className="hud-label text-[11.5px]">{label}</p>
        {dica && <p className="text-[11.5px] text-text-muted">{dica}</p>}
      </div>
      {children}
    </div>
  )
}

// Botão tocável de conta/categoria (ícone + nome): escolher é um toque só.
function Chip({ item, ativo, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[14px] font-medium whitespace-nowrap flex-shrink-0"
      style={
        ativo
          ? { background: 'var(--accent-bg)', color: 'var(--accent-color)', boxShadow: 'inset 0 0 0 1px var(--accent-color)' }
          : { background: 'var(--color-bg-card)', color: 'var(--color-text-primary)', boxShadow: 'inset 0 0 0 1px var(--color-line)' }
      }
    >
      {item.icone && <i className={`ti ${item.icone}`} style={{ fontSize: 17, color: ativo ? 'var(--accent-color)' : item.cor || 'var(--color-text-secondary)' }} />}
      {item.nome}
    </button>
  )
}

function ChipNovo({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Criar novo"
      className="flex items-center justify-center w-11 h-[42px] rounded-xl text-text-secondary flex-shrink-0"
      style={{ background: 'var(--color-bg-card)', boxShadow: 'inset 0 0 0 1px var(--color-line)' }}
    >
      <IconPlus size={18} />
    </button>
  )
}
