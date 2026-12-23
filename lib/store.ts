'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { daysAgo, toISODate, uid } from './utils'
import { seedWellbeing, type DailyRitual, type ImportedNight, type WheelEntry } from './wellbeing'
import { computeProgress, EMPTY_VISION, withProgress, type Goal, type GoalEntry, type PersonalVision } from './goals'
import { MAX_SLOT, seedPlanner, type PlannerTask, type Role, type TimeBlock, type WeeklyGoal } from './planner'

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export type Frequency = 'daily' | 'weekly' | 'monthly'

export interface Habit {
  id: string
  name: string
  description: string
  frequency: Frequency
  category: string
  /** Fechas (YYYY-MM-DD) en que se completó */
  completions: string[]
  createdAt: string
  /** Identifica hábitos que otros módulos marcan solos (p. ej. una lectura diaria) */
  key?: string
}

export interface LinkedHabit {
  key: string
  name: string
  description: string
}

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  description: string
  amount: number
  category: string
  type: TransactionType
  date: string
}

export * from './goals'

export type NoteCategory = 'note' | 'quote' | 'reminder' | 'highlight' | 'comment' | 'reading'

export type Quadrant = 'q1' | 'q2' | 'q3' | 'q4'
export interface EisenhowerTask {
  id: string
  text: string
  done: boolean
}
export type EisenhowerMatrix = Record<Quadrant, EisenhowerTask[]>

/** Lectura de origen de una nota creada desde un módulo de espiritualidad */
export interface NoteSource {
  label: string
  path: string
  publicationId: string
  publicationTitle: string
}

export interface Note {
  id: string
  title: string
  content: string
  category: NoteCategory
  isPinned: boolean
  createdAt: string
  /** Texto resaltado de una lectura */
  quote?: string
  source?: NoteSource
}

/** Intención de oración del día y cuánto se rezó: 0 nada, 1 Padre Nuestro, 2 también el Ave María */
export interface DailyIntention {
  id: number
  text: string
  name: string
  progress: 0 | 1 | 2
}

export interface DailyPrayers {
  date: string
  intentions: DailyIntention[]
}

/* ------------------------------------------------------------------ */
/* Datos de ejemplo                                                    */
/* ------------------------------------------------------------------ */

/** Historial más antiguo (desde el día `from` hasta el 150) con una probabilidad de cumplimiento, determinista. */
const history = (seed: number, prob: number, from: number) =>
  Array.from({ length: 151 - from }, (_, i) => i + from)
    .filter((i) => ((i * 9301 + seed * 49297) % 233280) / 233280 < prob)
    .map((i) => daysAgo(i))

const range = (n: number, skip: number[] = []) =>
  Array.from({ length: n }, (_, i) => i)
    .filter((i) => !skip.includes(i))
    .map((i) => daysAgo(i))

function seed() {
  const year = new Date().getFullYear()
  const habits: Habit[] = [
    {
      id: 'h1',
      name: 'Meditación',
      description: '10 minutos de meditación matutina',
      frequency: 'daily',
      category: 'Salud',
      completions: [...range(24), ...history(1, 0.8, 25)],
      createdAt: daysAgo(150),
    },
    {
      id: 'h2',
      name: 'Ejercicio',
      description: '30 minutos de actividad física',
      frequency: 'daily',
      category: 'Salud',
      completions: [...range(13, [0]), ...history(2, 0.6, 14)],
      createdAt: daysAgo(150),
    },
    {
      id: 'h3',
      name: 'Lectura',
      description: '30 minutos de lectura',
      frequency: 'daily',
      category: 'Aprendizaje',
      completions: [...range(8, [3]), ...history(3, 0.55, 9)],
      createdAt: daysAgo(150),
    },
    {
      id: 'h4',
      name: 'Planificar el día',
      description: 'Revisar agenda y prioridades',
      frequency: 'daily',
      category: 'Productividad',
      completions: [...range(6, [0, 2]), ...history(4, 0.45, 7)],
      createdAt: daysAgo(150),
    },
  ]

  const transactions: Transaction[] = [
    { id: 't1', description: 'Salario', amount: 3000, category: 'Salario', type: 'income', date: daysAgo(1) },
    { id: 't2', description: 'Supermercado', amount: 150, category: 'Alimentación', type: 'expense', date: daysAgo(2) },
    { id: 't3', description: 'Gimnasio', amount: 50, category: 'Salud', type: 'expense', date: daysAgo(3) },
    { id: 't4', description: 'Combustible', amount: 80, category: 'Transporte', type: 'expense', date: daysAgo(4) },
    { id: 't5', description: 'Internet y luz', amount: 120, category: 'Servicios', type: 'expense', date: daysAgo(5) },
    { id: 't6', description: 'Cine', amount: 35, category: 'Entretenimiento', type: 'expense', date: daysAgo(6) },
    { id: 't7', description: 'Proyecto freelance', amount: 450, category: 'Freelance', type: 'income', date: daysAgo(7) },
    { id: 't8', description: 'Restaurante', amount: 60, category: 'Alimentación', type: 'expense', date: daysAgo(8) },
  ]

  const goals: Goal[] = [
    {
      id: 'g1',
      roleId: 'r5',
      mode: 'metric',
      title: 'Fondo de ahorro de 3.000.000',
      description: 'Fondo de emergencia y ahorro anual',
      why: 'Dormir tranquilo si surge un imprevisto en casa.',
      type: 'annual',
      progress: 0,
      metric: {
        kind: 'money',
        tracking: 'sum',
        target: 3000000,
        start: 500000,
        unit: 'Gs',
        entries: [{ id: 'e1', date: daysAgo(20), amount: 250000, note: 'Aguinaldo' }],
      },
      priority: 'high',
      createdAt: daysAgo(40),
      dueDate: `${year}-12-31`,
    },
    {
      id: 'g2',
      roleId: 'r4',
      mode: 'steps',
      title: 'Completar certificación',
      description: 'Certificación profesional en línea',
      type: 'short',
      progress: 0,
      steps: [
        { id: 's1', text: 'Inscribirme en el curso', done: true },
        { id: 's2', text: 'Módulo 1: fundamentos', done: true },
        { id: 's3', text: 'Módulo 2: práctica', done: false },
        { id: 's4', text: 'Proyecto final', done: false },
        { id: 's5', text: 'Rendir el examen', done: false },
      ],
      priority: 'high',
      createdAt: daysAgo(60),
      dueDate: `${year + 1}-03-15`,
    },
    {
      id: 'g3',
      roleId: 'r6',
      mode: 'levels',
      title: 'Aprender inglés',
      description: 'Poder mantener una reunión de trabajo en inglés',
      why: 'Abrirme a clientes y oportunidades del exterior.',
      achievable: true,
      obstacles: [
        { id: 'o1', obstacle: 'Llego cansado a la noche y no estudio', plan: 'Estudio 20 minutos a la mañana antes de abrir el correo' },
        { id: 'o2', obstacle: 'Me da vergüenza hablar', plan: 'Agendo una clase de conversación por semana con un profesor online' },
      ],
      habitIds: ['h3'],
      type: 'medium',
      progress: 0,
      levels: {
        levels: ['Sin conocimientos', 'A1 · Principiante', 'A2 · Básico', 'B1 · Intermedio', 'B2 · Intermedio alto', 'C1 · Avanzado', 'C2 · Maestría'],
        start: 1,
        target: 4,
        current: 2,
        history: [{ date: daysAgo(30), index: 2 }],
      },
      priority: 'medium',
      createdAt: daysAgo(90),
      dueDate: `${year + 1}-12-31`,
    },
    {
      id: 'g4',
      roleId: 'r1',
      mode: 'frequency',
      title: 'Entrenar 3 veces por semana',
      description: 'Gimnasio o correr',
      why: 'Tener energía para mi familia y mi trabajo.',
      achievable: true,
      habitIds: ['h2'],
      obstacles: [{ id: 'o3', obstacle: 'Llueve y no puedo correr', plan: 'Hago la rutina de 20 minutos en casa' }],
      type: 'monthly',
      progress: 0,
      frequency: { times: 3, period: 'week', checkins: [daysAgo(1), daysAgo(3), daysAgo(6), daysAgo(8), daysAgo(10)] },
      priority: 'medium',
      createdAt: daysAgo(14),
      dueDate: daysAgo(-30),
    },
    {
      id: 'g5',
      roleId: 'r8',
      mode: 'streak',
      title: '30 días rezando el Rosario',
      description: 'Sin saltear ningún día',
      type: 'monthly',
      progress: 0,
      streak: { targetDays: 30, startDate: daysAgo(12), resets: [] },
      priority: 'high',
      createdAt: daysAgo(12),
      dueDate: daysAgo(-20),
    },
    {
      id: 'g6',
      roleId: 'r3',
      mode: 'binary',
      title: 'Organizar las vacaciones familiares',
      description: 'Destino elegido, reservas hechas y presupuesto cerrado',
      type: 'monthly',
      progress: 0,
      done: false,
      priority: 'low',
      createdAt: daysAgo(5),
      dueDate: daysAgo(-25),
    },
    {
      id: 'g8',
      roleId: 'r3',
      mode: 'rules',
      title: 'Practicar la paciencia',
      description: 'Ser manso en casa, sobre todo en los momentos de cansancio',
      why: 'Que mi familia encuentre en casa paz y no tensión.',
      achievable: true,
      type: 'monthly',
      progress: 0,
      rules: {
        rules: [
          { id: 'u1', text: 'No levantar la voz' },
          { id: 'u2', text: 'Escuchar hasta el final antes de responder' },
          { id: 'u3', text: 'Ante una molestia, rezar un Ave María antes de reaccionar' },
        ],
        targetDays: 30,
        log: {
          [daysAgo(1)]: { u1: true, u2: true, u3: true },
          [daysAgo(2)]: { u1: true, u2: false, u3: true },
          [daysAgo(3)]: { u1: true, u2: true, u3: true },
          [daysAgo(4)]: { u1: false, u2: true, u3: false },
          [daysAgo(5)]: { u1: true, u2: true, u3: true },
        },
      },
      obstacles: [{ id: 'o5', obstacle: 'Llego cansado y los chicos hacen ruido', plan: 'Antes de entrar a casa respiro un minuto en el auto y ofrezco el momento' }],
      priority: 'high',
      createdAt: daysAgo(6),
      dueDate: daysAgo(-24),
    },
    {
      id: 'g7',
      roleId: 'r4',
      mode: 'okr',
      title: 'Consolidar mi estudio contable',
      description: 'Que el estudio funcione con cartera estable y crecimiento mes a mes',
      why: 'Independencia profesional y estabilidad para mi familia.',
      achievable: true,
      type: 'annual',
      progress: 0,
      keyResults: [
        { id: 'k1', title: 'Conseguir clientes nuevos', start: 0, target: 15, current: 4, unit: 'clientes', kind: 'count' },
        { id: 'k2', title: 'Facturación mensual adicional', start: 0, target: 3000000, current: 900000, unit: 'Gs', kind: 'money' },
        { id: 'k3', title: 'Retención de clientes', start: 80, target: 95, current: 88, unit: '%', kind: 'measure' },
      ],
      obstacles: [{ id: 'o4', obstacle: 'Se me acumula el trabajo operativo y no prospecto', plan: 'Bloqueo los martes de 8 a 10 solo para buscar clientes' }],
      habitIds: ['h4'],
      priority: 'high',
      createdAt: daysAgo(50),
      dueDate: `${year}-12-31`,
    },
  ].map((g) => withProgress(g as Goal))

  const notes: Note[] = [
    {
      id: 'n1',
      title: 'Hacer un gran trabajo',
      content: 'La única forma de hacer un gran trabajo es amar lo que haces. — Steve Jobs',
      category: 'quote',
      isPinned: true,
      createdAt: daysAgo(10),
    },
    {
      id: 'n2',
      title: 'Revisar objetivos',
      content: 'Revisar los objetivos mensuales y ajustarlos según sea necesario.',
      category: 'reminder',
      isPinned: false,
      createdAt: daysAgo(4),
    },
    {
      id: 'n3',
      title: 'Ideas para el nuevo proyecto',
      content: 'Crear una aplicación que combine todas las herramientas de productividad.',
      category: 'note',
      isPinned: false,
      createdAt: daysAgo(2),
    },
  ]

  const eisenhower: EisenhowerMatrix = { q1: [], q2: [], q3: [], q4: [] }

  const prayers: DailyPrayers | null = null

  const vision: PersonalVision = {
    person: 'Un hombre de fe, presente para su familia, íntegro en su trabajo y generoso con los demás.',
    in5: 'Estudio propio consolidado, finanzas ordenadas sin deudas y buena salud física.',
    in10: 'Referente en mi profesión, hablando inglés con fluidez y con tiempo de calidad para mi familia.',
    in20: 'Libertad financiera, hijos encaminados y sirviendo activamente en mi comunidad.',
    legacy: 'Que me recuerden como alguien que amó a Dios, cuidó de los suyos y dejó todo mejor de lo que lo encontró.',
  }

  return { habits, transactions, goals, notes, eisenhower, prayers, vision, ...seedPlanner(), ...seedWellbeing() }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

type WithoutId<T> = Omit<T, 'id'>

interface AppState {
  habits: Habit[]
  transactions: Transaction[]
  goals: Goal[]
  notes: Note[]
  roles: Role[]
  mission: string
  vision: PersonalVision
  weeklyGoals: WeeklyGoal[]
  blocks: TimeBlock[]
  rituals: DailyRitual[]
  wheel: WheelEntry[]
  eisenhower: EisenhowerMatrix
  prayers: DailyPrayers | null

  /** Devuelve el id del hábito creado */
  addHabit: (h: Omit<Habit, 'id' | 'completions' | 'createdAt'>) => string
  toggleHabit: (id: string, date?: string) => void
  deleteHabit: (id: string) => void
  setLinkedHabitDone: (link: LinkedHabit, done: boolean) => void

  addTransaction: (t: WithoutId<Transaction>) => void
  deleteTransaction: (id: string) => void

  addGoal: (g: WithoutId<Goal>) => void
  setGoalProgress: (id: string, progress: number) => void
  addGoalEntry: (goalId: string, entry: Omit<GoalEntry, 'id'>) => void
  deleteGoalEntry: (goalId: string, entryId: string) => void
  toggleGoalStep: (goalId: string, stepId: string) => void
  addGoalStep: (goalId: string, text: string) => void
  deleteGoalStep: (goalId: string, stepId: string) => void
  deleteGoal: (id: string) => void
  setGoalRole: (id: string, roleId: string | undefined) => void
  /** Cambia una meta y recalcula su progreso */
  updateGoal: (id: string, patch: Partial<Goal> | ((g: Goal) => Partial<Goal>)) => void
  /** Recalcula el progreso de todas las metas (rachas y frecuencias dependen de la fecha) */
  refreshGoals: () => void

  setMission: (text: string) => void
  setVision: (patch: Partial<PersonalVision>) => void
  renameRole: (id: string, name: string) => void
  saveWeeklyGoal: (g: Omit<WeeklyGoal, 'id'> & { id?: string }) => void
  deleteWeeklyGoal: (id: string) => void
  toggleWeeklyGoal: (id: string) => void
  togglePlannerTask: (goalId: string, taskId: string) => void
  copyGoalsFromWeek: (fromWeek: string, toWeek: string) => number
  saveBlock: (b: Omit<TimeBlock, 'id'> & { id?: string }) => void
  toggleBlock: (id: string) => void
  deleteBlock: (id: string) => void

  addNote: (n: Omit<Note, 'id' | 'createdAt'>) => void
  toggleNotePin: (id: string) => void
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'content'>>) => void
  deleteNote: (id: string) => void

  saveRitual: (r: Omit<DailyRitual, 'id'>) => void
  toggleMit: (date: string) => void
  saveWheel: (entry: WheelEntry) => void
  importSleep: (nights: ImportedNight[]) => { created: number; updated: number }

  setDailyIntentions: (p: DailyPrayers) => void
  advancePrayer: (id: number) => void

  addEisenhowerTask: (q: Quadrant, text: string) => void
  toggleEisenhowerTask: (q: Quadrant, id: string) => void
  updateEisenhowerTask: (q: Quadrant, id: string, text: string) => void
  deleteEisenhowerTask: (q: Quadrant, id: string) => void

  resetDemo: () => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...seed(),

      addHabit: (h) => {
        const id = uid()
        set((s) => ({ habits: [...s.habits, { ...h, id, completions: [], createdAt: toISODate() }] }))
        return id
      },
      toggleHabit: (id, date = toISODate()) =>
        set((s) => ({
          habits: s.habits.map((h) =>
            h.id !== id
              ? h
              : {
                  ...h,
                  completions: h.completions.includes(date)
                    ? h.completions.filter((d) => d !== date)
                    : [...h.completions, date],
                },
          ),
        })),
      setLinkedHabitDone: (link, done) =>
        set((s) => {
          const today = toISODate()
          const existing = s.habits.find((h) => h.key === link.key)
          if (!existing) {
            if (!done) return {}
            const habit: Habit = {
              id: uid(),
              key: link.key,
              name: link.name,
              description: link.description,
              frequency: 'daily',
              category: 'Espiritualidad',
              completions: [today],
              createdAt: today,
            }
            return { habits: [...s.habits, habit] }
          }
          const completions = existing.completions.filter((d) => d !== today)
          if (done) completions.push(today)
          return { habits: s.habits.map((h) => (h === existing ? { ...h, completions } : h)) }
        }),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      addTransaction: (t) => set((s) => ({ transactions: [{ ...t, id: uid() }, ...s.transactions] })),
      deleteTransaction: (id) => set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      addGoal: (g) => set((s) => ({ goals: [...s.goals, withProgress({ createdAt: toISODate(), ...g, id: uid() })] })),
      addGoalEntry: (goalId, entry) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId && g.metric
              ? withProgress({ ...g, metric: { ...g.metric, entries: [...g.metric.entries, { ...entry, id: uid() }] } })
              : g,
          ),
        })),
      deleteGoalEntry: (goalId, entryId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId && g.metric
              ? withProgress({ ...g, metric: { ...g.metric, entries: g.metric.entries.filter((e) => e.id !== entryId) } })
              : g,
          ),
        })),
      toggleGoalStep: (goalId, stepId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId && g.steps
              ? withProgress({ ...g, steps: g.steps.map((x) => (x.id === stepId ? { ...x, done: !x.done } : x)) })
              : g,
          ),
        })),
      addGoalStep: (goalId, text) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId ? withProgress({ ...g, steps: [...(g.steps ?? []), { id: uid(), text, done: false }] }) : g,
          ),
        })),
      deleteGoalStep: (goalId, stepId) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === goalId ? withProgress({ ...g, steps: (g.steps ?? []).filter((x) => x.id !== stepId) }) : g)),
        })),
      setGoalProgress: (id, progress) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, progress: Math.max(0, Math.min(100, progress)) } : g)),
        })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      setGoalRole: (id, roleId) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, roleId } : g)) })),
      updateGoal: (id, patch) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? withProgress({ ...g, ...(typeof patch === 'function' ? patch(g) : patch) }) : g)),
        })),
      refreshGoals: () =>
        set((s) => {
          let changed = false
          const goals = s.goals.map((g) => {
            const progress = computeProgress(g)
            if (progress === g.progress) return g
            changed = true
            return { ...g, progress }
          })
          return changed ? { goals } : {}
        }),

      setMission: (mission) => set({ mission }),
      setVision: (patch) => set((s) => ({ vision: { ...EMPTY_VISION, ...s.vision, ...patch } })),
      renameRole: (id, name) => set((s) => ({ roles: s.roles.map((r) => (r.id === id ? { ...r, name } : r)) })),
      saveWeeklyGoal: ({ id, ...g }) =>
        set((s) =>
          id
            ? { weeklyGoals: s.weeklyGoals.map((x) => (x.id === id ? { ...g, id } : x)) }
            : { weeklyGoals: [...s.weeklyGoals, { ...g, id: uid() }] },
        ),
      deleteWeeklyGoal: (id) =>
        set((s) => ({
          weeklyGoals: s.weeklyGoals.filter((g) => g.id !== id),
          blocks: s.blocks.map((b) => (b.goalId === id ? { ...b, goalId: undefined } : b)),
        })),
      toggleWeeklyGoal: (id) =>
        set((s) => ({ weeklyGoals: s.weeklyGoals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)) })),
      togglePlannerTask: (goalId, taskId) =>
        set((s) => ({
          weeklyGoals: s.weeklyGoals.map((g) =>
            g.id !== goalId
              ? g
              : { ...g, tasks: g.tasks.map((t: PlannerTask) => (t.id === taskId ? { ...t, done: !t.done } : t)) },
          ),
        })),
      copyGoalsFromWeek: (fromWeek, toWeek) => {
        const s = get()
        const taken = new Set(s.weeklyGoals.filter((g) => g.weekStart === toWeek).map((g) => `${g.roleId}-${g.slot}`))
        const copies = s.weeklyGoals
          .filter((g) => g.weekStart === fromWeek && g.title.trim() && !taken.has(`${g.roleId}-${g.slot}`))
          .map((g) => ({
            ...g,
            id: uid(),
            weekStart: toWeek,
            done: false,
            tasks: g.tasks.map((t) => ({ ...t, id: uid(), done: false })),
          }))
        set({ weeklyGoals: [...s.weeklyGoals, ...copies] })
        return copies.length
      },
      saveBlock: ({ id, ...b }) =>
        set((s) => {
          const clean = { ...b, span: Math.max(1, Math.min(b.span, MAX_SLOT - b.start)) }
          return id
            ? { blocks: s.blocks.map((x) => (x.id === id ? { ...clean, id } : x)) }
            : { blocks: [...s.blocks, { ...clean, id: uid() }] }
        }),
      toggleBlock: (id) => set((s) => ({ blocks: s.blocks.map((b) => (b.id === id ? { ...b, done: !b.done } : b)) })),
      deleteBlock: (id) => set((s) => ({ blocks: s.blocks.filter((b) => b.id !== id) })),

      addNote: (n) => set((s) => ({ notes: [{ ...n, id: uid(), createdAt: toISODate() }, ...s.notes] })),
      updateNote: (id, patch) => set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),
      toggleNotePin: (id) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      saveRitual: (r) =>
        set((s) => {
          const existing = s.rituals.find((x) => x.date === r.date)
          return existing
            ? { rituals: s.rituals.map((x) => (x.date === r.date ? { ...r, id: x.id } : x)) }
            : { rituals: [...s.rituals, { ...r, id: uid() }].sort((a, b) => a.date.localeCompare(b.date)) }
        }),
      toggleMit: (date) =>
        set((s) => ({ rituals: s.rituals.map((r) => (r.date === date ? { ...r, mitDone: !r.mitDone } : r)) })),
      importSleep: (nights) => {
        let created = 0
        let updated = 0
        const map = new Map(get().rituals.map((r) => [r.date, r]))
        for (const n of nights) {
          const prev = map.get(n.date)
          const sleep = { sleepHours: n.hours, sleepQuality: n.quality, wakeUps: n.wakeUps ?? prev?.wakeUps ?? 0, deepMinutes: n.deepMinutes, source: 'watch' as const }
          if (prev) {
            map.set(n.date, { ...prev, ...sleep })
            updated++
          } else {
            map.set(n.date, {
              id: uid(),
              date: n.date,
              ...sleep,
              energyMorning: null,
              energyEvening: null,
              focus: '',
              mit: '',
              mitDone: false,
              gratitude: [],
              word: '',
            })
            created++
          }
        }
        set({ rituals: Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)) })
        return { created, updated }
      },
      saveWheel: (entry) =>
        set((s) => ({
          wheel: [...s.wheel.filter((w) => w.month !== entry.month), entry].sort((a, b) => a.month.localeCompare(b.month)),
        })),

      setDailyIntentions: (p) => set({ prayers: p }),
      advancePrayer: (id) =>
        set((s) =>
          s.prayers
            ? {
                prayers: {
                  ...s.prayers,
                  intentions: s.prayers.intentions.map((i) =>
                    i.id === id ? { ...i, progress: Math.min(2, i.progress + 1) as DailyIntention['progress'] } : i,
                  ),
                },
              }
            : {},
        ),

      addEisenhowerTask: (q, text) =>
        set((s) => ({ eisenhower: { ...s.eisenhower, [q]: [...s.eisenhower[q], { id: uid(), text, done: false }] } })),
      toggleEisenhowerTask: (q, id) =>
        set((s) => ({
          eisenhower: { ...s.eisenhower, [q]: s.eisenhower[q].map((t) => (t.id === id ? { ...t, done: !t.done } : t)) },
        })),
      updateEisenhowerTask: (q, id, text) =>
        set((s) => ({
          eisenhower: { ...s.eisenhower, [q]: s.eisenhower[q].map((t) => (t.id === id ? { ...t, text } : t)) },
        })),
      deleteEisenhowerTask: (q, id) =>
        set((s) => ({ eisenhower: { ...s.eisenhower, [q]: s.eisenhower[q].filter((t) => t.id !== id) } })),

      resetDemo: () => set(seed()),
    }),
    {
      name: 'productividad-pro',
      version: 4,
      storage: createJSONStorage(() => localStorage),
      // v1 → v2: el cronograma de eventos se reemplaza por el planificador semanal
      migrate: (persisted, version) => {
        const state = { ...(persisted as Record<string, unknown>) }
        if (version < 2) {
          delete state.schedule
          Object.assign(state, seedPlanner())
        }
        // v2 → v3: cada cuadrante pasa de texto libre a lista de tareas (una por línea)
        if (version < 3 && state.eisenhower) {
          const old = state.eisenhower as Record<string, unknown>
          state.eisenhower = Object.fromEntries(
            Object.entries(old).map(([q, v]) => [
              q,
              typeof v === 'string'
                ? v.split('\n').map((l) => l.trim()).filter(Boolean).map((text) => ({ id: uid(), text, done: false }))
                : v,
            ]),
          )
        }
        // v3 → v4: visión personal; quien ya tenía datos empieza con la visión vacía (no la de ejemplo)
        if (version < 4 && !state.vision) state.vision = { ...EMPTY_VISION }
        return state as unknown as AppState
      },
      skipHydration: true,
    },
  ),
)

/* ------------------------------------------------------------------ */
/* Selectores / helpers derivados                                      */
/* ------------------------------------------------------------------ */

/** Días consecutivos completados terminando hoy (o ayer si hoy aún no). */
export function habitStreak(h: Habit) {
  const set = new Set(h.completions)
  let streak = 0
  let offset = set.has(daysAgo(0)) ? 0 : 1
  while (set.has(daysAgo(offset))) {
    streak++
    offset++
  }
  return streak
}




export const FREQUENCY_LABEL: Record<Frequency, string> = {
  daily: 'Diario',
  weekly: 'Semanal',
  monthly: 'Mensual',
}

export const NOTE_CATEGORY_LABEL: Record<NoteCategory, string> = {
  note: 'Nota',
  quote: 'Frase',
  reminder: 'Recordatorio',
  highlight: 'Resaltado',
  comment: 'Comentario',
  reading: 'Lectura guardada',
}

/** Categorías que se crean a mano desde Notas; las demás nacen en las lecturas */
export const MANUAL_NOTE_CATEGORIES: NoteCategory[] = ['note', 'quote', 'reminder']

export const HABIT_CATEGORIES = ['Salud', 'Productividad', 'Finanzas', 'Aprendizaje', 'Relaciones', 'Espiritualidad']
export const EXPENSE_CATEGORIES = ['Alimentación', 'Transporte', 'Salud', 'Entretenimiento', 'Servicios', 'Otros']
export const INCOME_CATEGORIES = ['Salario', 'Freelance', 'Inversiones', 'Otros']

/** Color fijo por categoría de gasto (orden categórico, nunca ciclado). */
export const EXPENSE_COLOR: Record<string, string> = {
  Alimentación: 'bg-series-1',
  Transporte: 'bg-series-2',
  Salud: 'bg-series-3',
  Entretenimiento: 'bg-series-4',
  Servicios: 'bg-series-5',
  Otros: 'bg-subtle',
}

export function summarizeExpenses(transactions: Transaction[]) {
  const totals = new Map<string, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    const key = EXPENSE_CATEGORIES.includes(t.category) ? t.category : 'Otros'
    totals.set(key, (totals.get(key) ?? 0) + t.amount)
  }
  const total = Array.from(totals.values()).reduce((a, b) => a + b, 0)
  // Orden fijo de categorías → los colores siguen a la entidad, no al ranking
  const rows = EXPENSE_CATEGORIES.filter((c) => totals.has(c)).map((category) => ({
    category,
    amount: totals.get(category)!,
    share: total ? totals.get(category)! / total : 0,
    color: EXPENSE_COLOR[category],
  }))
  return { rows, total }
}
