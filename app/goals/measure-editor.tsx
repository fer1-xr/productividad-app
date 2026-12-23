'use client'

/**
 * Edición de la forma de medir de una meta existente: pasos, resultados clave,
 * metas numéricas, frecuencia, racha y niveles. Trabaja sobre un borrador y
 * devuelve el cambio con onChange; se guarda junto con el resto del formulario.
 */
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react'
import { Field } from '../components/ui'
import { goalMode, PERIOD_LABEL, type FrequencyPeriod, type Goal, type GoalRule, type GoalStep, type KeyResult } from '@/lib/store'
import { cn, formatAmount, toISODate, uid } from '@/lib/utils'
import { krKind, parseDecimal } from './goal-modes'

export type MeasurePatch = Partial<Pick<Goal, 'steps' | 'keyResults' | 'metric' | 'frequency' | 'streak' | 'levels' | 'rules'>>

const num = (n: number) => String(n).replace('.', ',')

export function MeasureEditor({ goal, patch, onChange }: { goal: Goal; patch: MeasurePatch; onChange: (p: MeasurePatch) => void }) {
  const g = { ...goal, ...patch }
  switch (goalMode(goal)) {
    case 'steps':
      return <StepsEditor steps={g.steps ?? []} onChange={(steps) => onChange({ ...patch, steps })} />
    case 'rules': {
      const r = g.rules!
      return (
        <div className="space-y-4">
          <RulesEditor rules={r.rules} onChange={(rules) => onChange({ ...patch, rules: { ...r, rules } })} />
          <Field label="Días de práctica">
            <input className="input tabular sm:max-w-[10rem]" inputMode="numeric" defaultValue={r.targetDays} onChange={(e) => onChange({ ...patch, rules: { ...r, targetDays: Math.max(1, parseInt(e.target.value, 10) || 1) } })} />
          </Field>
          <p className="text-xs text-subtle">El historial del examen diario se conserva. Si borras una regla, sus marcas dejan de contar.</p>
        </div>
      )
    }
    case 'okr':
      return <KeyResultsEditor krs={g.keyResults ?? []} onChange={(keyResults) => onChange({ ...patch, keyResults })} />
    case 'metric': {
      const m = g.metric!
      const set = (p: Partial<typeof m>) => onChange({ ...patch, metric: { ...m, ...p } })
      return (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Valor inicial">
            <input className="input tabular" inputMode="decimal" defaultValue={num(m.start)} onChange={(e) => set({ start: parseDecimal(e.target.value) })} />
          </Field>
          <Field label="Meta">
            <input className="input tabular" inputMode="decimal" defaultValue={num(m.target)} onChange={(e) => set({ target: parseDecimal(e.target.value) })} />
          </Field>
          <Field label="Unidad">
            <input className="input" defaultValue={m.unit} onChange={(e) => set({ unit: e.target.value.trim() })} placeholder="clientes, Gs, kg…" />
          </Field>
          <p className="text-xs text-subtle sm:col-span-3">Los avances ya registrados se mantienen. Ahora: {formatAmount(m.target, m.unit)} de meta.</p>
        </div>
      )
    }
    case 'frequency': {
      const f = g.frequency!
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Cuántas veces">
            <input className="input tabular" inputMode="numeric" defaultValue={f.times} onChange={(e) => onChange({ ...patch, frequency: { ...f, times: Math.max(1, parseInt(e.target.value, 10) || 1) } })} />
          </Field>
          <Field label="Cada">
            <select className="input" value={f.period} onChange={(e) => onChange({ ...patch, frequency: { ...f, period: e.target.value as FrequencyPeriod } })}>
              {(['day', 'week', 'month'] as const).map((p) => (
                <option key={p} value={p}>
                  {PERIOD_LABEL[p].one}
                </option>
              ))}
            </select>
          </Field>
        </div>
      )
    }
    case 'streak': {
      const s = g.streak!
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Días seguidos">
            <input className="input tabular" inputMode="numeric" defaultValue={s.targetDays} onChange={(e) => onChange({ ...patch, streak: { ...s, targetDays: Math.max(1, parseInt(e.target.value, 10) || 1) } })} />
          </Field>
          <Field label="Contar desde">
            <input className="input" type="date" max={toISODate()} value={s.startDate} onChange={(e) => e.target.value && onChange({ ...patch, streak: { ...s, startDate: e.target.value } })} />
          </Field>
        </div>
      )
    }
    case 'levels': {
      const l = g.levels!
      const clampI = (i: number, list: string[]) => Math.max(0, Math.min(list.length - 1, i))
      const setList = (text: string) => {
        const levels = text.split('\n').map((t) => t.trim()).filter(Boolean)
        if (levels.length < 2) return
        onChange({ ...patch, levels: { ...l, levels, start: clampI(l.start, levels), target: clampI(l.target, levels), current: clampI(l.current, levels) } })
      }
      const sel = (label: string, key: 'start' | 'current' | 'target') => (
        <Field label={label}>
          <select className="input" value={l[key]} onChange={(e) => onChange({ ...patch, levels: { ...l, [key]: Number(e.target.value) } })}>
            {l.levels.map((name, i) => (
              <option key={i} value={i}>
                {name}
              </option>
            ))}
          </select>
        </Field>
      )
      return (
        <div className="space-y-4">
          <Field label="Niveles, del más bajo al más alto (uno por línea)">
            <textarea className="input" rows={Math.min(8, l.levels.length + 1)} defaultValue={l.levels.join('\n')} onChange={(e) => setList(e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            {sel('Nivel inicial', 'start')}
            {sel('Nivel actual', 'current')}
            {sel('Nivel meta', 'target')}
          </div>
        </div>
      )
    }
    case 'binary':
      return <p className="text-sm text-muted">Las metas de sí o no no tienen nada más que configurar: márcala como lograda desde «Seguimiento».</p>
    default:
      return <p className="text-sm text-muted">El avance de esta meta se estima a mano con la barra de porcentaje. Si prefieres medirla de otra forma, usa «Cambiar forma de medir».</p>
  }
}

/* ------------------------------- Pasos ------------------------------- */

export function StepsEditor({ steps, onChange }: { steps: GoalStep[]; onChange: (s: GoalStep[]) => void }) {
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= steps.length) return
    const next = [...steps]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const done = steps.filter((s) => s.done).length
  return (
    <div className="space-y-2">
      <p className="text-xs text-subtle">
        {done} de {steps.length} pasos hechos. Edita el texto, cambia el orden o márcalos.
      </p>
      <ol className="space-y-2">
        {steps.map((st, i) => (
          <li key={st.id} className="flex items-start gap-2 rounded-lg border p-2">
            <span className="mt-2 hidden w-5 shrink-0 text-center text-xs tabular text-subtle sm:block">{i + 1}</span>
            <button
              type="button"
              onClick={() => onChange(steps.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)))}
              aria-pressed={st.done}
              aria-label={st.done ? `Desmarcar paso ${i + 1}` : `Marcar paso ${i + 1} como hecho`}
              className={cn('mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border', st.done ? 'border-success bg-success text-white' : 'bg-surface')}
            >
              {st.done && <Check size={12} strokeWidth={3} />}
            </button>
            <textarea
              rows={1}
              className={cn('input min-h-[2.25rem] min-w-0 flex-1 resize-y py-1.5 text-sm', st.done && 'text-subtle line-through')}
              value={st.text}
              onChange={(e) => onChange(steps.map((x) => (x.id === st.id ? { ...x, text: e.target.value } : x)))}
              aria-label={`Texto del paso ${i + 1}`}
            />
            <div className="flex shrink-0">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="btn-icon h-8 w-7 sm:w-8" aria-label={`Subir paso ${i + 1}`}>
                <ArrowUp size={14} />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === steps.length - 1} className="btn-icon h-8 w-7 sm:w-8" aria-label={`Bajar paso ${i + 1}`}>
                <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => onChange(steps.filter((x) => x.id !== st.id))} className="btn-icon h-8 w-7 hover:text-danger sm:w-8" aria-label={`Eliminar paso ${i + 1}`}>
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...steps, { id: uid(), text: '', done: false }])} className="btn-secondary w-full py-1.5 text-sm">
        <Plus size={14} /> Añadir paso
      </button>
    </div>
  )
}

/* ------------------------------- Reglas ------------------------------ */

function RulesEditor({ rules, onChange }: { rules: GoalRule[]; onChange: (r: GoalRule[]) => void }) {
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= rules.length) return
    const next = [...rules]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-2">
      <p className="text-xs text-subtle">Reglas concretas que revisas cada día. Edita el texto o cambia el orden.</p>
      <ol className="space-y-2">
        {rules.map((rule, i) => (
          <li key={rule.id} className="flex items-start gap-2 rounded-lg border p-2">
            <span className="mt-2 w-5 shrink-0 text-center text-xs tabular text-subtle">{i + 1}</span>
            <textarea
              rows={1}
              className="input min-h-[2.25rem] min-w-0 flex-1 resize-y py-1.5 text-sm"
              value={rule.text}
              onChange={(e) => onChange(rules.map((x) => (x.id === rule.id ? { ...x, text: e.target.value } : x)))}
              aria-label={`Texto de la regla ${i + 1}`}
            />
            <div className="flex shrink-0">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="btn-icon h-8 w-7 sm:w-8" aria-label={`Subir regla ${i + 1}`}>
                <ArrowUp size={14} />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rules.length - 1} className="btn-icon h-8 w-7 sm:w-8" aria-label={`Bajar regla ${i + 1}`}>
                <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => onChange(rules.filter((x) => x.id !== rule.id))} className="btn-icon h-8 w-7 hover:text-danger sm:w-8" aria-label={`Eliminar regla ${i + 1}`}>
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...rules, { id: uid(), text: '' }])} className="btn-secondary w-full py-1.5 text-sm">
        <Plus size={14} /> Añadir regla
      </button>
    </div>
  )
}

/* --------------------------- Resultados clave ------------------------- */

function KeyResultsEditor({ krs, onChange }: { krs: KeyResult[]; onChange: (k: KeyResult[]) => void }) {
  const set = (id: string, p: Partial<KeyResult>) =>
    onChange(
      krs.map((k) => {
        if (k.id !== id) return k
        const next = { ...k, ...p }
        return { ...next, kind: krKind(next.unit, [next.start, next.target, next.current]) }
      }),
    )
  return (
    <div className="space-y-3">
      {krs.map((k, i) => (
        <div key={k.id} className="rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 shrink-0 items-center rounded bg-primary/10 px-1.5 text-[11px] font-semibold text-primary">KR{i + 1}</span>
            <input className="input py-1.5 text-sm" value={k.title} onChange={(e) => set(k.id, { title: e.target.value })} aria-label={`Resultado clave ${i + 1}`} placeholder="Resultado clave" />
            <button type="button" disabled={krs.length <= 1} onClick={() => onChange(krs.filter((x) => x.id !== k.id))} className="btn-icon shrink-0 hover:text-danger" aria-label={`Eliminar resultado clave ${i + 1}`}>
              <Trash2 size={14} />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['start', 'Desde'],
                ['current', 'Actual'],
                ['target', 'Meta'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-xs text-subtle">
                {label}
                <input className="input mt-0.5 py-1.5 text-sm tabular" inputMode="decimal" defaultValue={num(k[key])} onChange={(e) => set(k.id, { [key]: parseDecimal(e.target.value) })} aria-label={`${label} de ${k.title || `resultado ${i + 1}`}`} />
              </label>
            ))}
            <label className="text-xs text-subtle">
              Unidad
              <input className="input mt-0.5 py-1.5 text-sm" defaultValue={k.unit} onChange={(e) => set(k.id, { unit: e.target.value.trim() })} aria-label={`Unidad de ${k.title || `resultado ${i + 1}`}`} />
            </label>
          </div>
        </div>
      ))}
      {krs.length < 5 && (
        <button type="button" onClick={() => onChange([...krs, { id: uid(), title: '', start: 0, target: 1, current: 0, unit: '', kind: 'count' }])} className="btn-secondary w-full py-1.5 text-sm">
          <Plus size={14} /> Añadir resultado clave
        </button>
      )}
    </div>
  )
}
