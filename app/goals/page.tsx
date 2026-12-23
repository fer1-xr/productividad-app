'use client'

import { useState, type ReactNode } from 'react'
import { CalendarClock, CheckCircle2, Maximize2, CircleDashed, Download, Loader, Pencil, Plus, Quote, Target, Trash2 } from 'lucide-react'
import { RoleDot } from '../components/planner-ui'
import { Badge, EmptyState, Modal, PageHeader, Progress, Segmented, StatCard } from '../components/ui'
import {
  GOAL_MODE_LABEL,
  GOAL_TYPE_LABEL,
  goalMode,
  goalStatus,
  PRIORITY_LABEL,
  smartCheck,
  useStore,
  type Goal,
  type GoalMode,
  type GoalType,
  type Priority,
} from '@/lib/store'
import type { Role } from '@/lib/planner'
import { cn, formatDate } from '@/lib/utils'
import { useOpenFromQuery } from '@/lib/use-open-from-query'
import { daysLeft, GoalBody, GoalExtras } from './goal-modes'
import { GoalForm, SmartMeter, type NewHabit } from './goal-form'
import { MethodSteps, VisionCard } from './vision-card'
import { GoalDetail } from './goal-detail'

type Filter = 'all' | GoalType | 'completed'
type View = 'roles' | 'list'

const priorityTone = { high: 'danger', medium: 'warning', low: 'neutral' } as const
const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

const statusMeta = {
  completed: { label: 'Completada', tone: 'success', icon: CheckCircle2 },
  in_progress: { label: 'En progreso', tone: 'primary', icon: Loader },
  not_started: { label: 'Sin iniciar', tone: 'neutral', icon: CircleDashed },
} as const

export default function GoalsPage() {
  const { goals, roles, addGoal, deleteGoal, renameRole, updateGoal, addHabit } = useStore()

  /** Crea los hábitos nuevos del formulario y devuelve sus ids junto a los ya vinculados */
  const withNewHabits = (g: Omit<Goal, 'id'>, newHabits: NewHabit[]): Omit<Goal, 'id'> => {
    if (!newHabits.length) return g
    const ids = newHabits.map((h) => addHabit({ name: h.name, frequency: h.frequency, description: `Para la meta: ${g.title}`, category: 'Productividad' }))
    return { ...g, habitIds: [...(g.habitIds ?? []), ...ids] }
  }
  const [detail, setDetail] = useState<{ id: string; tab: 'track' | 'edit' } | null>(null)
  const [modeFilter, setModeFilter] = useState<GoalMode | 'all'>('all')
  const [open, setOpen] = useState(false)
  const [newRoleId, setNewRoleId] = useState<string | undefined>(undefined)
  const [filter, setFilter] = useState<Filter>('all')
  const [view, setView] = useState<View>('roles')
  const [exporting, setExporting] = useState(false)

  async function exportPdf() {
    setExporting(true)
    try {
      const { downloadGoalsPdf } = await import('@/lib/goals-pdf')
      await downloadGoalsPdf(goals, roles, { habits: useStore.getState().habits, vision: useStore.getState().vision })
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
    .filter((g) => modeFilter === 'all' || goalMode(g) === modeFilter)
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || a.dueDate.localeCompare(b.dueDate))

  const filtering = filter !== 'all' || modeFilter !== 'all'
  const count = (t: GoalType) => active.filter((g) => g.type === t).length
  const roleIds = new Set(roles.map((r) => r.id))
  const unassigned = visible.filter((g) => !g.roleId || !roleIds.has(g.roleId))
  const roleById = new Map(roles.map((r) => [r.id, r]))

  const renderCard = (g: Goal, showRole: boolean) => (
    <GoalCard key={g.id} goal={g} roles={roles} role={g.roleId ? roleById.get(g.roleId) : undefined} showRole={showRole} onDelete={deleteGoal} onOpen={(tab) => setDetail({ id: g.id, tab })} />
  )

  return (
    <>
      <PageHeader
        title="Metas y objetivos"
        description="Visión, metas SMART, OKR, obstáculos previstos y hábitos: para cada rol de tu vida."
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

      <VisionCard />
      <MethodSteps goals={goals} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Metas activas" icon={Target} value={active.length} />
        <StatCard label="Completadas" icon={CheckCircle2} value={completed.length} />
        <StatCard label="Progreso medio" value={`${avg}%`}>
          <Progress value={avg} className="mt-3" label="Progreso medio" />
        </StatCard>
      </div>

      <div className="mb-4 space-y-3">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <Segmented
          ariaLabel="Filtrar metas"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Activas', count: active.length },
            { value: 'weekly', label: 'Semanales', count: count('weekly') },
            { value: 'monthly', label: 'Mensuales', count: count('monthly') },
            { value: 'annual', label: 'Anuales', count: count('annual') },
            { value: 'short', label: 'Corto plazo', count: count('short') },
            { value: 'medium', label: 'Mediano plazo', count: count('medium') },
            { value: 'long', label: 'Largo plazo', count: count('long') },
            { value: 'completed', label: 'Completadas', count: completed.length },
          ]}
        />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
        <select
          className="input w-auto py-1.5 text-sm"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as GoalMode | 'all')}
          aria-label="Filtrar por forma de medir"
        >
          <option value="all">Todas las formas</option>
          {(Object.keys(GOAL_MODE_LABEL) as GoalMode[]).map((m) => (
            <option key={m} value={m}>
              {GOAL_MODE_LABEL[m]} ({goals.filter((g) => goalMode(g) === m).length})
            </option>
          ))}
        </select>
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
      </div>

      {view === 'roles' && filtering && visible.length === 0 ? (
        <div className="card">
          <EmptyState icon={Target} title="No hay metas con este filtro" description="Prueba con otro plazo o forma de medir." />
        </div>
      ) : view === 'roles' ? (
        <div className="space-y-6">
          {roles.filter((role) => !filtering || visible.some((g) => g.roleId === role.id)).map((role) => (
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

      <Modal size="lg" open={open} onClose={() => setOpen(false)} title={newRoleId && roleById.get(newRoleId) ? `Nueva meta · ${roleById.get(newRoleId)!.name}` : 'Nueva meta'}>
        <GoalForm
          key={`${open}-${newRoleId ?? ''}`}
          roles={roles}
          initialRoleId={newRoleId}
          onCancel={() => setOpen(false)}
          onSubmit={(g, nh) => {
            addGoal(withNewHabits(g, nh))
            setOpen(false)
          }}
        />
      </Modal>

      <GoalDetail goalId={detail?.id ?? null} initialTab={detail?.tab} onClose={() => setDetail(null)} withNewHabits={withNewHabits} />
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
  onOpen,
}: {
  goal: Goal
  roles: Role[]
  role?: Role
  showRole: boolean
  onDelete: (id: string) => void
  onOpen: (tab: 'track' | 'edit') => void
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
        <div className="-mr-2 -mt-1 flex shrink-0">
          <button onClick={() => onOpen('track')} className="btn-icon" aria-label={`Abrir ${goal.title} en grande`} title="Ver en grande">
            <Maximize2 size={15} />
          </button>
          <button onClick={() => onOpen('edit')} className="btn-icon" aria-label={`Editar ${goal.title}`} title="Editar">
            <Pencil size={15} />
          </button>
          <button
            onClick={() => confirm(`¿Eliminar "${goal.title}"?`) && onDelete(goal.id)}
            className="btn-icon hover:text-danger"
            aria-label={`Eliminar ${goal.title}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">
          <button onClick={() => onOpen('track')} className="text-left hover:text-primary hover:underline">
            {goal.title}
          </button>
        </h3>
        <button onClick={() => onOpen('edit')} className="mt-0.5 shrink-0" title="SMART: toca para completar lo que falta">
          <SmartMeter check={smartCheck(goal)} size="sm" />
        </button>
      </div>
      {goal.description && <p className="mt-1 text-sm text-muted">{goal.description}</p>}
      {goal.why && (
        <p className="mt-2 flex gap-1.5 text-xs italic text-subtle">
          <Quote size={12} className="mt-0.5 shrink-0 text-gold" /> {goal.why}
        </p>
      )}

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">Progreso · <span className="text-subtle">{GOAL_MODE_LABEL[goalMode(goal)]}</span></span>
          <span className="tabular font-semibold">{goal.progress}%</span>
        </div>
        <GoalBody goal={goal} />
        <GoalExtras goal={goal} />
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

