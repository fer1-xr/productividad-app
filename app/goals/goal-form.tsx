'use client'

import { useState, type FormEvent } from 'react'
import { BarChart3, CheckSquare, Flame, GraduationCap, ListChecks, Percent, Repeat, type LucideIcon } from 'lucide-react'
import { Field, FormActions, Segmented } from '../components/ui'
import {
  GOAL_TYPE_HINT,
  GOAL_TYPE_LABEL,
  suggestedDueDate,
  LEVEL_PRESETS,
  PERIOD_LABEL,
  PRIORITY_LABEL,
  type FrequencyPeriod,
  type Goal,
  type GoalMode,
  type GoalType,
  type MetricKind,
  type Priority,
} from '@/lib/store'
import type { Role } from '@/lib/planner'
import { cn, toISODate, uid } from '@/lib/utils'
import { parseDecimal, parseInteger } from './goal-modes'

const MODES: { value: GoalMode; label: string; icon: LucideIcon; example: string }[] = [
  { value: 'binary', label: 'Sí / No', icon: CheckSquare, example: 'Se logra o no: conseguir la visa, mudarme' },
  { value: 'metric', label: 'Número', icon: BarChart3, example: '45 clientes, ahorrar 3.000.000, bajar a 80 kg' },
  { value: 'levels', label: 'Niveles', icon: GraduationCap, example: 'Inglés de A2 a B2, cinturón negro' },
  { value: 'frequency', label: 'Frecuencia', icon: Repeat, example: 'Gimnasio 3 veces por semana' },
  { value: 'streak', label: 'Racha', icon: Flame, example: '30 días seguidos sin azúcar' },
  { value: 'steps', label: 'Pasos', icon: ListChecks, example: 'Un plan con hitos a tachar' },
  { value: 'manual', label: 'Porcentaje', icon: Percent, example: 'Estimas tú el avance (0–100 %)' },
]

const TITLE_PLACEHOLDER: Record<GoalMode, string> = {
  binary: 'Ej: Aprender inglés',
  metric: 'Ej: Alcanzar 45 clientes',
  levels: 'Ej: Aprender inglés',
  frequency: 'Ej: Ir al gimnasio',
  streak: 'Ej: 30 días sin redes sociales',
  steps: 'Ej: Lanzar mi emprendimiento',
  manual: 'Ej: Ordenar la casa',
}

const KIND_META: Record<MetricKind, { hint: string; target: string; start: string; unit: string; defaultUnit: string; suggestions: string[] }> = {
  count: {
    hint: 'Para contar cosas: clientes, ventas, libros, entrenamientos… Se muestra como "45 clientes" o solo "45".',
    target: '45',
    start: '0',
    unit: 'clientes, libros…',
    defaultUnit: '',
    suggestions: ['clientes', 'ventas', 'libros', 'entrenamientos', 'publicaciones', 'reuniones', 'veces', 'horas'],
  },
  money: { hint: 'Para ahorrar, facturar, pagar deudas o juntar dinero.', target: '3.000.000', start: '500.000', unit: '', defaultUnit: 'Gs', suggestions: [] },
  measure: { hint: 'Para medidas con decimales: kilos, kilómetros, horas…', target: '80', start: '90', unit: 'kg, km, horas…', defaultUnit: 'kg', suggestions: ['kg', 'km', 'horas', 'litros', 'cm', '%'] },
}

export function GoalForm({
  onSubmit,
  onCancel,
  roles,
  initialRoleId,
  initial,
}: {
  onSubmit: (g: Omit<Goal, 'id'>) => void
  onCancel: () => void
  roles: Role[]
  initialRoleId?: string
  /** Si se pasa, el formulario edita esta meta (sólo datos generales) */
  initial?: Goal
}) {
  const editing = !!initial
  const [roleId, setRoleId] = useState(initial?.roleId ?? initialRoleId ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [why, setWhy] = useState(initial?.why ?? '')
  const [type, setType] = useState<GoalType>(initial?.type ?? 'monthly')
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? suggestedDueDate('monthly'))
  const [mode, setMode] = useState<GoalMode>('binary')

  // Número
  const [kind, setKind] = useState<MetricKind>('count')
  const [tracking, setTracking] = useState<'sum' | 'latest'>('sum')
  const [target, setTarget] = useState('')
  const [start, setStart] = useState('')
  const [unit, setUnit] = useState('')
  // Pasos
  const [stepsText, setStepsText] = useState('')
  // Frecuencia
  const [times, setTimes] = useState('3')
  const [period, setPeriod] = useState<FrequencyPeriod>('week')
  // Niveles
  const [presetId, setPresetId] = useState('cefr')
  const [customLevels, setCustomLevels] = useState('')
  const [levelStart, setLevelStart] = useState(LEVEL_PRESETS[0].start)
  const [levelTarget, setLevelTarget] = useState(LEVEL_PRESETS[0].target)
  // Racha
  const [streakDays, setStreakDays] = useState('30')
  const [streakFrom, setStreakFrom] = useState(toISODate())
  const [error, setError] = useState('')

  const preset = LEVEL_PRESETS.find((p) => p.id === presetId)!
  const levelList = presetId === 'custom' ? customLevels.split('\n').map((t) => t.trim()).filter(Boolean) : preset.levels
  const parse = (v: string) => (kind === 'count' ? parseInteger(v) : parseDecimal(v))

  const choosePreset = (id: string) => {
    const p = LEVEL_PRESETS.find((x) => x.id === id)!
    setPresetId(id)
    setLevelStart(p.start)
    setLevelTarget(p.id === 'custom' ? 0 : p.target)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!title.trim()) return
    const base = {
      title: title.trim(),
      description: description.trim(),
      why: why.trim() || undefined,
      type,
      priority,
      dueDate,
      roleId: roleId || undefined,
    }
    if (editing) {
      onSubmit({ ...initial!, ...base })
      return
    }
    const common = { ...base, progress: 0, createdAt: toISODate() }

    switch (mode) {
      case 'binary':
        return onSubmit({ ...common, mode, done: false })
      case 'metric': {
        const t = parse(target)
        const s = parse(start)
        if (!t && t !== 0) return setError('Escribe la meta numérica.')
        if (t === s) return setError('La meta tiene que ser distinta del valor actual.')
        // Bajar un valor sólo tiene sentido anotando el valor actual
        const trk = t < s ? 'latest' : tracking
        return onSubmit({ ...common, mode, metric: { kind, tracking: trk, target: t, start: s, unit: unit.trim(), entries: [] } })
      }
      case 'steps': {
        const steps = stepsText.split('\n').map((t) => t.trim()).filter(Boolean).map((text) => ({ id: uid(), text, done: false }))
        if (!steps.length) return setError('Escribe al menos un paso.')
        return onSubmit({ ...common, mode, steps })
      }
      case 'frequency': {
        const n = parseInteger(times)
        if (n < 1) return setError('Indica cuántas veces.')
        return onSubmit({ ...common, mode, frequency: { times: n, period, checkins: [] } })
      }
      case 'levels': {
        if (levelList.length < 2) return setError('La escala necesita al menos 2 niveles.')
        const st = Math.min(levelStart, levelList.length - 1)
        const tg = Math.min(levelTarget, levelList.length - 1)
        if (tg <= st) return setError('El nivel meta tiene que estar por encima del nivel actual.')
        return onSubmit({ ...common, mode, levels: { levels: levelList, start: st, target: tg, current: st, history: [] } })
      }
      case 'streak': {
        const n = parseInteger(streakDays)
        if (n < 1) return setError('Indica cuántos días.')
        return onSubmit({ ...common, mode, streak: { targetDays: n, startDate: streakFrom, resets: [] } })
      }
      default:
        return onSubmit({ ...common, mode: 'manual' })
    }
  }

  const down = mode === 'metric' && target && start && parse(target) < parse(start)

  return (
    <form onSubmit={submit} className="space-y-4">
      {!editing && (
        <fieldset>
          <legend className="label">¿Cómo vas a medir esta meta?</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MODES.map((m) => {
              const Icon = m.icon
              const active = mode === m.value
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMode(m.value)}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors',
                    active ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'hover:bg-surface-2',
                  )}
                >
                  <span className={cn('flex items-center gap-1.5 text-sm font-semibold', active && 'text-primary')}>
                    <Icon size={15} /> {m.label}
                  </span>
                  <span className="text-[11px] leading-snug text-subtle">{m.example}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título">
          <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={TITLE_PLACEHOLDER[mode]} />
        </Field>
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
      </div>

      {/* --------------------- Campos según la forma de medir --------------------- */}
      {!editing && mode === 'binary' && (
        <p className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
          Se marca como <strong>lograda</strong> o <strong>no lograda</strong>. Tip: en la descripción escribe cómo sabrás que la cumpliste (ej. «aprobar el examen
          B2» o «mantener una reunión en inglés sin ayuda»).
        </p>
      )}

      {!editing && mode === 'metric' && (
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
            <Field label="Tengo hoy">
              <input className="input tabular" inputMode={kind === 'count' ? 'numeric' : 'decimal'} value={start} onChange={(e) => setStart(e.target.value)} placeholder={KIND_META[kind].start} />
            </Field>
            <Field label="Meta">
              <input className="input tabular" inputMode={kind === 'count' ? 'numeric' : 'decimal'} required value={target} onChange={(e) => setTarget(e.target.value)} placeholder={KIND_META[kind].target} />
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
          {down ? (
            <p className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
              Meta para <strong>bajar</strong> (la meta es menor que lo que tienes hoy). Irás anotando el valor actual: peso, deuda, gastos…
            </p>
          ) : (
            <fieldset>
              <legend className="label">¿Cómo registras el avance?</legend>
              <Segmented
                ariaLabel="Cómo registras el avance"
                value={tracking}
                onChange={setTracking}
                options={[
                  { value: 'sum', label: 'Sumando avances' },
                  { value: 'latest', label: 'Anotando el valor actual' },
                ]}
              />
              <p className="mt-1.5 text-xs text-subtle">
                {tracking === 'sum' ? 'Cada registro se suma: +1 cliente, +250.000 Gs ahorrados.' : 'Cada registro reemplaza al anterior: saldo de la cuenta, seguidores, kilómetros que corres.'}
              </p>
            </fieldset>
          )}
        </>
      )}

      {!editing && mode === 'levels' && (
        <>
          <Field label="Escala">
            <select className="input" value={presetId} onChange={(e) => choosePreset(e.target.value)}>
              {LEVEL_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
          {presetId === 'custom' && (
            <Field label="Niveles, del más bajo al más alto (uno por línea)">
              <textarea className="input" rows={4} value={customLevels} onChange={(e) => setCustomLevels(e.target.value)} placeholder={'Nunca toqué una guitarra\nAcordes básicos\nToco 5 canciones\nToco en público'} />
            </Field>
          )}
          {levelList.length >= 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mi nivel hoy">
                <select className="input" value={Math.min(levelStart, levelList.length - 1)} onChange={(e) => setLevelStart(Number(e.target.value))}>
                  {levelList.map((l, i) => (
                    <option key={i} value={i}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Quiero llegar a">
                <select className="input" value={Math.min(levelTarget, levelList.length - 1)} onChange={(e) => setLevelTarget(Number(e.target.value))}>
                  {levelList.map((l, i) => (
                    <option key={i} value={i} disabled={i <= levelStart}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}
        </>
      )}

      {!editing && mode === 'frequency' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Cuántas veces">
            <input className="input tabular" inputMode="numeric" value={times} onChange={(e) => setTimes(e.target.value)} placeholder="3" />
          </Field>
          <Field label="Cada">
            <select className="input" value={period} onChange={(e) => setPeriod(e.target.value as FrequencyPeriod)}>
              {(['day', 'week', 'month'] as const).map((p) => (
                <option key={p} value={p}>
                  {PERIOD_LABEL[p].one}
                </option>
              ))}
            </select>
          </Field>
          <p className="text-xs text-subtle sm:col-span-2">El progreso compara lo que hiciste con lo esperado desde hoy hasta la fecha límite. Hacer de más una semana no compensa otra.</p>
        </div>
      )}

      {!editing && mode === 'streak' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Días seguidos">
            <input className="input tabular" inputMode="numeric" value={streakDays} onChange={(e) => setStreakDays(e.target.value)} placeholder="30" />
          </Field>
          <Field label="Contar desde">
            <input className="input" type="date" value={streakFrom} onChange={(e) => setStreakFrom(e.target.value)} max={toISODate()} />
          </Field>
          <p className="text-xs text-subtle sm:col-span-2">Los días suman solos. Si un día fallas, reinicias la racha (tu mejor racha queda guardada).</p>
        </div>
      )}

      {!editing && mode === 'steps' && (
        <Field label="Pasos (uno por línea)">
          <textarea className="input" rows={4} value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={'Inscribirme al curso\nTerminar módulo 1\nRendir el examen'} />
        </Field>
      )}

      {/* ------------------------------- Generales ------------------------------- */}
      <Field label="Descripción">
        <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="¿Cómo sabrás que la lograste?" />
      </Field>
      <Field label="¿Por qué es importante para ti? (opcional)">
        <input className="input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Tu motivación, para leerla en los días difíciles" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Plazo">
          <select
            className="input"
            value={type}
            onChange={(e) => {
              const t = e.target.value as GoalType
              setType(t)
              if (!editing) setDueDate(suggestedDueDate(t))
            }}
          >
            <optgroup label="Periodo">
              {(['weekly', 'monthly', 'annual'] as const).map((v) => (
                <option key={v} value={v}>
                  {GOAL_TYPE_LABEL[v]}
                </option>
              ))}
            </optgroup>
            <optgroup label="Horizonte">
              {(['short', 'medium', 'long'] as const).map((v) => (
                <option key={v} value={v}>
                  {GOAL_TYPE_LABEL[v]} ({GOAL_TYPE_HINT[v].toLowerCase()})
                </option>
              ))}
            </optgroup>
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
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <FormActions onCancel={onCancel} submitLabel={editing ? 'Guardar cambios' : 'Crear meta'} />
    </form>
  )
}
