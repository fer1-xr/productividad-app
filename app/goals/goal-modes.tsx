'use client'

/** Cuerpo de la tarjeta de meta según su forma de medir. */
import { useState, type FormEvent } from 'react'
import { Check, ChevronDown, ChevronUp, Flame, Minus, Plus, RotateCcw, Trophy, Undo2, X } from 'lucide-react'
import { Progress } from '../components/ui'
import {
  frequencyStats,
  goalMode,
  metricCurrent,
  metricDecreasing,
  metricKind,
  metricRemaining,
  PERIOD_LABEL,
  streakStats,
  useStore,
  type Goal,
} from '@/lib/store'
import { addDaysISO, cn, formatAmount, formatDate, parseISODate, toISODate } from '@/lib/utils'

export function daysLeft(iso: string) {
  const ms = parseISODate(iso).getTime() - parseISODate(toISODate()).getTime()
  return Math.round(ms / 86_400_000)
}

/** Número entero: ignora separadores de miles y decimales ("1.250" → 1250). */
export function parseInteger(v: string) {
  return parseInt(v.replace(/[.\s]/g, '').split(',')[0], 10) || 0
}

/** Número con decimales en formato local ("1.250,5" → 1250.5). */
export function parseDecimal(v: string) {
  const t = v.trim()
  if (!t) return 0
  // "10.5" sin coma se toma como decimal si tiene 1–2 dígitos tras el punto
  if (!t.includes(',') && /^-?\d+\.\d{1,2}$/.test(t)) return parseFloat(t)
  return parseFloat(t.replace(/\./g, '').replace(',', '.')) || 0
}

export function GoalBody({ goal }: { goal: Goal }) {
  switch (goalMode(goal)) {
    case 'binary':
      return <BinarySection goal={goal} />
    case 'metric':
      return <MetricSection goal={goal} />
    case 'steps':
      return <StepsSection goal={goal} />
    case 'frequency':
      return <FrequencySection goal={goal} />
    case 'levels':
      return <LevelsSection goal={goal} />
    case 'streak':
      return <StreakSection goal={goal} />
    default:
      return <ManualSection goal={goal} />
  }
}

/* ------------------------------ Sí / No ------------------------------ */

function BinarySection({ goal }: { goal: Goal }) {
  const updateGoal = useStore((s) => s.updateGoal)
  if (goal.done)
    return (
      <div className="rounded-lg border border-success/40 bg-success/10 p-3 text-center">
        <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-success">
          <Trophy size={16} /> ¡Lograda!
        </p>
        {goal.doneDate && <p className="mt-0.5 text-xs text-subtle">El {formatDate(goal.doneDate, { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
        <button onClick={() => updateGoal(goal.id, { done: false, doneDate: undefined })} className="mt-2 inline-flex items-center gap-1 text-xs text-subtle hover:text-foreground">
          <Undo2 size={12} /> Deshacer
        </button>
      </div>
    )
  return (
    <div>
      <p className="mb-2 text-xs text-subtle">Meta de sí o no: márcala cuando la cumplas.</p>
      <button onClick={() => updateGoal(goal.id, { done: true, doneDate: toISODate() })} className="btn-primary w-full py-2">
        <Check size={16} /> Sí, la logré
      </button>
    </div>
  )
}

/* ------------------------------- Número ------------------------------ */

function MetricSection({ goal }: { goal: Goal }) {
  const { addGoalEntry, deleteGoalEntry } = useStore()
  const m = goal.metric!
  const kind = metricKind(m)
  const isCount = kind === 'count'
  const latest = m.tracking === 'latest'
  const down = metricDecreasing(m)
  const current = metricCurrent(m)
  const remaining = metricRemaining(m)
  const [adding, setAdding] = useState(false)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(toISODate())
  const [note, setNote] = useState('')
  const [showAll, setShowAll] = useState(false)
  const entries = [...m.entries].sort((a, b) => b.date.localeCompare(a.date))
  const fmt = (n: number) => formatAmount(n, m.unit)

  const left = daysLeft(goal.dueDate)
  const monthsLeft = Math.max(1, left / 30)
  const perMonth = remaining / monthsLeft

  const parse = (v: string) => (isCount ? parseInteger(v) : parseDecimal(v))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = parse(amount)
    if (!latest && !v) return
    if (latest && amount.trim() === '') return
    addGoalEntry(goal.id, { amount: v, date, note: note.trim() })
    setAmount('')
    setNote('')
    setAdding(false)
  }

  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <dt className="text-[11px] text-subtle">{latest ? 'Ahora' : 'Llevas'}</dt>
          <dd className="tabular text-sm font-semibold">{fmt(current)}</dd>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <dt className="text-[11px] text-subtle">{down ? 'Por bajar' : 'Te falta'}</dt>
          <dd className="tabular text-sm font-semibold">{fmt(remaining)}</dd>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <dt className="text-[11px] text-subtle">Meta</dt>
          <dd className="tabular text-sm font-semibold">{fmt(m.target)}</dd>
        </div>
      </dl>
      {remaining > 0 && left > 0 && (
        <p className="mt-2 text-xs text-subtle">
          Para llegar a tiempo necesitas {down ? 'bajar' : ''} ≈{' '}
          <span className="font-medium text-foreground">{fmt(isCount || kind === 'money' ? Math.ceil(perMonth) : Math.round(perMonth * 10) / 10)}</span> por mes
          {isCount && perMonth / 4.3 >= 1 ? ` (≈ ${Math.ceil(perMonth / 4.3)} por semana)` : ''}.
        </p>
      )}

      {adding ? (
        <form onSubmit={submit} className="mt-3 space-y-2 rounded-lg border p-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              autoFocus
              inputMode={isCount ? 'numeric' : 'decimal'}
              className="input py-1.5 tabular"
              placeholder={latest ? `Valor actual${m.unit ? ` (${m.unit})` : ''}` : isCount ? `Cantidad${m.unit ? ` (${m.unit})` : ''}` : `Monto (${m.unit || 'valor'})`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-label={latest ? 'Valor actual' : 'Cantidad del avance'}
              required
            />
            <input type="date" className="input py-1.5" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Fecha" />
          </div>
          <input
            className="input py-1.5"
            placeholder={isCount ? 'Nota (opcional): ej. nombre del cliente' : kind === 'money' ? 'Nota (opcional): ej. depósito de sueldo' : 'Nota (opcional)'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Nota"
          />
          <p className="text-[11px] text-subtle">
            {latest ? 'Anota el valor que tienes hoy; se reemplaza el anterior.' : kind === 'money' ? 'Usa un número negativo si retiraste dinero.' : 'Usa un número negativo para restar.'}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary py-1.5">
              Cancelar
            </button>
            <button type="submit" className="btn-primary py-1.5">
              Guardar
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 flex gap-2">
          {isCount && !latest && remaining > 0 && (
            <button onClick={() => addGoalEntry(goal.id, { amount: 1, date: toISODate(), note: '' })} className="btn-primary shrink-0 py-1.5" aria-label={`Sumar 1 a ${goal.title}`}>
              +1
            </button>
          )}
          <button onClick={() => setAdding(true)} className="btn-secondary w-full py-1.5">
            <Plus size={14} /> {latest ? 'Anotar valor actual' : 'Registrar avance'}
          </button>
        </div>
      )}

      {entries.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium text-muted">{latest ? 'Mediciones' : 'Historial de avances'}</p>
          <ul className="divide-y text-sm">
            {(showAll ? entries : entries.slice(0, 3)).map((e) => (
              <li key={e.id} className="group flex items-center gap-2 py-1.5">
                <span className="tabular w-14 shrink-0 text-xs text-subtle">{formatDate(e.date)}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{e.note || (latest ? 'Medición' : 'Avance')}</span>
                <span className={cn('tabular text-xs font-semibold', latest ? 'text-foreground' : e.amount >= 0 ? 'text-success' : 'text-danger')}>
                  {!latest && e.amount >= 0 ? '+' : ''}
                  {fmt(e.amount)}
                </span>
                <button onClick={() => deleteGoalEntry(goal.id, e.id)} className="btn-icon h-6 w-6 opacity-0 hover:text-danger focus:opacity-100 group-hover:opacity-100" aria-label="Eliminar registro">
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          {entries.length > 3 && (
            <button onClick={() => setShowAll((v) => !v)} className="mt-1 text-xs text-primary hover:underline">
              {showAll ? 'Ver menos' : `Ver los ${entries.length}`}
            </button>
          )}
          <p className="mt-1 text-[11px] text-subtle">Valor inicial: {fmt(m.start)}</p>
        </div>
      )}
    </div>
  )
}

/* -------------------------------- Pasos ------------------------------ */

function StepsSection({ goal }: { goal: Goal }) {
  const { toggleGoalStep, deleteGoalStep } = useStore()
  const steps = goal.steps ?? []
  const done = steps.filter((x) => x.done).length
  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <p className="mt-2 text-xs text-subtle">
        {steps.length === 0
          ? 'Agrega el primer paso.'
          : `${done} de ${steps.length} pasos · ${steps.length - done === 0 ? '¡Meta cumplida!' : `te faltan ${steps.length - done}`}`}
      </p>
      <ul className="mt-2 space-y-1">
        {steps.map((st) => (
          <li key={st.id} className="group flex items-center gap-2">
            <button onClick={() => toggleGoalStep(goal.id, st.id)} aria-pressed={st.done} className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-surface-2">
              <span className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border', st.done ? 'border-success bg-success text-white' : 'bg-surface')}>
                {st.done && <Check size={11} strokeWidth={3} />}
              </span>
              <span className={cn('truncate text-sm', st.done && 'text-subtle line-through')}>{st.text}</span>
            </button>
            <button onClick={() => deleteGoalStep(goal.id, st.id)} className="btn-icon h-6 w-6 opacity-0 hover:text-danger focus:opacity-100 group-hover:opacity-100" aria-label={`Quitar paso ${st.text}`}>
              <X size={12} />
            </button>
          </li>
        ))}
      </ul>
      <AddStepInline goalId={goal.id} label="Añadir paso" />
    </div>
  )
}

function AddStepInline({ goalId, label, onAdded }: { goalId: string; label: string; onAdded?: () => void }) {
  const addGoalStep = useStore((s) => s.addGoalStep)
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
        <Plus size={12} /> {label}
      </button>
    )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!text.trim()) return
        addGoalStep(goalId, text.trim())
        onAdded?.()
        setText('')
      }}
      className="mt-2 flex gap-2"
    >
      <input autoFocus className="input py-1.5" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nuevo paso (Enter)" aria-label="Nuevo paso" onBlur={() => !text && setOpen(false)} />
      <button type="submit" className="btn-secondary shrink-0 py-1.5">
        Añadir
      </button>
    </form>
  )
}

/* ------------------------------ Frecuencia --------------------------- */

function FrequencySection({ goal }: { goal: Goal }) {
  const updateGoal = useStore((s) => s.updateGoal)
  const f = goal.frequency!
  const st = frequencyStats(goal)
  const today = toISODate()
  const per = PERIOD_LABEL[f.period]
  const periodDone = st.thisPeriod >= f.times

  const add = () => updateGoal(goal.id, (g) => ({ frequency: { ...g.frequency!, checkins: [...g.frequency!.checkins, today] } }))
  const removeToday = () =>
    updateGoal(goal.id, (g) => {
      const list = [...g.frequency!.checkins]
      const i = list.lastIndexOf(today)
      if (i >= 0) list.splice(i, 1)
      return { frequency: { ...g.frequency!, checkins: list } }
    })
  const toggleDay = (d: string) =>
    updateGoal(goal.id, (g) => {
      const has = g.frequency!.checkins.includes(d)
      return { frequency: { ...g.frequency!, checkins: has ? g.frequency!.checkins.filter((c) => c !== d) : [...g.frequency!.checkins, d] } }
    })

  // Últimos 14 días para marcar rápido
  const days = Array.from({ length: 14 }, (_, i) => addDaysISO(today, i - 13))
  const counts = new Map<string, number>()
  for (const c of f.checkins) counts.set(c, (counts.get(c) ?? 0) + 1)

  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className={cn('rounded-lg px-2 py-2', periodDone ? 'bg-success/10' : 'bg-surface-2')}>
          <p className="text-[11px] text-subtle capitalize">{per.this}</p>
          <p className={cn('tabular text-sm font-semibold', periodDone && 'text-success')}>
            {st.thisPeriod} / {f.times}
          </p>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-[11px] text-subtle">Racha</p>
          <p className="tabular flex items-center justify-center gap-1 text-sm font-semibold">
            {st.streak > 0 && <Flame size={13} className="text-warning" />}
            {st.streak} {st.streak === 1 ? per.one : per.one === 'mes' ? 'meses' : per.one + 's'}
          </p>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-[11px] text-subtle">Cumplidos</p>
          <p className="tabular text-sm font-semibold">
            {st.metPeriods} / {st.periods.length}
          </p>
        </div>
      </div>

      {f.period !== 'day' || f.times === 1 ? (
        <div className="mt-3">
          <p className="mb-1 text-[11px] text-subtle">Últimos 14 días · toca un día para marcarlo</p>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const n = counts.get(d) ?? 0
              const isToday = d === today
              return (
                <button
                  key={d}
                  onClick={() => toggleDay(d)}
                  aria-pressed={n > 0}
                  aria-label={`${formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' })}${n ? ', hecho' : ''}`}
                  className={cn(
                    'flex h-8 flex-col items-center justify-center rounded-md border text-[10px] leading-none tabular',
                    n > 0 ? 'border-success bg-success text-white' : 'bg-surface hover:bg-surface-2',
                    isToday && n === 0 && 'border-primary',
                  )}
                >
                  <span className="opacity-80">{formatDate(d, { weekday: 'narrow' })}</span>
                  <span className="font-semibold">{parseISODate(d).getDate()}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-3 flex gap-2">
        {st.todayCount > 0 && (
          <button onClick={removeToday} className="btn-secondary shrink-0 py-1.5" aria-label="Quitar una vez de hoy">
            <Minus size={14} />
          </button>
        )}
        <button onClick={add} className="btn-primary w-full py-1.5">
          <Check size={14} /> {st.todayCount > 0 ? `Hecho hoy (${st.todayCount}) · sumar otra` : 'Hecho hoy'}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-subtle">
        Objetivo: {f.times} {f.times === 1 ? 'vez' : 'veces'} {per.per} · {st.total} en total
      </p>
    </div>
  )
}

/* ------------------------------- Niveles ----------------------------- */

function LevelsSection({ goal }: { goal: Goal }) {
  const updateGoal = useStore((s) => s.updateGoal)
  const l = goal.levels!
  const setLevel = (index: number) =>
    updateGoal(goal.id, (g) => ({
      levels: { ...g.levels!, current: index, history: [...g.levels!.history, { date: toISODate(), index }] },
    }))
  const lastChange = [...l.history].reverse().find((h) => h.index === l.current)

  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <p className="mt-2 text-xs text-subtle">
        Nivel actual: <span className="font-semibold text-foreground">{l.levels[l.current]}</span> · Meta: <span className="font-semibold text-foreground">{l.levels[l.target]}</span>
        {lastChange && ` · desde el ${formatDate(lastChange.date)}`}
      </p>
      <ol className="mt-3 space-y-1" aria-label="Escala de niveles">
        {l.levels.map((name, i) => {
          const reached = i <= l.current
          const isCurrent = i === l.current
          const isTarget = i === l.target
          const beforeStart = i < l.start
          return (
            <li key={i}>
              <button
                onClick={() => setLevel(i)}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm',
                  isCurrent ? 'bg-primary/10 font-semibold' : 'hover:bg-surface-2',
                  beforeStart && 'opacity-50',
                )}
              >
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                    reached ? 'border-success bg-success text-white' : 'bg-surface',
                    isTarget && !reached && 'border-primary',
                  )}
                >
                  {reached && <Check size={10} strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {isTarget && <span className="shrink-0 rounded bg-primary/10 px-1.5 text-[10px] font-medium text-primary">META</span>}
                {i === l.start && !isTarget && <span className="shrink-0 text-[10px] text-subtle">inicio</span>}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="mt-3 flex gap-2">
        <button onClick={() => setLevel(Math.max(0, l.current - 1))} disabled={l.current === 0} className="btn-secondary shrink-0 py-1.5" aria-label="Bajar un nivel">
          <ChevronDown size={14} />
        </button>
        <button onClick={() => setLevel(Math.min(l.levels.length - 1, l.current + 1))} disabled={l.current >= l.levels.length - 1} className="btn-primary w-full py-1.5">
          <ChevronUp size={14} /> Subí de nivel
        </button>
      </div>
    </div>
  )
}

/* -------------------------------- Racha ------------------------------ */

function StreakSection({ goal }: { goal: Goal }) {
  const updateGoal = useStore((s) => s.updateGoal)
  const s = goal.streak!
  const st = streakStats(s)
  const today = toISODate()
  const resetToday = s.resets.includes(today)

  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <div className="mt-3 flex items-center gap-3 rounded-lg bg-surface-2 p-3">
        <Flame size={28} className={st.current > 0 ? 'text-warning' : 'text-subtle'} />
        <div className="min-w-0 flex-1">
          <p className="tabular text-lg font-semibold leading-tight">
            {st.current} {st.current === 1 ? 'día' : 'días'} <span className="text-sm font-normal text-subtle">de {s.targetDays}</span>
          </p>
          <p className="text-xs text-subtle">
            Mejor racha: {st.best} d{st.resets > 0 && ` · reinicios: ${st.resets}`}
          </p>
        </div>
        {st.achieved && (
          <span className="flex items-center gap-1 text-xs font-semibold text-success">
            <Trophy size={14} /> ¡Logrado!
          </span>
        )}
      </div>
      <p className="mt-2 text-[11px] text-subtle">La racha suma sola cada día desde el {formatDate(s.startDate, { day: 'numeric', month: 'long' })}. Si fallaste, reiníciala.</p>
      <div className="mt-3">
        {resetToday ? (
          <button
            onClick={() => updateGoal(goal.id, (g) => ({ streak: { ...g.streak!, resets: g.streak!.resets.filter((r) => r !== today) } }))}
            className="btn-secondary w-full py-1.5"
          >
            <Undo2 size={14} /> Deshacer reinicio de hoy
          </button>
        ) : (
          <button
            onClick={() => confirm('¿Fallaste hoy? La racha vuelve a 0 (tu mejor racha queda guardada).') && updateGoal(goal.id, (g) => ({ streak: { ...g.streak!, resets: [...g.streak!.resets, today] } }))}
            className="btn-secondary w-full py-1.5"
          >
            <RotateCcw size={14} /> Fallé, reiniciar racha
          </button>
        )}
      </div>
    </div>
  )
}

/* ------------------------------ Porcentaje --------------------------- */

function ManualSection({ goal }: { goal: Goal }) {
  const setGoalProgress = useStore((s) => s.setGoalProgress)
  const updateGoal = useStore((s) => s.updateGoal)
  return (
    <>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={goal.progress}
        onChange={(e) => setGoalProgress(goal.id, Number(e.target.value))}
        className={cn('w-full cursor-pointer', goal.progress >= 100 ? 'accent-[rgb(var(--success))]' : 'accent-[rgb(var(--primary))]')}
        aria-label={`Actualizar progreso de ${goal.title}`}
      />
      <AddStepInline goalId={goal.id} label="Dividir en pasos" onAdded={() => updateGoal(goal.id, { mode: 'steps' })} />
    </>
  )
}
