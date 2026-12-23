/**
 * Modelo de metas y cálculo de progreso.
 *
 * Formas de medir una meta (GoalMode):
 *  - binary    Sí / No: se logra o no se logra ("Conseguir la visa").
 *  - metric    Número: sumar avances (45 clientes, 3.000.000 Gs) o anotar el valor
 *              actual (peso, ahorro total); sirve para subir o para bajar (90 → 80 kg).
 *  - steps     Pasos / hitos: cada paso completado suma progreso.
 *  - frequency Frecuencia: hacer algo N veces por día / semana / mes hasta la fecha.
 *  - levels    Niveles: avanzar en una escala ordenada (Inglés A2 → B2).
 *  - streak    Racha: N días seguidos haciendo / evitando algo (30 días sin azúcar).
 *  - okr       Objetivo + 2 a 5 resultados clave medibles (método OKR).
 *  - rules     Práctica de una virtud: reglas de conducta que se revisan cada día
 *              (examen diario: cumplí / fallé), con N días de práctica como meta.
 *  - manual    Porcentaje estimado a mano.
 *
 * Además, cualquier meta puede llevar:
 *  - why / achievable  → la R y la A del método SMART
 *  - obstacles         → plan si-entonces del método WOOP
 *  - habitIds          → los hábitos (sistema, James Clear) que producen el resultado
 */
import { addDaysISO, parseISODate, toISODate } from './utils'

/** Plazo: periodos de calendario (semanal, mensual, anual) u horizonte (corto, mediano, largo plazo) */
export type GoalType = 'weekly' | 'monthly' | 'annual' | 'short' | 'medium' | 'long'
export type Priority = 'low' | 'medium' | 'high'
export type GoalMode = 'binary' | 'metric' | 'okr' | 'rules' | 'steps' | 'frequency' | 'levels' | 'streak' | 'manual'

export interface Goal {
  id: string
  title: string
  description: string
  type: GoalType
  progress: number
  priority: Priority
  dueDate: string
  /** Fecha de creación / inicio (YYYY-MM-DD). Ausente en metas antiguas. */
  createdAt?: string
  /** Rol de vida al que pertenece la meta (mismos roles del plan semanal) */
  roleId?: string
  /** ¿Por qué es importante? Motivación para no abandonarla */
  why?: string
  /** Forma de medir. Ausente en metas antiguas: se deduce con goalMode() */
  mode?: GoalMode
  /** Sí / No */
  done?: boolean
  doneDate?: string
  metric?: GoalMetric
  steps?: GoalStep[]
  frequency?: GoalFrequency
  levels?: GoalLevels
  streak?: GoalStreak
  /** Virtud: reglas de conducta y su examen diario */
  rules?: GoalRules
  /** OKR: resultados clave que demuestran que se alcanzó el objetivo */
  keyResults?: KeyResult[]
  /** SMART (A): la persona confirmó que es realista con su tiempo y recursos */
  achievable?: boolean
  /** WOOP: obstáculos previstos y qué hacer cuando aparezcan */
  obstacles?: GoalObstacle[]
  /** Hábitos vinculados: el sistema diario / semanal que produce el resultado */
  habitIds?: string[]
}

export interface KeyResult {
  id: string
  title: string
  start: number
  target: number
  current: number
  unit: string
  kind: MetricKind
}

export interface GoalRule {
  id: string
  text: string
}

export interface GoalRules {
  rules: GoalRule[]
  /** Días de práctica que se proponen (ej. 30) */
  targetDays: number
  /** Examen diario: fecha → id de regla → true (cumplí) / false (fallé). Sin dato = sin revisar */
  log: Record<string, Record<string, boolean>>
}

export interface GoalObstacle {
  id: string
  obstacle: string
  plan: string
}

/** Visión personal (Stephen Covey: «Empieza con un fin en mente») */
export interface PersonalVision {
  /** Qué clase de persona quiero ser */
  person: string
  /** Cómo quiero que sea mi vida en 5, 10 y 20 años */
  in5: string
  in10: string
  in20: string
  /** Qué legado quiero dejar */
  legacy: string
}

export const EMPTY_VISION: PersonalVision = { person: '', in5: '', in10: '', in20: '', legacy: '' }

export interface GoalEntry {
  id: string
  date: string
  /** En modo "sum" es el aporte; en modo "latest" es el valor medido ese día */
  amount: number
  note: string
}

/** count = número entero (45 clientes), money = dinero (Gs, $), measure = otra medida con decimales (kg, km) */
export type MetricKind = 'count' | 'money' | 'measure'

export interface GoalMetric {
  /** Ausente en metas antiguas: se deduce de la unidad con metricKind() */
  kind?: MetricKind
  /** sum = se suman los avances; latest = cada registro es el valor actual (peso, saldo) */
  tracking?: 'sum' | 'latest'
  target: number
  start: number
  /** Para "count" es una etiqueta opcional: "clientes", "libros"… */
  unit: string
  entries: GoalEntry[]
}

export interface GoalStep {
  id: string
  text: string
  done: boolean
}

export type FrequencyPeriod = 'day' | 'week' | 'month'

export interface GoalFrequency {
  /** Veces por periodo */
  times: number
  period: FrequencyPeriod
  /** Una fecha por cada vez que se cumplió (puede repetirse en el mismo día) */
  checkins: string[]
}

export interface GoalLevels {
  levels: string[]
  start: number
  target: number
  current: number
  history: { date: string; index: number }[]
}

export interface GoalStreak {
  targetDays: number
  /** Desde cuándo se cuenta */
  startDate: string
  /** Días en que se rompió la racha */
  resets: string[]
}

export const MONEY_UNITS = ['Gs', '$', 'US$', 'USD', '€']

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

export function daysBetween(fromISO: string, toISO: string) {
  return Math.round((parseISODate(toISO).getTime() - parseISODate(fromISO).getTime()) / 86_400_000)
}

export function goalMode(g: Goal): GoalMode {
  if (g.mode && g.mode !== 'manual') return g.mode
  if (g.metric) return 'metric'
  if (g.steps && g.steps.length) return 'steps'
  return 'manual'
}

export function metricKind(m: GoalMetric): MetricKind {
  if (m.kind) return m.kind
  return MONEY_UNITS.includes(m.unit.trim()) ? 'money' : 'measure'
}

/** Valor actual de una meta numérica */
export function metricCurrent(m: GoalMetric) {
  if (m.tracking === 'latest') {
    if (!m.entries.length) return m.start
    const last = [...m.entries].sort((a, b) => a.date.localeCompare(b.date) || 0).slice(-1)[0]
    return last.amount
  }
  return m.start + m.entries.reduce((a, e) => a + e.amount, 0)
}

/** true si la meta consiste en bajar un valor (peso, deuda, gastos) */
export function metricDecreasing(m: GoalMetric) {
  return m.target < m.start
}

export function metricRemaining(m: GoalMetric) {
  const cur = metricCurrent(m)
  return metricDecreasing(m) ? Math.max(0, cur - m.target) : Math.max(0, m.target - cur)
}

function metricProgress(m: GoalMetric) {
  const cur = metricCurrent(m)
  // Metas antiguas de suma que suben: el valor inicial cuenta como avance (comportamiento previo)
  if (m.tracking !== 'latest' && !metricDecreasing(m)) return m.target > 0 ? clamp((cur / m.target) * 100) : 0
  const span = m.target - m.start
  if (span === 0) return cur === m.target ? 100 : 0
  return clamp(((cur - m.start) / span) * 100)
}

/* --------------------------- Frecuencia --------------------------- */

export const PERIOD_LABEL: Record<FrequencyPeriod, { one: string; per: string; this: string }> = {
  day: { one: 'día', per: 'por día', this: 'hoy' },
  week: { one: 'semana', per: 'por semana', this: 'esta semana' },
  month: { one: 'mes', per: 'por mes', this: 'este mes' },
}

/** Inicio del periodo que contiene la fecha */
export function periodStart(iso: string, period: FrequencyPeriod) {
  if (period === 'day') return iso
  const d = parseISODate(iso)
  if (period === 'week') return addDaysISO(iso, -((d.getDay() + 6) % 7))
  return toISODate(new Date(d.getFullYear(), d.getMonth(), 1))
}

function nextPeriod(iso: string, period: FrequencyPeriod) {
  if (period === 'day') return addDaysISO(iso, 1)
  if (period === 'week') return addDaysISO(iso, 7)
  const d = parseISODate(iso)
  return toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 1))
}

/** Lista de inicios de periodo entre dos fechas (inclusive) */
export function periodsBetween(fromISO: string, toISO: string, period: FrequencyPeriod) {
  const out: string[] = []
  let p = periodStart(fromISO, period)
  const end = periodStart(toISO, period)
  while (p <= end && out.length < 2000) {
    out.push(p)
    p = nextPeriod(p, period)
  }
  return out
}

export function frequencyStats(g: Goal, today = toISODate()) {
  const f = g.frequency!
  const start = g.createdAt ?? today
  const end = g.dueDate >= start ? g.dueDate : start
  const periods = periodsBetween(start, end, f.period)
  const counts = new Map<string, number>()
  for (const c of f.checkins) {
    const p = periodStart(c, f.period)
    counts.set(p, (counts.get(p) ?? 0) + 1)
  }
  const expected = Math.max(1, periods.length * f.times)
  // Cada periodo aporta como máximo lo pedido: hacer de más una semana no compensa otra
  const achieved = periods.reduce((a, p) => a + Math.min(f.times, counts.get(p) ?? 0), 0)
  const current = periodStart(today, f.period)
  const thisPeriod = counts.get(current) ?? 0
  const todayCount = f.checkins.filter((c) => c === today).length
  // Periodos cumplidos seguidos (el actual cuenta si ya se cumplió)
  let streak = 0
  const past = periods.filter((p) => p <= current).reverse()
  for (const [i, p] of past.entries()) {
    const ok = (counts.get(p) ?? 0) >= f.times
    if (ok) streak++
    else if (i === 0) continue
    else break
  }
  const metPeriods = periods.filter((p) => p <= current && (counts.get(p) ?? 0) >= f.times).length
  const elapsed = past.length
  return { periods, counts, expected, achieved, thisPeriod, todayCount, streak, metPeriods, elapsed, total: f.checkins.length }
}

/* ----------------------------- Racha ------------------------------ */

export function streakStats(s: GoalStreak, today = toISODate()) {
  const resets = [...s.resets].filter((r) => r >= s.startDate).sort()
  const anchors = [s.startDate, ...resets]
  const last = anchors.slice(-1)[0]
  const current = Math.max(0, daysBetween(last, today))
  let best = current
  for (let i = 0; i < anchors.length - 1; i++) best = Math.max(best, daysBetween(anchors[i], anchors[i + 1]))
  return { current, best, resets: resets.length, achieved: best >= s.targetDays }
}

/* ------------------------------ OKR ------------------------------- */

export function keyResultProgress(kr: KeyResult) {
  const span = kr.target - kr.start
  if (span === 0) return kr.current === kr.target ? 100 : 0
  return clamp(((kr.current - kr.start) / span) * 100)
}

/* ------------------------- Reglas (virtudes) ------------------------ */

export function rulesStats(r: GoalRules, today = toISODate()) {
  const ids = new Set(r.rules.map((x) => x.id))
  const n = r.rules.length
  const days = Object.keys(r.log).sort()
  let kept = 0
  let broken = 0
  let practice = 0 // suma de cumplimiento diario (1 = día perfecto)
  const daily = new Map<string, { kept: number; broken: number }>()
  for (const d of days) {
    let k = 0
    let b = 0
    for (const [id, v] of Object.entries(r.log[d])) {
      if (!ids.has(id)) continue
      if (v) k++
      else b++
    }
    if (k + b === 0) continue
    daily.set(d, { kept: k, broken: b })
    kept += k
    broken += b
    practice += n ? k / n : 0
  }
  const perfect = (d: string) => {
    const x = daily.get(d)
    return !!x && x.kept === n && n > 0
  }
  // Racha de días perfectos que termina hoy (o ayer si hoy aún no se revisó)
  let streak = 0
  let cursor = daily.has(today) ? today : addDaysISO(today, -1)
  while (perfect(cursor)) {
    streak++
    cursor = addDaysISO(cursor, -1)
  }
  const perRule = r.rules.map((rule) => {
    let k = 0
    let t = 0
    for (const d of days) {
      const v = r.log[d][rule.id]
      if (v === undefined) continue
      t++
      if (v) k++
    }
    return { rule, kept: k, total: t, pct: t ? Math.round((k / t) * 100) : null }
  })
  return {
    reviewedDays: daily.size,
    perfectDays: [...daily.keys()].filter(perfect).length,
    compliance: kept + broken ? Math.round((kept / (kept + broken)) * 100) : null,
    practice,
    streak,
    daily,
    perRule,
  }
}

/** Virtudes con reglas sugeridas para empezar */
export const VIRTUE_PRESETS: { name: string; rules: string[] }[] = [
  { name: 'Paciencia', rules: ['No levantar la voz', 'Escuchar hasta el final antes de responder', 'Ante una molestia, rezar un Ave María antes de reaccionar'] },
  { name: 'Humildad', rules: ['No hablar de mis logros si no me preguntan', 'Reconocer mis errores enseguida', 'Agradecer cada corrección sin justificarme'] },
  { name: 'Caridad', rules: ['Hacer un favor concreto al día sin que me lo pidan', 'No criticar a nadie que no esté presente', 'Rezar por quien me cuesta tratar'] },
  { name: 'Templanza', rules: ['Nada de comer entre horas', 'Sin pantallas después de las 22:00', 'Servirme una sola porción'] },
  { name: 'Diligencia', rules: ['Levantarme a la primera alarma', 'Empezar por la tarea más difícil', 'No posponer lo que toma menos de 2 minutos'] },
  { name: 'Fortaleza', rules: ['Cumplir lo que decidí aunque no tenga ganas', 'Ofrecer una pequeña mortificación al día', 'Decir la verdad aunque cueste'] },
  { name: 'Prudencia', rules: ['Pedir consejo antes de una decisión importante', 'No decidir en caliente: esperar un día', 'Hacer examen de conciencia cada noche'] },
  { name: 'Justicia', rules: ['Llegar puntual a mis compromisos', 'Pagar lo que debo en fecha', 'Cumplir con mi trabajo aunque nadie me controle'] },
  { name: 'Castidad', rules: ['Guardar la vista', 'Evitar contenidos que me alejan de Dios', 'Si caigo, confesarme cuanto antes'] },
  { name: 'Generosidad', rules: ['Dar algo de mi tiempo cada día a quien lo necesite', 'Compartir sin esperar nada a cambio', 'Separar mi diezmo o limosna al cobrar'] },
  { name: 'Alegría', rules: ['No quejarme', 'Sonreír al saludar', 'Agradecer a Dios tres cosas cada noche'] },
  { name: 'Obediencia', rules: ['Hacer lo que me piden a la primera', 'No discutir las indicaciones razonables', 'Cumplir el plan de vida que me propuse'] },
]

/** ¿El título parece una virtud? (para sugerir convertir pasos en reglas) */
export function looksLikeVirtue(title: string) {
  const t = title.toLowerCase()
  return /virtud|practicar|vivir la|crecer en/.test(t) || VIRTUE_PRESETS.some((v) => t.includes(v.name.toLowerCase()))
}

/* ----------------------------- SMART ------------------------------ */

export type SmartKey = 'S' | 'M' | 'A' | 'R' | 'T'

export const SMART_INFO: Record<SmartKey, { name: string; question: string; tip: string }> = {
  S: { name: 'Específica', question: '¿Queda claro qué vas a lograr?', tip: 'Usa un título concreto o describe cómo sabrás que la cumpliste.' },
  M: { name: 'Medible', question: '¿Puedes medir el avance?', tip: 'Elige una forma de medir distinta de «Porcentaje»: número, niveles, OKR, frecuencia…' },
  A: { name: 'Alcanzable', question: '¿Es realista con tu tiempo y recursos?', tip: 'Revísala y marca la casilla «Es alcanzable».' },
  R: { name: 'Relevante', question: '¿Te acerca a tu visión?', tip: 'Escribe por qué es importante para ti o asígnale un rol de vida.' },
  T: { name: 'Temporal', question: '¿Tiene fecha límite?', tip: 'Ponle una fecha límite que todavía no haya pasado.' },
}

export function smartCheck(g: Pick<Goal, 'title' | 'description' | 'dueDate' | 'why' | 'roleId' | 'achievable' | 'mode' | 'metric' | 'steps' | 'progress'>): Record<SmartKey, boolean> {
  const words = g.title.trim().split(/\s+/).filter(Boolean).length
  const hasNumber = /\d/.test(g.title)
  return {
    S: g.description.trim().length >= 12 || (words >= 3 && hasNumber) || words >= 5,
    M: goalMode(g as Goal) !== 'manual',
    A: !!g.achievable,
    R: !!g.why?.trim() || !!g.roleId,
    T: !!g.dueDate && (g.progress >= 100 || g.dueDate >= toISODate()),
  }
}

export function smartScore(g: Goal) {
  return Object.values(smartCheck(g)).filter(Boolean).length
}

/* ---------------------------- Progreso ---------------------------- */

export function computeProgress(g: Goal, today = toISODate()): number {
  switch (goalMode(g)) {
    case 'binary':
      return g.done ? 100 : 0
    case 'metric':
      return metricProgress(g.metric!)
    case 'steps': {
      const steps = g.steps ?? []
      return steps.length ? clamp((steps.filter((x) => x.done).length / steps.length) * 100) : 0
    }
    case 'frequency': {
      const st = frequencyStats(g, today)
      return clamp((st.achieved / st.expected) * 100)
    }
    case 'levels': {
      const l = g.levels!
      const span = l.target - l.start
      return span <= 0 ? (l.current >= l.target ? 100 : 0) : clamp(((l.current - l.start) / span) * 100)
    }
    case 'rules': {
      const r = g.rules!
      return clamp((rulesStats(r, today).practice / Math.max(1, r.targetDays)) * 100)
    }
    case 'okr': {
      const krs = g.keyResults ?? []
      return krs.length ? clamp(krs.reduce((a, kr) => a + keyResultProgress(kr), 0) / krs.length) : 0
    }
    case 'streak': {
      const st = streakStats(g.streak!, today)
      return clamp((Math.max(st.best, st.current) / Math.max(1, g.streak!.targetDays)) * 100)
    }
    default:
      return clamp(g.progress)
  }
}

export const withProgress = (g: Goal): Goal => ({ ...g, progress: computeProgress(g) })

export function goalStatus(g: Goal): 'not_started' | 'in_progress' | 'completed' {
  if (g.progress >= 100) return 'completed'
  if (g.progress <= 0) return 'not_started'
  return 'in_progress'
}

/* ---------------------------- Etiquetas --------------------------- */

export const GOAL_TYPE_LABEL: Record<GoalType, string> = {
  weekly: 'Semanal',
  monthly: 'Mensual',
  annual: 'Anual',
  short: 'Corto plazo',
  medium: 'Mediano plazo',
  long: 'Largo plazo',
}

/** Rango orientativo de cada plazo y fecha límite sugerida al elegirlo */
export const GOAL_TYPE_HINT: Record<GoalType, string> = {
  weekly: 'Para esta semana',
  monthly: 'Para este mes',
  annual: 'Para este año',
  short: 'Hasta 1 año',
  medium: 'De 1 a 3 años',
  long: 'Más de 3 años',
}

export function suggestedDueDate(type: GoalType, from = new Date()) {
  const y = from.getFullYear()
  const m = from.getMonth()
  const d = from.getDate()
  const iso = (date: Date) => toISODate(date)
  switch (type) {
    case 'weekly':
      return addDaysISO(iso(from), 6 - ((from.getDay() + 6) % 7))
    case 'monthly':
      return iso(new Date(y, m + 1, 0))
    case 'annual':
      return iso(new Date(y, 11, 31))
    case 'short':
      return iso(new Date(y, m + 6, d))
    case 'medium':
      return iso(new Date(y + 2, m, d))
    case 'long':
      return iso(new Date(y + 5, m, d))
  }
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
}

export const GOAL_MODE_LABEL: Record<GoalMode, string> = {
  binary: 'Sí / No',
  metric: 'Número',
  okr: 'OKR',
  rules: 'Reglas',
  steps: 'Pasos',
  frequency: 'Frecuencia',
  levels: 'Niveles',
  streak: 'Racha',
  manual: 'Porcentaje',
}

/** Escalas listas para usar en metas por niveles */
export const LEVEL_PRESETS: { id: string; label: string; levels: string[]; start: number; target: number }[] = [
  {
    id: 'cefr',
    label: 'Idioma (MCER)',
    levels: ['Sin conocimientos', 'A1 · Principiante', 'A2 · Básico', 'B1 · Intermedio', 'B2 · Intermedio alto', 'C1 · Avanzado', 'C2 · Maestría'],
    start: 0,
    target: 4,
  },
  { id: 'skill', label: 'Habilidad', levels: ['Principiante', 'Básico', 'Intermedio', 'Avanzado', 'Experto'], start: 0, target: 3 },
  { id: 'scale10', label: 'Escala 1 a 10', levels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], start: 0, target: 9 },
  {
    id: 'belt',
    label: 'Cinturones (artes marciales)',
    levels: ['Blanco', 'Amarillo', 'Naranja', 'Verde', 'Azul', 'Marrón', 'Negro'],
    start: 0,
    target: 6,
  },
  { id: 'custom', label: 'Personalizada', levels: [], start: 0, target: 0 },
]
