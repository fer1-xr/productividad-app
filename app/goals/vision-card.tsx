'use client'

/**
 * Visión personal (Stephen Covey) y el recorrido del método:
 * Visión → SMART → OKR → WOOP → Hábitos.
 */
import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Compass, Crosshair, Pencil, Repeat, ShieldAlert, Sparkles } from 'lucide-react'
import { EMPTY_VISION, goalMode, goalStatus, smartScore, useStore, type Goal, type PersonalVision } from '@/lib/store'
import { cn } from '@/lib/utils'

const FIELDS: { key: keyof PersonalVision; label: string; placeholder: string }[] = [
  { key: 'person', label: '¿Qué clase de persona quiero ser?', placeholder: 'Ej: un hombre de fe, presente para mi familia, íntegro en mi trabajo…' },
  { key: 'in5', label: 'Mi vida dentro de 5 años', placeholder: '¿Cómo es tu trabajo, tu familia, tu salud, tu fe, tus finanzas?' },
  { key: 'in10', label: 'Mi vida dentro de 10 años', placeholder: '¿Qué lograste? ¿Dónde vives? ¿Quiénes te rodean?' },
  { key: 'in20', label: 'Mi vida dentro de 20 años', placeholder: '¿Qué quieres haber construido?' },
  { key: 'legacy', label: '¿Qué legado quiero dejar?', placeholder: '¿Cómo quieres que te recuerden?' },
]

export function VisionCard() {
  const stored = useStore((s) => s.vision)
  const mission = useStore((s) => s.mission)
  const setVision = useStore((s) => s.setVision)
  const vision = { ...EMPTY_VISION, ...stored }
  const empty = !Object.values(vision).some((v) => v.trim())
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<PersonalVision>(vision)
  const [tab, setTab] = useState<'in5' | 'in10' | 'in20'>('in5')

  const startEdit = () => {
    setDraft(vision)
    setEditing(true)
    setOpen(true)
  }

  return (
    <section className="card mb-6 overflow-hidden" aria-label="Mi visión personal">
      <div className="flex items-start gap-3 p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-surface-2 text-gold">
          <Compass size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-subtle">1 · Mi visión personal</p>
          {empty ? (
            <p className="mt-1 text-sm text-muted">Empieza con un fin en mente: define qué clase de persona quieres ser y cómo quieres que sea tu vida en 5, 10 y 20 años. Tus metas deberían acercarte a esa visión.</p>
          ) : (
            <p className="mt-1 text-sm italic">«{vision.person || vision.in5 || vision.legacy}»</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          {empty ? (
            <button onClick={startEdit} className="btn-primary py-1.5 text-sm">
              Definir mi visión
            </button>
          ) : (
            <>
              <button onClick={startEdit} className="btn-icon" aria-label="Editar visión">
                <Pencil size={15} />
              </button>
              <button onClick={() => setOpen((v) => !v)} className="btn-icon" aria-expanded={open} aria-label={open ? 'Ocultar visión' : 'Ver visión completa'}>
                <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180')} />
              </button>
            </>
          )}
        </div>
      </div>

      {open && editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setVision(draft)
            setEditing(false)
          }}
          className="space-y-3 border-t bg-surface-2/40 p-5"
        >
          {FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="label">{f.label}</span>
              <textarea className="input" rows={2} value={draft[f.key]} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} placeholder={f.placeholder} />
            </label>
          ))}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => (setEditing(false), empty && setOpen(false))} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Guardar visión
            </button>
          </div>
        </form>
      )}

      {open && !editing && !empty && (
        <div className="space-y-4 border-t bg-surface-2/40 p-5 text-sm">
          {vision.person && (
            <div>
              <p className="label">Quiero ser</p>
              <p>{vision.person}</p>
            </div>
          )}
          <div>
            <div className="mb-2 flex gap-1" role="tablist" aria-label="Horizonte de la visión">
              {(['in5', 'in10', 'in20'] as const).map((k) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('rounded-md px-2.5 py-1 text-xs', tab === k ? 'bg-primary text-white' : 'bg-surface hover:bg-surface-2')}>
                  {k === 'in5' ? '5 años' : k === 'in10' ? '10 años' : '20 años'}
                </button>
              ))}
            </div>
            <p className={cn(!vision[tab] && 'italic text-subtle')}>{vision[tab] || 'Sin definir todavía.'}</p>
          </div>
          {vision.legacy && (
            <div>
              <p className="label">Mi legado</p>
              <p>{vision.legacy}</p>
            </div>
          )}
          {mission && (
            <p className="text-xs text-subtle">
              Misión personal (del <Link href="/schedule" className="text-primary hover:underline">plan semanal</Link>): {mission}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

/** Recorrido del método con el estado de las metas del usuario. */
export function MethodSteps({ goals }: { goals: Goal[] }) {
  const habitsCount = useStore((s) => s.habits.length)
  const vision = useStore((s) => s.vision)
  const active = goals.filter((g) => goalStatus(g) !== 'completed')
  const base = active.length || 1
  const smart = active.filter((g) => smartScore(g) === 5).length
  const okr = active.filter((g) => goalMode(g) === 'okr').length
  const woop = active.filter((g) => (g.obstacles ?? []).length > 0).length
  const withHabits = active.filter((g) => (g.habitIds ?? []).length > 0).length
  const visionDone = !!vision && Object.values({ ...EMPTY_VISION, ...vision }).some((v) => v.trim())

  const steps = [
    { n: 1, icon: Compass, title: 'Visión', text: 'Qué persona quieres ser', ok: visionDone, stat: visionDone ? 'Definida' : 'Pendiente' },
    { n: 2, icon: Sparkles, title: 'SMART', text: 'Deseos → objetivos concretos', ok: smart === active.length && active.length > 0, stat: `${smart} de ${active.length} metas` },
    { n: 3, icon: Crosshair, title: 'OKR', text: 'Resultados clave medibles', ok: okr > 0, stat: `${okr} OKR` },
    { n: 4, icon: ShieldAlert, title: 'WOOP', text: 'Plan para los obstáculos', ok: woop === active.length && active.length > 0, stat: `${woop} de ${active.length} con plan` },
    {
      n: 5,
      icon: Repeat,
      title: 'Hábitos',
      text: 'El sistema diario',
      ok: withHabits === active.length && active.length > 0,
      stat: `${withHabits} de ${active.length} con hábitos${habitsCount ? '' : ' · crea hábitos'}`,
    },
  ]

  return (
    <ol className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Método para definir metas">
      {steps.map((s) => {
        const Icon = s.icon
        const pct = s.n === 1 ? (s.ok ? 100 : 0) : s.n === 3 ? (s.ok ? 100 : 0) : Math.round(((s.n === 2 ? smart : s.n === 4 ? woop : withHabits) / base) * 100)
        return (
          <li key={s.n} className={cn('rounded-xl border p-3', s.ok ? 'border-success/40 bg-success/5' : 'bg-surface')}>
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-[10px]', s.ok ? 'bg-success text-white' : 'bg-surface-2 text-muted')}>{s.n}</span>
              <Icon size={13} className="text-gold" /> {s.title}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-subtle">{s.text}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2">
              <div className={cn('h-full rounded-full', s.ok ? 'bg-success' : 'bg-primary')} style={{ width: `${pct}%` }} />
            </div>
            <p className="tabular mt-1 text-[11px] text-muted">{s.stat}</p>
          </li>
        )
      })}
    </ol>
  )
}
