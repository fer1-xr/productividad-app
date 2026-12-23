'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { CalendarClock, Check, CheckCircle2, CircleDashed, Download, Loader, Pencil, Plus, Target, Trash2, X } from 'lucide-react'
import { RoleDot } from '../components/planner-ui'
import { Badge, EmptyState, Field, FormActions, Modal, PageHeader, Progress, Segmented, StatCard } from '../components/ui'
import {
  GOAL_TYPE_LABEL,
  goalStatus,
  metricCurrent,
  metricKind,
  type MetricKind,
  PRIORITY_LABEL,
  useStore,
  type Goal,
  type GoalType,
  type Priority,
} from '@/lib/store'
import type { Role } from '@/lib/planner'
import { cn, formatDate, parseISODate, toISODate, uid, formatAmount } from '@/lib/utils'
import { useOpenFromQuery } from '@/lib/use-open-from-query'

type Filter = 'all' | GoalType | 'completed'
type View = 'roles' | 'list'

const priorityTone = { high: 'danger', medium: 'warning', low: 'neutral' } as const
const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

const statusMeta = {
  completed: { label: 'Completada', tone: 'success', icon: CheckCircle2 },
  in_progress: { label: 'En progreso', tone: 'primary', icon: Loader },
  not_started: { label: 'Sin iniciar', tone: 'neutral', icon: CircleDashed },
} as const

function daysLeft(iso: string) {
  const ms = parseISODate(iso).getTime() - parseISODate(toISODate()).getTime()
  return Math.round(ms / 86_400_000)
}

export default function GoalsPage() {
  const { goals, roles, addGoal, deleteGoal, setGoalProgress, renameRole } = useStore()
  const [open, setOpen] = useState(false)
  const [newRoleId, setNewRoleId] = useState<string | undefined>(undefined)
  const [filter, setFilter] = useState<Filter>('all')
  const [view, setView] = useState<View>('roles')
  const [exporting, setExporting] = useState(false)

  async function exportPdf() {
    setExporting(true)
    try {
      const { downloadGoalsPdf } = await import('@/lib/goals-pdf')
      await downloadGoalsPdf(goals, roles)
    } catch {
      alert('No se pudo generar el PDF. Inténtalo de nuevo.')
    } finally {
      setExporting(false)
    }
  }
  useOpenFromQuery(() => openNew())

  function openNew(roleId?: string) {
    setNewRoleId(roleId)
    setOpen(true)
  }

  const completed = goals.filter((g) => goalStatus(g) === 'completed')
  const active = goals.filter((g) => goalStatus(g) !== 'completed')
  const avg = goals.length ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0

  const visible = goals
    .filter((g) => {
      if (filter === 'all') return goalStatus(g) !== 'completed'
      if (filter === 'completed') return goalStatus(g) === 'completed'
      return g.type === filter && goalStatus(g) !== 'completed'
    })
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || a.dueDate.localeCompare(b.dueDate))

  const count = (t: GoalType) => active.filter((g) => g.type === t).length
  const roleIds = new Set(roles.map((r) => r.id))
  const unassigned = visible.filter((g) => !g.roleId || !roleIds.has(g.roleId))
  const roleById = new Map(roles.map((r) => [r.id, r]))

  const renderCard = (g: Goal, showRole: boolean) => (
    <GoalCard key={g.id} goal={g} roles={roles} role={g.roleId ? roleById.get(g.roleId) : undefined} showRole={showRole} onDelete={deleteGoal} onProgress={setGoalProgress} />
  )

  return (
    <>
      <PageHeader
        title="Metas y objetivos"
        description="Define metas para cada rol de tu vida y actualiza su progreso."
        actions={
          <>
            <button onClick={exportPdf} disabled={exporting || goals.length === 0} className="btn-secondary" title="Descargar todas las metas en PDF">
              <Download size={16} /> {exporting ? 'Generando…' : 'Descargar PDF'}
            </button>
            <button onClick={() => openNew()} className="btn-primary">
              <Plus size={16} /> Nueva meta
            </button>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Metas activas" icon={Target} value={active.length} />
        <StatCard label="Completadas" icon={CheckCircle2} value={completed.length} />
        <StatCard label="Progreso medio" value={`${avg}%`}>
          <Progress value={avg} className="mt-3" label="Progreso medio" />
        </StatCard>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="overflow-x-auto">
        <Segmented
          ariaLabel="Filtrar metas"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Activas', count: active.length },
            { value: 'annual', label: 'Anuales', count: count('annual') },
            { value: 'monthly', label: 'Mensuales', count: count('monthly') },
            { value: 'weekly', label: 'Semanales', count: count('weekly') },
            { value: 'completed', label: 'Completadas', count: completed.length },
          ]}
        />
        </div>
        <Segmented
          ariaLabel="Agrupar metas"
          value={view}
          onChange={setView}
          options={[
            { value: 'roles', label: 'Por rol' },
            { value: 'list', label: 'Lista' },
          ]}
        />
      </div>

      {view === 'roles' ? (
        <div className="space-y-6">
          {roles.map((role) => (
            <RoleSection
              key={role.id}
              role={role}
              goals={visible.filter((g) => g.roleId === role.id)}
              allGoals={goals.filter((g) => g.roleId === role.id)}
              onAdd={() => openNew(role.id)}
              onRename={(name) => renameRole(role.id, name)}
            >
              {(list) => list.map((g) => renderCard(g, false))}
            </RoleSection>
          ))}
          {unassigned.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full border border-subtle" aria-hidden />
                <h2 className="text-sm font-semibold">Sin rol asignado</h2>
                <span className="text-xs text-subtle">{unassigned.length}</span>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{unassigned.map((g) => renderCard(g, true))}</div>
            </section>
          )}
        </div>
      ) : visible.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Target}
            title={filter === 'completed' ? 'Aún no completaste metas' : 'No hay metas aquí'}
            description="Las metas claras y medibles son más fáciles de alcanzar."
            action={
              <button onClick={() => openNew()} className="btn-primary">
                <Plus size={16} /> Nueva meta
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((g) => renderCard(g, true))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={newRoleId && roleById.get(newRoleId) ? `Nueva meta · ${roleById.get(newRoleId)!.name}` : 'Nueva meta'}>
        <GoalForm
          key={`${open}-${newRoleId ?? ''}`}
          roles={roles}
          initialRoleId={newRoleId}
          onCancel={() => setOpen(false)}
          onSubmit={(g) => {
            addGoal(g)
            setOpen(false)
          }}
        />
      </Modal>
    </>
  )
}

/** Sección de un rol: encabezado editable, resumen y sus metas. */
function RoleSection({
  role,
  goals,
  allGoals,
  onAdd,
  onRename,
  children,
}: {
  role: Role
  goals: Goal[]
  allGoals: Goal[]
  onAdd: () => void
  onRename: (name: string) => void
  children: (goals: Goal[]) => ReactNode
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(role.name)
  const activeCount = allGoals.filter((g) => goalStatus(g) !== 'completed').length
  const doneCount = allGoals.length - activeCount
  const avg = allGoals.length ? Math.round(allGoals.reduce((s, g) => s + g.progress, 0) / allGoals.length) : null

  const commit = () => {
    const name = value.trim()
    if (name) onRename(name)
    else setValue(role.name)
    setEditing(false)
  }

  return (
    <section aria-label={`Metas del rol ${role.name}`}>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <RoleDot role={role} />
        {editing ? (
          <input
            autoFocus
            className="input max-w-xs py-1 text-sm"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') {
                setValue(role.name)
                setEditing(false)
              }
            }}
            aria-label="Nombre del rol"
          />
        ) : (
          <h2 className="group flex items-center gap-1.5 text-sm font-semibold">
            {role.name}
            <button onClick={() => setEditing(true)} className="btn-icon h-6 w-6 text-subtle" aria-label={`Renombrar rol ${role.name}`}>
              <Pencil size={12} />
            </button>
          </h2>
        )}
        <span className="text-xs text-subtle">
          {activeCount} activa{activeCount === 1 ? '' : 's'}
          {doneCount > 0 && ` · ${doneCount} completada${doneCount === 1 ? '' : 's'}`}
          {avg !== null && ` · ${avg}% medio`}
        </span>
        <button onClick={onAdd} className="btn-secondary ml-auto py-1 text-xs">
          <Plus size={14} /> Agregar meta
        </button>
      </div>
      {goals.length === 0 ? (
        <button
          onClick={onAdd}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 text-sm text-subtle hover:border-primary hover:text-primary"
        >
          <Plus size={14} /> {allGoals.length ? 'No hay metas en este filtro · Agregar otra' : `Agrega tu primera meta como ${role.name}`}
        </button>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{children(goals)}</div>
      )}
    </section>
  )
}

function GoalCard({
  goal,
  roles,
  role,
  showRole,
  onDelete,
  onProgress,
}: {
  goal: Goal
  roles: Role[]
  role?: Role
  showRole: boolean
  onDelete: (id: string) => void
  onProgress: (id: string, p: number) => void
}) {
  const setGoalRole = useStore((s) => s.setGoalRole)
  const status = statusMeta[goalStatus(goal)]
  const StatusIcon = status.icon
  const left = daysLeft(goal.dueDate)
  const overdue = left < 0 && goal.progress < 100

  return (
    <article className="card flex flex-col p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={status.tone}>
            <StatusIcon size={12} /> {status.label}
          </Badge>
          <Badge tone={priorityTone[goal.priority]}>Prioridad {PRIORITY_LABEL[goal.priority].toLowerCase()}</Badge>
          {showRole && role && (
            <Badge tone="neutral">
              <RoleDot role={role} className="h-2 w-2" /> {role.name}
            </Badge>
          )}
        </div>
        <button
          onClick={() => confirm(`¿Eliminar "${goal.title}"?`) && onDelete(goal.id)}
          className="btn-icon -mr-2 -mt-1 hover:text-danger"
          aria-label={`Eliminar ${goal.title}`}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <h3 className="font-semibold">{goal.title}</h3>
      {goal.description && <p className="mt-1 text-sm text-muted">{goal.description}</p>}

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">Progreso</span>
          <span className="tabular font-semibold">{goal.progress}%</span>
        </div>
        {goal.metric ? (
          <MetricSection goal={goal} />
        ) : goal.steps && goal.steps.length ? (
          <StepsSection goal={goal} />
        ) : (
          <>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={goal.progress}
              onChange={(e) => onProgress(goal.id, Number(e.target.value))}
              className={cn('w-full cursor-pointer', goal.progress >= 100 ? 'accent-[rgb(var(--success))]' : 'accent-[rgb(var(--primary))]')}
              aria-label={`Actualizar progreso de ${goal.title}`}
            />
            <AddStepInline goalId={goal.id} label="Dividir en pasos" />
          </>
        )}
        <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3 text-xs">
          <span className="flex min-w-0 items-center gap-2 text-subtle">
            {GOAL_TYPE_LABEL[goal.type]}
            <select
              value={goal.roleId && roles.some((r) => r.id === goal.roleId) ? goal.roleId : ''}
              onChange={(e) => setGoalRole(goal.id, e.target.value || undefined)}
              className="max-w-[9rem] truncate rounded border-none bg-transparent py-0 pl-0 pr-5 text-xs text-subtle hover:text-foreground focus:ring-1"
              aria-label={`Rol de ${goal.title}`}
            >
              <option value="">Sin rol</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </span>
          <span className={cn('shrink-0 whitespace-nowrap', overdue ? 'font-medium text-danger' : 'text-subtle')}>
            <CalendarClock size={12} className="mr-1 inline" />
            {formatDate(goal.dueDate, { day: 'numeric', month: 'short', year: 'numeric' })}
            {goal.progress < 100 && (overdue ? ' · vencida' : left <= 7 ? ` · ${left} d` : '')}
          </span>
        </div>
      </div>
    </article>
  )
}

/** Meta numérica: cuánto llevas, cuánto falta y registro de aportes. */
function MetricSection({ goal }: { goal: Goal }) {
  const { addGoalEntry, deleteGoalEntry } = useStore()
  const m = goal.metric!
  const kind = metricKind(m)
  const isCount = kind === 'count'
  const current = metricCurrent(m)
  const remaining = Math.max(0, m.target - current)
  const [adding, setAdding] = useState(false)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(toISODate())
  const [note, setNote] = useState('')
  const [showAll, setShowAll] = useState(false)
  const entries = [...m.entries].sort((a, b) => b.date.localeCompare(a.date))

  // Ritmo necesario por mes hasta la fecha límite
  const monthsLeft = Math.max(1, daysLeft(goal.dueDate) / 30)
  const perMonth = remaining / monthsLeft

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = isCount ? parseInteger(amount) : parseFloat(amount.replace(/\./g, '').replace(',', '.'))
    if (!v) return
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
          <dt className="text-[11px] text-subtle">Llevas</dt>
          <dd className="tabular text-sm font-semibold">{formatAmount(current, m.unit)}</dd>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <dt className="text-[11px] text-subtle">Te falta</dt>
          <dd className="tabular text-sm font-semibold">{formatAmount(remaining, m.unit)}</dd>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <dt className="text-[11px] text-subtle">Meta</dt>
          <dd className="tabular text-sm font-semibold">{formatAmount(m.target, m.unit)}</dd>
        </div>
      </dl>
      {remaining > 0 && daysLeft(goal.dueDate) > 0 && (
        <p className="mt-2 text-xs text-subtle">
          Para llegar a tiempo necesitas ≈ <span className="font-medium text-foreground">{formatAmount(Math.ceil(perMonth), m.unit)}</span> por mes{isCount && perMonth / 4.3 >= 1 ? ` (≈ ${Math.ceil(perMonth / 4.3)} por semana)` : ''}.
        </p>
      )}

      {adding ? (
        <form onSubmit={submit} className="mt-3 space-y-2 rounded-lg border p-3">
          <div className="grid grid-cols-2 gap-2">
            <input autoFocus inputMode={isCount ? 'numeric' : 'decimal'} className="input py-1.5 tabular" placeholder={isCount ? `Cantidad${m.unit ? ` (${m.unit})` : ''}` : `Monto (${m.unit || 'valor'})`} value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={isCount ? 'Cantidad del avance' : 'Monto del avance'} required />
            <input type="date" className="input py-1.5" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Fecha" />
          </div>
          <input className="input py-1.5" placeholder={isCount ? 'Nota (opcional): ej. nombre del cliente' : kind === 'money' ? 'Nota (opcional): ej. depósito de sueldo' : 'Nota (opcional)'} value={note} onChange={(e) => setNote(e.target.value)} aria-label="Nota" />
          <p className="text-[11px] text-subtle">{kind === 'money' ? 'Usa un número negativo si retiraste dinero.' : 'Usa un número negativo para restar.'}</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary py-1.5">Cancelar</button>
            <button type="submit" className="btn-primary py-1.5">Guardar avance</button>
          </div>
        </form>
      ) : (
        <div className="mt-3 flex gap-2">
          {isCount && remaining > 0 && (
            <button
              onClick={() => addGoalEntry(goal.id, { amount: 1, date: toISODate(), note: '' })}
              className="btn-primary shrink-0 py-1.5"
              aria-label={`Sumar 1 a ${goal.title}`}
            >
              +1
            </button>
          )}
          <button onClick={() => setAdding(true)} className="btn-secondary w-full py-1.5">
            <Plus size={14} /> Registrar avance
          </button>
        </div>
      )}

      {entries.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium text-muted">Historial de avances</p>
          <ul className="divide-y text-sm">
            {(showAll ? entries : entries.slice(0, 3)).map((e) => (
              <li key={e.id} className="group flex items-center gap-2 py-1.5">
                <span className="tabular w-14 shrink-0 text-xs text-subtle">{formatDate(e.date)}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{e.note || 'Avance'}</span>
                <span className={cn('tabular text-xs font-semibold', e.amount >= 0 ? 'text-success' : 'text-danger')}>
                  {e.amount >= 0 ? '+' : ''}
                  {formatAmount(e.amount, m.unit)}
                </span>
                <button onClick={() => deleteGoalEntry(goal.id, e.id)} className="btn-icon h-6 w-6 opacity-0 hover:text-danger focus:opacity-100 group-hover:opacity-100" aria-label="Eliminar avance">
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
          <p className="mt-1 text-[11px] text-subtle">Valor inicial: {formatAmount(m.start, m.unit)}</p>
        </div>
      )}
    </div>
  )
}

/** Meta por pasos: cada paso completado suma progreso. */
function StepsSection({ goal }: { goal: Goal }) {
  const { toggleGoalStep, deleteGoalStep } = useStore()
  const steps = goal.steps!
  const done = steps.filter((x) => x.done).length
  return (
    <div>
      <Progress value={goal.progress} label={`Progreso de ${goal.title}`} />
      <p className="mt-2 text-xs text-subtle">
        {done} de {steps.length} pasos · {steps.length - done === 0 ? '¡Meta cumplida!' : `te faltan ${steps.length - done}`}
      </p>
      <ul className="mt-2 space-y-1">
        {steps.map((st) => (
          <li key={st.id} className="group flex items-center gap-2">
            <button
              onClick={() => toggleGoalStep(goal.id, st.id)}
              aria-pressed={st.done}
              className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-surface-2"
            >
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

function AddStepInline({ goalId, label }: { goalId: string; label: string }) {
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
        setText('')
      }}
      className="mt-2 flex gap-2"
    >
      <input autoFocus className="input py-1.5" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nuevo paso (Enter)" aria-label="Nuevo paso" onBlur={() => !text && setOpen(false)} />
      <button type="submit" className="btn-secondary shrink-0 py-1.5">Añadir</button>
    </form>
  )
}

/** Número entero: ignora separadores de miles y decimales ("1.250" → 1250). */
function parseInteger(v: string) {
  return parseInt(v.replace(/[.\s]/g, '').split(',')[0], 10) || 0
}

const KIND_META: Record<MetricKind, { hint: string; target: string; start: string; unit: string; defaultUnit: string; suggestions: string[] }> = {
  count: {
    hint: 'Para contar cosas: clientes, ventas, libros, entrenamientos… Se muestra como "45 clientes" o solo "45".',
    target: '45',
    start: '0',
    unit: 'clientes, libros…',
    defaultUnit: '',
    suggestions: ['clientes', 'ventas', 'libros', 'entrenamientos', 'publicaciones', 'reuniones', 'veces'],
  },
  money: { hint: 'Para ahorrar, facturar o juntar dinero.', target: '3.000.000', start: '500.000', unit: '', defaultUnit: 'Gs', suggestions: [] },
  measure: { hint: 'Para medidas con decimales: kilos, kilómetros, horas…', target: '10,5', start: '0', unit: 'kg, km, horas…', defaultUnit: 'kg', suggestions: ['kg', 'km', 'horas', 'litros', 'cm'] },
}

function GoalForm({
  onSubmit,
  onCancel,
  roles,
  initialRoleId,
}: {
  onSubmit: (g: Omit<Goal, 'id'>) => void
  onCancel: () => void
  roles: Role[]
  initialRoleId?: string
}) {
  const [roleId, setRoleId] = useState(initialRoleId ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<GoalType>('monthly')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState(toISODate(new Date(Date.now() + 30 * 86_400_000)))
  const [mode, setMode] = useState<'manual' | 'metric' | 'steps'>('metric')
  const [target, setTarget] = useState('')
  const [start, setStart] = useState('')
  const [kind, setKind] = useState<MetricKind>('count')
  const [unit, setUnit] = useState('')
  const [stepsText, setStepsText] = useState('')

  const num = (v: string) => parseFloat(v.replace(/\./g, '').replace(',', '.')) || 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const base = { title: title.trim(), description: description.trim(), type, priority, dueDate, progress: 0, roleId: roleId || undefined }
    if (mode === 'metric') {
      const parse = kind === 'count' ? parseInteger : num
      if (!parse(target)) return
      onSubmit({ ...base, metric: { kind, target: parse(target), start: parse(start), unit: unit.trim(), entries: [] } })
    } else if (mode === 'steps') {
      const steps = stepsText.split('\n').map((t) => t.trim()).filter(Boolean).map((text) => ({ id: uid(), text, done: false }))
      onSubmit({ ...base, steps })
    } else onSubmit(base)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Rol">
        <select className="input" value={roleId} onChange={(e) => setRoleId(e.target.value)}>
          <option value="">Sin rol</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Título">
        <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Alcanzar 45 clientes" />
      </Field>
      <Field label="Descripción">
        <textarea className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="¿Cómo sabrás que la lograste?" />
      </Field>
      <fieldset>
        <legend className="label">¿Cómo quieres medir el avance?</legend>
        <Segmented
          ariaLabel="Forma de medir"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'metric', label: 'Con un número' },
            { value: 'steps', label: 'Por pasos' },
            { value: 'manual', label: 'Manual %' },
          ]}
        />
      </fieldset>
      {mode === 'metric' && (
        <>
          <fieldset>
            <legend className="label">Tipo de cantidad</legend>
            <Segmented
              ariaLabel="Tipo de cantidad"
              value={kind}
              onChange={(k) => {
                setKind(k)
                setUnit(KIND_META[k].defaultUnit)
              }}
              options={[
                { value: 'count', label: 'Número entero' },
                { value: 'money', label: 'Dinero' },
                { value: 'measure', label: 'Otra medida' },
              ]}
            />
            <p className="mt-1.5 text-xs text-subtle">{KIND_META[kind].hint}</p>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Meta">
              <input className="input tabular" inputMode={kind === 'count' ? 'numeric' : 'decimal'} required value={target} onChange={(e) => setTarget(e.target.value)} placeholder={KIND_META[kind].target} />
            </Field>
            <Field label="Ya tengo">
              <input className="input tabular" inputMode={kind === 'count' ? 'numeric' : 'decimal'} value={start} onChange={(e) => setStart(e.target.value)} placeholder={KIND_META[kind].start} />
            </Field>
            <Field label={kind === 'count' ? 'Qué cuentas (opcional)' : kind === 'money' ? 'Moneda' : 'Unidad'}>
              {kind === 'money' ? (
                <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
                  {['Gs', '$', 'US$', '€'].map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <input className="input" list={`goal-units-${kind}`} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder={KIND_META[kind].unit} />
                  <datalist id={`goal-units-${kind}`}>
                    {KIND_META[kind].suggestions.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
          </div>
        </>
      )}
      {mode === 'steps' && (
        <Field label="Pasos (uno por línea)">
          <textarea className="input" rows={4} value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={'Inscribirme al curso\nTerminar módulo 1\nRendir el examen'} />
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Tipo">
          <select className="input" value={type} onChange={(e) => setType(e.target.value as GoalType)}>
            {Object.entries(GOAL_TYPE_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Prioridad">
          <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {(['high', 'medium', 'low'] as const).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Fecha límite">
          <input className="input" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      </div>
      <FormActions onCancel={onCancel} submitLabel="Crear meta" />
    </form>
  )
}
