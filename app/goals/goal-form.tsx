'use client'

import { useState, type FormEvent } from 'react'
import { BarChart3, CheckSquare, Crosshair, ScrollText, Flame, GraduationCap, ListChecks, Percent, Plus, Repeat, ShieldAlert, Sparkles, X, type LucideIcon } from 'lucide-react'
import { Field, FormActions, Segmented } from '../components/ui'
import {
  GOAL_TYPE_HINT,
  GOAL_TYPE_LABEL,
  suggestedDueDate,
  LEVEL_PRESETS,
  PERIOD_LABEL,
  PRIORITY_LABEL,
  SMART_INFO,
  VIRTUE_PRESETS,
  smartCheck,
  FREQUENCY_LABEL,
  useStore,
  type Frequency,
  type FrequencyPeriod,
  type GoalObstacle,
  type KeyResult,
  type SmartKey,
  type Goal,
  type GoalMode,
  type GoalType,
  type MetricKind,
  type Priority,
} from '@/lib/store'
import type { Role } from '@/lib/planner'
import { cn, toISODate, uid } from '@/lib/utils'
import { krKind, parseDecimal, parseInteger } from './goal-modes'
import { MeasureEditor, type MeasurePatch } from './measure-editor'

const MODES: { value: GoalMode; label: string; icon: LucideIcon; example: string }[] = [
  { value: 'binary', label: 'Sí / No', icon: CheckSquare, example: 'Se logra o no: conseguir la visa, mudarme' },
  { value: 'metric', label: 'Número', icon: BarChart3, example: '45 clientes, ahorrar 3.000.000, bajar a 80 kg' },
  { value: 'okr', label: 'OKR', icon: Crosshair, example: 'Un objetivo con 2 a 5 resultados clave' },
  { value: 'rules', label: 'Reglas', icon: ScrollText, example: 'Virtudes: paciencia = no levantar la voz…' },
  { value: 'levels', label: 'Niveles', icon: GraduationCap, example: 'Inglés de A2 a B2, cinturón negro' },
  { value: 'frequency', label: 'Frecuencia', icon: Repeat, example: 'Gimnasio 3 veces por semana' },
  { value: 'streak', label: 'Racha', icon: Flame, example: '30 días seguidos sin azúcar' },
  { value: 'steps', label: 'Pasos', icon: ListChecks, example: 'Un plan con hitos a tachar' },
  { value: 'manual', label: 'Porcentaje', icon: Percent, example: 'Estimas tú el avance (0–100 %)' },
]

const TITLE_PLACEHOLDER: Record<GoalMode, string> = {
  binary: 'Ej: Aprender inglés',
  metric: 'Ej: Alcanzar 45 clientes',
  okr: 'Ej: Consolidar mi estudio contable',
  rules: 'Ej: Practicar la paciencia',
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

export interface NewHabit {
  name: string
  frequency: Frequency
}

interface KrDraft {
  id: string
  title: string
  start: string
  target: string
  unit: string
}

const emptyKr = (): KrDraft => ({ id: uid(), title: '', start: '', target: '', unit: '' })

export function GoalForm({
  onSubmit,
  onCancel,
  roles,
  initialRoleId,
  initial,
}: {
  /** newHabits: hábitos a crear y vincular a la meta */
  onSubmit: (g: Omit<Goal, 'id'>, newHabits: NewHabit[]) => void
  onCancel: () => void
  roles: Role[]
  initialRoleId?: string
  /** Si se pasa, el formulario edita esta meta */
  initial?: Goal
}) {
  const editing = !!initial
  // Edición de la medición actual o cambio a otra forma de medir
  const [measurePatch, setMeasurePatch] = useState<MeasurePatch>({})
  const [changeMode, setChangeMode] = useState(false)
  const showCreate = !editing || changeMode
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
  // Reglas (virtud). Al cambiar desde pasos, los pasos se proponen como reglas.
  const [virtue, setVirtue] = useState('')
  const [rulesText, setRulesText] = useState((initial?.steps ?? []).map((x) => x.text).join('\n'))
  const [rulesDays, setRulesDays] = useState('30')
  // OKR
  const [krs, setKrs] = useState<KrDraft[]>([emptyKr(), emptyKr()])
  // SMART (A) · WOOP · Hábitos
  const [achievable, setAchievable] = useState(initial?.achievable ?? false)
  const [obstacles, setObstacles] = useState<GoalObstacle[]>(initial?.obstacles ?? [])
  const [habitIds, setHabitIds] = useState<string[]>(initial?.habitIds ?? [])
  const [newHabits, setNewHabits] = useState<NewHabit[]>([])
  const [habitName, setHabitName] = useState('')
  const [habitFreq, setHabitFreq] = useState<Frequency>('daily')
  const habits = useStore((s) => s.habits)
  const [error, setError] = useState('')

  const smart = smartCheck({ title, description, dueDate, why, roleId: roleId || undefined, achievable, mode: editing && !changeMode ? initial!.mode : mode, metric: editing && !changeMode ? initial!.metric : undefined, steps: editing && !changeMode ? initial!.steps : undefined, progress: initial?.progress ?? 0 })
  const smartCount = Object.values(smart).filter(Boolean).length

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
      achievable,
      obstacles: obstacles.filter((o) => o.obstacle.trim() || o.plan.trim()).map((o) => ({ ...o, obstacle: o.obstacle.trim(), plan: o.plan.trim() })),
      habitIds,
    }
    const pendingHabit = habitName.trim() ? [{ name: habitName.trim(), frequency: habitFreq }] : []
    const allNew = [...newHabits, ...pendingHabit]
    if (editing && !changeMode) {
      const patch: MeasurePatch = { ...measurePatch }
      if (patch.steps) {
        patch.steps = patch.steps.map((x) => ({ ...x, text: x.text.trim() })).filter((x) => x.text)
        if (!patch.steps.length) return setError('La meta necesita al menos un paso.')
      }
      if (patch.keyResults) {
        patch.keyResults = patch.keyResults.map((k) => ({ ...k, title: k.title.trim() })).filter((k) => k.title)
        if (!patch.keyResults.length) return setError('El OKR necesita al menos un resultado clave.')
        if (patch.keyResults.some((k) => k.target === k.start)) return setError('Cada resultado clave necesita una meta distinta del valor inicial.')
      }
      if (patch.metric && patch.metric.target === patch.metric.start) return setError('La meta tiene que ser distinta del valor inicial.')
      if (patch.rules) {
        const rules = patch.rules.rules.map((x) => ({ ...x, text: x.text.trim() })).filter((x) => x.text)
        if (!rules.length) return setError('La virtud necesita al menos una regla.')
        patch.rules = { ...patch.rules, rules }
      }
      onSubmit({ ...initial!, ...base, ...patch }, allNew)
      return
    }
    /** Al cambiar de forma de medir se descartan los datos de la forma anterior */
    const emit = (g: Omit<Goal, 'id'>) =>
      onSubmit(
        editing
          ? {
              ...initial!,
              metric: undefined,
              steps: undefined,
              frequency: undefined,
              levels: undefined,
              streak: undefined,
              keyResults: undefined,
              rules: undefined,
              done: undefined,
              doneDate: undefined,
              ...g,
              createdAt: g.mode === 'frequency' ? toISODate() : initial!.createdAt ?? g.createdAt,
            }
          : g,
        allNew,
      )
    const common = { ...base, progress: 0, createdAt: toISODate() }

    switch (mode) {
      case 'binary':
        return emit({ ...common, mode, done: false })
      case 'metric': {
        const t = parse(target)
        const s = parse(start)
        if (!t && t !== 0) return setError('Escribe la meta numérica.')
        if (t === s) return setError('La meta tiene que ser distinta del valor actual.')
        // Bajar un valor sólo tiene sentido anotando el valor actual
        const trk = t < s ? 'latest' : tracking
        return emit({ ...common, mode, metric: { kind, tracking: trk, target: t, start: s, unit: unit.trim(), entries: [] } })
      }
      case 'okr': {
        const list: KeyResult[] = krs
          .filter((k) => k.title.trim() && k.target.trim())
          .map((k) => {
            const target = parseDecimal(k.target)
            const start = parseDecimal(k.start)
            const kind = krKind(k.unit, [target, start])
            return { id: k.id, title: k.title.trim(), start, target, current: start, unit: k.unit.trim(), kind }
          })
        if (list.length < 2) return setError('Un OKR necesita al menos 2 resultados clave con meta.')
        if (list.some((k) => k.target === k.start)) return setError('Cada resultado clave necesita una meta distinta del valor inicial.')
        return emit({ ...common, mode, keyResults: list })
      }
      case 'rules': {
        const rules = rulesText.split('\n').map((t) => t.trim()).filter(Boolean).map((text) => ({ id: uid(), text }))
        if (!rules.length) return setError('Escribe al menos una regla.')
        const days = parseInteger(rulesDays)
        if (days < 1) return setError('Indica cuántos días vas a practicar.')
        return emit({ ...common, mode, rules: { rules, targetDays: days, log: {} } })
      }
      case 'steps': {
        const steps = stepsText.split('\n').map((t) => t.trim()).filter(Boolean).map((text) => ({ id: uid(), text, done: false }))
        if (!steps.length) return setError('Escribe al menos un paso.')
        return emit({ ...common, mode, steps })
      }
      case 'frequency': {
        const n = parseInteger(times)
        if (n < 1) return setError('Indica cuántas veces.')
        return emit({ ...common, mode, frequency: { times: n, period, checkins: [] } })
      }
      case 'levels': {
        if (levelList.length < 2) return setError('La escala necesita al menos 2 niveles.')
        const st = Math.min(levelStart, levelList.length - 1)
        const tg = Math.min(levelTarget, levelList.length - 1)
        if (tg <= st) return setError('El nivel meta tiene que estar por encima del nivel actual.')
        return emit({ ...common, mode, levels: { levels: levelList, start: st, target: tg, current: st, history: [] } })
      }
      case 'streak': {
        const n = parseInteger(streakDays)
        if (n < 1) return setError('Indica cuántos días.')
        return emit({ ...common, mode, streak: { targetDays: n, startDate: streakFrom, resets: [] } })
      }
      default:
        return emit({ ...common, mode: 'manual' })
    }
  }

  const down = mode === 'metric' && target && start && parse(target) < parse(start)

  return (
    <form onSubmit={submit} className="space-y-4">
      {showCreate && (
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

      {editing && (
        <section className="space-y-3 rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{changeMode ? 'Nueva forma de medir' : 'Medición'}</h3>
            <button
              type="button"
              onClick={() => {
                if (!changeMode && !confirm('Al cambiar la forma de medir se pierde el avance registrado con la forma actual (pasos, registros, rachas…). ¿Continuar?')) return
                setChangeMode((v) => !v)
                setError('')
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              {changeMode ? 'Volver a la forma actual' : 'Cambiar forma de medir'}
            </button>
          </div>
          {!changeMode && <MeasureEditor goal={initial!} patch={measurePatch} onChange={setMeasurePatch} />}
        </section>
      )}

      {/* --------------------- Campos según la forma de medir --------------------- */}
      {showCreate && mode === 'binary' && (
        <p className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
          Se marca como <strong>lograda</strong> o <strong>no lograda</strong>. Tip: en la descripción escribe cómo sabrás que la cumpliste (ej. «aprobar el examen
          B2» o «mantener una reunión en inglés sin ayuda»).
        </p>
      )}

      {showCreate && mode === 'metric' && (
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

      {showCreate && mode === 'levels' && (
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

      {showCreate && mode === 'frequency' && (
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

      {showCreate && mode === 'streak' && (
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

      {showCreate && mode === 'rules' && (
        <div className="space-y-4">
          <p className="rounded-lg bg-surface-2 p-3 text-xs text-muted">
            Una virtud no se termina: se <strong>practica</strong>. Define 2 a 5 reglas concretas y cada día (o cada noche, en tu examen) marca si las cumpliste.
          </p>
          <Field label="Virtud (opcional: carga reglas sugeridas)">
            <select
              className="input"
              value={virtue}
              onChange={(e) => {
                const v = VIRTUE_PRESETS.find((x) => x.name === e.target.value)
                setVirtue(e.target.value)
                if (!v) return
                if (!title.trim() || VIRTUE_PRESETS.some((x) => title === `Practicar la ${x.name.toLowerCase()}` || title === `Practicar la virtud de la ${x.name.toLowerCase()}`))
                  setTitle(`Practicar la ${v.name.toLowerCase()}`)
                setRulesText(v.rules.join('\n'))
              }}
            >
              <option value="">Elegir una virtud…</option>
              {VIRTUE_PRESETS.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Reglas (una por línea)">
            <textarea className="input" rows={4} value={rulesText} onChange={(e) => setRulesText(e.target.value)} placeholder={'No levantar la voz\nEscuchar hasta el final antes de responder\nRezar un Ave María antes de reaccionar'} />
          </Field>
          <Field label="Días de práctica">
            <input className="input tabular sm:max-w-[10rem]" inputMode="numeric" value={rulesDays} onChange={(e) => setRulesDays(e.target.value)} placeholder="30" />
          </Field>
          <p className="text-xs text-subtle">El progreso suma cada día según cuántas reglas cumpliste: un día con 2 de 3 reglas cuenta como 0,67 días de práctica.</p>
        </div>
      )}

      {showCreate && mode === 'steps' && (
        <Field label="Pasos (uno por línea)">
          <textarea className="input" rows={4} value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={'Inscribirme al curso\nTerminar módulo 1\nRendir el examen'} />
        </Field>
      )}

      {showCreate && mode === 'okr' && (
        <fieldset className="space-y-2">
          <legend className="label">Resultados clave (2 a 5): ¿qué números demuestran que lo lograste?</legend>
          {krs.map((k, i) => (
            <div key={k.id} className="grid grid-cols-12 gap-2">
              <input
                className="input col-span-12 py-1.5 text-sm sm:col-span-5"
                placeholder={['Conseguir clientes nuevos', 'Facturación mensual adicional', 'Retención de clientes', 'Resultado clave', 'Resultado clave'][i]}
                value={k.title}
                onChange={(e) => setKrs((l) => l.map((x) => (x.id === k.id ? { ...x, title: e.target.value } : x)))}
                aria-label={`Resultado clave ${i + 1}`}
              />
              <input className="input col-span-3 py-1.5 text-sm tabular sm:col-span-2" inputMode="decimal" placeholder={['0', '0', '80'][i] ?? '0'} value={k.start} onChange={(e) => setKrs((l) => l.map((x) => (x.id === k.id ? { ...x, start: e.target.value } : x)))} aria-label={`Valor inicial del resultado ${i + 1}`} title="Desde" />
              <input className="input col-span-3 py-1.5 text-sm tabular sm:col-span-2" inputMode="decimal" placeholder={['15', '3.000.000', '95'][i] ?? 'Meta'} value={k.target} onChange={(e) => setKrs((l) => l.map((x) => (x.id === k.id ? { ...x, target: e.target.value } : x)))} aria-label={`Meta del resultado ${i + 1}`} title="Hasta" />
              <input className="input col-span-4 py-1.5 text-sm sm:col-span-2 sm:px-2" list="kr-units" placeholder={['clientes', 'Gs', '%'][i] ?? 'unidad'} value={k.unit} onChange={(e) => setKrs((l) => l.map((x) => (x.id === k.id ? { ...x, unit: e.target.value } : x)))} aria-label={`Unidad del resultado ${i + 1}`} />
              <button type="button" disabled={krs.length <= 2} onClick={() => setKrs((l) => l.filter((x) => x.id !== k.id))} className="btn-icon col-span-2 h-auto sm:col-span-1" aria-label={`Quitar resultado ${i + 1}`}>
                <X size={14} />
              </button>
            </div>
          ))}
          <datalist id="kr-units">
            {['clientes', 'Gs', '$', '%', 'ventas', 'horas', 'kg'].map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-subtle">Columnas: resultado · desde · hasta · unidad</p>
            {krs.length < 5 && (
              <button type="button" onClick={() => setKrs((l) => [...l, emptyKr()])} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                <Plus size={12} /> Otro resultado clave
              </button>
            )}
          </div>
        </fieldset>
      )}

      {/* ------------------------------ SMART ------------------------------ */}
      <section className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <Sparkles size={15} className="text-gold" /> Hazla SMART
          </h3>
          <SmartMeter check={smart} />
        </div>
        <Field label="S · ¿Cómo sabrás exactamente que la lograste?">
          <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: aprobar el examen B2 y mantener una reunión en inglés sin ayuda" />
        </Field>
        <Field label="R · ¿Qué beneficio obtendrás? ¿Cómo te acerca a tu visión?">
          <input className="input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Tu motivación, para leerla en los días difíciles" />
        </Field>
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--primary))]" checked={achievable} onChange={(e) => setAchievable(e.target.checked)} />
          <span>
            <span className="font-medium">A · Es alcanzable.</span> <span className="text-subtle">La revisé: es exigente pero realista con mi tiempo, dinero y energía.</span>
          </span>
        </label>
        {smartCount < 5 && (
          <ul className="space-y-0.5 text-[11px] text-subtle">
            {(Object.keys(smart) as SmartKey[])
              .filter((k) => !smart[k])
              .map((k) => (
                <li key={k}>
                  <span className="font-semibold text-foreground">{k} · {SMART_INFO[k].name}:</span> {SMART_INFO[k].tip}
                </li>
              ))}
          </ul>
        )}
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
      </section>

      {/* ------------------------------ WOOP ------------------------------- */}
      <section className="space-y-3 rounded-xl border p-4">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <ShieldAlert size={15} className="text-gold" /> Anticipa los obstáculos (WOOP)
          </h3>
          <p className="mt-0.5 text-xs text-subtle">¿Qué podría impedirlo? ¿Qué harás cuando aparezca? Decidir de antemano «si pasa esto, entonces hago aquello» aumenta mucho las chances de cumplir.</p>
        </div>
        {obstacles.map((o, i) => (
          <div key={o.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className="input py-1.5 text-sm" placeholder={i === 0 ? 'Si… llego cansado a la noche' : 'Si…'} value={o.obstacle} onChange={(e) => setObstacles((l) => l.map((x) => (x.id === o.id ? { ...x, obstacle: e.target.value } : x)))} aria-label={`Obstáculo ${i + 1}`} />
            <input className="input py-1.5 text-sm" placeholder={i === 0 ? 'Entonces… estudio 20 min a la mañana' : 'Entonces…'} value={o.plan} onChange={(e) => setObstacles((l) => l.map((x) => (x.id === o.id ? { ...x, plan: e.target.value } : x)))} aria-label={`Plan para el obstáculo ${i + 1}`} />
            <button type="button" onClick={() => setObstacles((l) => l.filter((x) => x.id !== o.id))} className="btn-icon" aria-label={`Quitar obstáculo ${i + 1}`}>
              <X size={14} />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setObstacles((l) => [...l, { id: uid(), obstacle: '', plan: '' }])} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          <Plus size={12} /> Añadir obstáculo y plan
        </button>
      </section>

      {/* ----------------------------- Hábitos ----------------------------- */}
      <section className="space-y-3 rounded-xl border p-4">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <Repeat size={15} className="text-gold" /> Crea el sistema: hábitos que la producen
          </h3>
          <p className="mt-0.5 text-xs text-subtle">No dependas de la motivación. Ej: «leer 10 páginas diarias» en lugar de «leer más libros».</p>
        </div>
        {habits.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {habits.map((h) => {
              const on = habitIds.includes(h.id)
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setHabitIds((l) => (on ? l.filter((x) => x !== h.id) : [...l, h.id]))}
                  className={cn('rounded-full border px-2.5 py-1 text-xs', on ? 'border-primary bg-primary/10 font-medium text-primary' : 'hover:bg-surface-2')}
                >
                  {on ? '✓ ' : ''}
                  {h.name}
                </button>
              )
            })}
          </div>
        )}
        {newHabits.length > 0 && (
          <ul className="space-y-1">
            {newHabits.map((h, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <span className="rounded bg-success/10 px-1.5 text-[10px] font-semibold text-success">NUEVO</span>
                <span className="flex-1">{h.name}</span>
                <span className="text-xs text-subtle">{FREQUENCY_LABEL[h.frequency]}</span>
                <button type="button" onClick={() => setNewHabits((l) => l.filter((_, j) => j !== i))} className="btn-icon h-6 w-6" aria-label={`Quitar ${h.name}`}>
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex gap-2">
          <input
            className="input py-1.5 text-sm"
            placeholder="Nuevo hábito: ej. Leer 10 páginas"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (!habitName.trim()) return
                setNewHabits((l) => [...l, { name: habitName.trim(), frequency: habitFreq }])
                setHabitName('')
              }
            }}
            aria-label="Nuevo hábito"
          />
          <select className="input w-auto py-1.5 text-sm" value={habitFreq} onChange={(e) => setHabitFreq(e.target.value as Frequency)} aria-label="Frecuencia del hábito">
            {(['daily', 'weekly', 'monthly'] as const).map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_LABEL[f]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!habitName.trim()) return
              setNewHabits((l) => [...l, { name: habitName.trim(), frequency: habitFreq }])
              setHabitName('')
            }}
            className="btn-secondary shrink-0 py-1.5 text-sm"
          >
            Añadir
          </button>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <FormActions onCancel={onCancel} submitLabel={editing ? 'Guardar cambios' : 'Crear meta'} />
    </form>
  )
}

/** Las 5 letras SMART, encendidas según se cumplan. */
export function SmartMeter({ check, size = 'md' }: { check: Record<SmartKey, boolean>; size?: 'sm' | 'md' }) {
  const n = Object.values(check).filter(Boolean).length
  return (
    <span className="inline-flex items-center gap-1" aria-label={`SMART ${n} de 5`}>
      {(Object.keys(check) as SmartKey[]).map((k) => (
        <span
          key={k}
          title={`${SMART_INFO[k].name}: ${check[k] ? 'sí' : SMART_INFO[k].tip}`}
          className={cn(
            'flex items-center justify-center rounded font-semibold',
            size === 'sm' ? 'h-4 w-4 text-[9px]' : 'h-6 w-6 text-xs',
            check[k] ? 'bg-success text-white' : 'border border-dashed text-subtle',
          )}
        >
          {k}
        </span>
      ))}
    </span>
  )
}
