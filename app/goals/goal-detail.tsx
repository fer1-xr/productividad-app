'use client'

/** Vista ampliada de una meta: seguimiento completo y edición de todo. */
import { useState } from 'react'
import { CalendarClock, CalendarPlus, Check, Quote, Trash2, X } from 'lucide-react'
import { Badge, Modal } from '../components/ui'
import { RoleDot } from '../components/planner-ui'
import {
  GOAL_MODE_LABEL,
  GOAL_TYPE_LABEL,
  goalMode,
  goalStatus,
  PRIORITY_LABEL,
  SMART_INFO,
  smartCheck,
  useStore,
  type Goal,
  type SmartKey,
} from '@/lib/store'
import { cn, formatDate } from '@/lib/utils'
import { daysLeft, GoalBody, GoalExtras } from './goal-modes'
import { GoalForm, SmartMeter, type NewHabit } from './goal-form'

type Tab = 'track' | 'edit'

const STATUS = {
  completed: { label: 'Completada', tone: 'success' },
  in_progress: { label: 'En progreso', tone: 'primary' },
  not_started: { label: 'Sin iniciar', tone: 'neutral' },
} as const
const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' } as const

export function GoalDetail({
  goalId,
  initialTab = 'track',
  onClose,
  withNewHabits,
}: {
  goalId: string | null
  initialTab?: Tab
  onClose: () => void
  withNewHabits: (g: Omit<Goal, 'id'>, nh: NewHabit[]) => Omit<Goal, 'id'>
}) {
  const goal = useStore((s) => s.goals.find((g) => g.id === goalId))
  const open = !!goalId && !!goal
  return (
    <Modal open={open} onClose={onClose} title={goal?.title ?? 'Meta'} size="xl" autoFocus={false}>
      {goal && <DetailBody key={`${goal.id}-${initialTab}`} goal={goal} initialTab={initialTab} onClose={onClose} withNewHabits={withNewHabits} />}
    </Modal>
  )
}

function DetailBody({
  goal,
  initialTab,
  onClose,
  withNewHabits,
}: {
  goal: Goal
  initialTab: Tab
  onClose: () => void
  withNewHabits: (g: Omit<Goal, 'id'>, nh: NewHabit[]) => Omit<Goal, 'id'>
}) {
  const { roles, updateGoal, deleteGoal } = useStore()
  const [tab, setTab] = useState<Tab>(initialTab)
  const [saved, setSaved] = useState(false)
  const role = roles.find((r) => r.id === goal.roleId)
  const status = goalStatus(goal)
  const left = daysLeft(goal.dueDate)
  const overdue = left < 0 && status !== 'completed'
  const smart = smartCheck(goal)

  return (
    <div className="-mt-1">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
        <Badge tone={PRIORITY_TONE[goal.priority]}>Prioridad {PRIORITY_LABEL[goal.priority].toLowerCase()}</Badge>
        <Badge tone="neutral">{GOAL_MODE_LABEL[goalMode(goal)]}</Badge>
        <Badge tone="neutral">{GOAL_TYPE_LABEL[goal.type]}</Badge>
        {role && (
          <Badge tone="neutral">
            <RoleDot role={role} className="h-2 w-2" /> {role.name}
          </Badge>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="min-w-0">
          {goal.description && <p className="text-sm text-muted">{goal.description}</p>}
          {goal.why && (
            <p className="mt-2 flex gap-1.5 text-sm italic text-subtle">
              <Quote size={14} className="mt-0.5 shrink-0 text-gold" /> {goal.why}
            </p>
          )}
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-subtle">
            {goal.createdAt && (
              <span>
                <CalendarPlus size={12} className="mr-1 inline" />
                Creada el {formatDate(goal.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            )}
            <span className={overdue ? 'font-medium text-danger' : undefined}>
              <CalendarClock size={12} className="mr-1 inline" />
              Vence el {formatDate(goal.dueDate, { day: 'numeric', month: 'long', year: 'numeric' })}
              {status !== 'completed' && (overdue ? ' · vencida' : ` · faltan ${left} días`)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <span className={cn('tabular text-4xl font-semibold leading-none', status === 'completed' ? 'text-success' : 'text-primary')}>{goal.progress}%</span>
          <SmartMeter check={smart} />
        </div>
      </div>

      {/* Pestañas */}
      <div className="mt-5 flex gap-1 border-b" role="tablist" aria-label="Vista de la meta">
        {(
          [
            ['track', 'Seguimiento'],
            ['edit', 'Editar'],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            role="tab"
            aria-selected={tab === v}
            onClick={() => {
              setTab(v)
              setSaved(false)
            }}
            className={cn('-mb-px border-b-2 px-4 py-2 text-sm font-medium', tab === v ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground')}
          >
            {label}
          </button>
        ))}
        {saved && (
          <span className="ml-auto flex items-center gap-1 self-center text-xs text-success" role="status">
            <Check size={13} /> Cambios guardados
          </span>
        )}
      </div>

      {tab === 'track' ? (
        <div className="mt-5 grid gap-6 md:grid-cols-5">
          <div className="md:col-span-3">
            <GoalBody goal={goal} />
          </div>
          <aside className="space-y-5 md:col-span-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle">Chequeo SMART</p>
              <ul className="space-y-1.5">
                {(Object.keys(smart) as SmartKey[]).map((k) => (
                  <li key={k} className="flex gap-2 text-sm">
                    <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold', smart[k] ? 'bg-success text-white' : 'border border-dashed text-subtle')}>{k}</span>
                    <span>
                      <span className="font-medium">{SMART_INFO[k].name}</span>
                      {!smart[k] && <span className="block text-xs text-subtle">{SMART_INFO[k].tip}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {Object.values(smart).some((v) => !v) && (
                <button onClick={() => setTab('edit')} className="mt-2 text-xs font-medium text-primary hover:underline">
                  Completar en «Editar» →
                </button>
              )}
            </div>
            <GoalExtras goal={goal} expanded />
            {!(goal.obstacles ?? []).length && !(goal.habitIds ?? []).length && (
              <p className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
                Aún no anticipaste obstáculos ni vinculaste hábitos.{' '}
                <button onClick={() => setTab('edit')} className="font-medium text-primary hover:underline">
                  Agregarlos
                </button>
              </p>
            )}
          </aside>
        </div>
      ) : (
        <div className="mt-5">
          <GoalForm
            roles={roles}
            initial={goal}
            onCancel={() => setTab('track')}
            onSubmit={(g, nh) => {
              updateGoal(goal.id, withNewHabits(g, nh))
              setTab('track')
              setSaved(true)
            }}
          />
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <button
          onClick={() => {
            if (!confirm(`¿Eliminar "${goal.title}"?`)) return
            deleteGoal(goal.id)
            onClose()
          }}
          className="inline-flex items-center gap-1.5 text-sm text-danger hover:underline"
        >
          <Trash2 size={14} /> Eliminar meta
        </button>
        <button onClick={onClose} className="btn-secondary">
          <X size={14} /> Cerrar
        </button>
      </div>
    </div>
  )
}
