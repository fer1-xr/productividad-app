/**
 * Exporta todas las metas a un PDF, agrupadas por rol de vida.
 * jsPDF se carga bajo demanda para no sumar peso a la página.
 */
import type { Role } from './planner'
import {
  GOAL_MODE_LABEL,
  GOAL_TYPE_LABEL,
  PERIOD_LABEL,
  PRIORITY_LABEL,
  frequencyStats,
  goalMode,
  goalStatus,
  keyResultProgress,
  rulesStats,
  smartCheck,
  EMPTY_VISION,
  type Habit,
  type PersonalVision,
  metricCurrent,
  metricDecreasing,
  metricRemaining,
  streakStats,
  type Goal,
} from './store'
import { formatAmount, formatDate, toISODate } from './utils'

const STATUS_LABEL = { completed: 'Completada', in_progress: 'En progreso', not_started: 'Sin iniciar' } as const
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const

// Colores de la app (granate y dorado sobre crema)
const PRIMARY: [number, number, number] = [139, 38, 32]
const GOLD: [number, number, number] = [176, 141, 70]
const TEXT: [number, number, number] = [40, 32, 28]
const MUTED: [number, number, number] = [120, 108, 98]
const TRACK: [number, number, number] = [234, 226, 214]
const SUCCESS: [number, number, number] = [56, 118, 72]

/** Las fuentes estándar de PDF sólo cubren Latin-1: se reemplazan los signos que no entran. */
function clean(s: string) {
  return s
    .replace(/[–—]/g, '-')
    .replace(/−/g, '-')
    .replace(/≈/g, '~')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/[^\x00-\xFF]/g, '')
}

export async function downloadGoalsPdf(goals: Goal[], roles: Role[], extra: { habits?: Habit[]; vision?: PersonalVision } = {}) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 16
  const CW = W - M * 2
  let y = M

  const color = (c: [number, number, number]) => doc.setTextColor(c[0], c[1], c[2])
  const ensure = (h: number) => {
    if (y + h > H - M) {
      doc.addPage()
      y = M
    }
  }
  const text = (s: string, x: number, size: number, opts: { bold?: boolean; c?: [number, number, number]; width?: number } = {}) => {
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    color(opts.c ?? TEXT)
    const lines = doc.splitTextToSize(clean(s), opts.width ?? CW - (x - M)) as string[]
    const lh = size * 0.42
    ensure(lines.length * lh)
    doc.text(lines, x, y + lh * 0.8)
    y += lines.length * lh
  }

  // Encabezado
  const total = goals.length
  const done = goals.filter((g) => goalStatus(g) === 'completed').length
  const avg = total ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / total) : 0
  text('Mis metas', M, 22, { bold: true, c: PRIMARY })
  y += 1
  text(`Ora et Labora · ${formatDate(toISODate(), { day: 'numeric', month: 'long', year: 'numeric' })}`, M, 10, { c: MUTED })
  y += 2
  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2])
  doc.setLineWidth(0.4)
  doc.line(M, y, W - M, y)
  y += 5
  text(`${total} metas · ${total - done} activas · ${done} completadas · progreso medio ${avg}%`, M, 10.5)
  y += 4

  // Visión personal
  const v = { ...EMPTY_VISION, ...extra.vision }
  const visionRows: [string, string][] = (
    [
      ['Quiero ser', v.person],
      ['En 5 años', v.in5],
      ['En 10 años', v.in10],
      ['En 20 años', v.in20],
      ['Mi legado', v.legacy],
    ] as [string, string][]
  ).filter(([, t]) => t.trim())
  if (visionRows.length) {
    y += 2
    text('MI VISIÓN PERSONAL', M, 12, { bold: true, c: PRIMARY })
    y += 1.5
    for (const [label, t] of visionRows) {
      text(label, M, 9, { bold: true, c: MUTED })
      text(t, M, 10)
      y += 1.5
    }
    y += 3
  }

  if (!total) text('Aún no tienes metas registradas.', M, 11, { c: MUTED })

  // Grupos por rol (en el orden de los roles) y al final las metas sin rol
  const roleIds = new Set(roles.map((r) => r.id))
  const groups: { name: string; goals: Goal[] }[] = [
    ...roles.map((r) => ({ name: r.name, goals: goals.filter((g) => g.roleId === r.id) })),
    { name: 'Sin rol asignado', goals: goals.filter((g) => !g.roleId || !roleIds.has(g.roleId)) },
  ].filter((g) => g.goals.length)

  for (const group of groups) {
    const sorted = [...group.goals].sort(
      (a, b) =>
        Number(goalStatus(a) === 'completed') - Number(goalStatus(b) === 'completed') ||
        PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
        a.dueDate.localeCompare(b.dueDate),
    )
    ensure(24)
    y += 3
    doc.setFillColor(PRIMARY[0], PRIMARY[1], PRIMARY[2])
    doc.rect(M, y, 1.4, 6, 'F')
    const gAvg = Math.round(sorted.reduce((s, g) => s + g.progress, 0) / sorted.length)
    const yTitle = y
    y += 0.6
    text(group.name.toUpperCase(), M + 4, 12, { bold: true, c: PRIMARY, width: CW - 50 })
    const after = y
    y = yTitle + 0.6
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    color(MUTED)
    doc.text(clean(`${sorted.length} meta${sorted.length === 1 ? '' : 's'} · ${gAvg}% medio`), W - M, y + 4, { align: 'right' })
    y = Math.max(after, yTitle + 6) + 3

    for (const g of sorted) {
      const status = goalStatus(g)
      ensure(26)
      // Título y porcentaje
      const yRow = y
      text(g.title, M + 4, 11.5, { bold: true, width: CW - 24 })
      const afterTitle = y
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11.5)
      color(status === 'completed' ? SUCCESS : PRIMARY)
      doc.text(`${g.progress}%`, W - M, yRow + 4, { align: 'right' })
      y = afterTitle + 0.5

      const overdue = status !== 'completed' && g.dueDate < toISODate()
      text(
        `${GOAL_MODE_LABEL[goalMode(g)]} · ${GOAL_TYPE_LABEL[g.type]} · Prioridad ${PRIORITY_LABEL[g.priority].toLowerCase()} · ${STATUS_LABEL[status]} · Vence ${formatDate(g.dueDate, { day: 'numeric', month: 'short', year: 'numeric' })}${overdue ? ' (vencida)' : ''}`,
        M + 4,
        9,
        { c: overdue ? PRIMARY : MUTED },
      )
      y += 1.5

      // Barra de progreso
      const bw = CW - 4
      doc.setFillColor(TRACK[0], TRACK[1], TRACK[2])
      doc.roundedRect(M + 4, y, bw, 2, 1, 1, 'F')
      if (g.progress > 0) {
        const c = status === 'completed' ? SUCCESS : PRIMARY
        doc.setFillColor(c[0], c[1], c[2])
        doc.roundedRect(M + 4, y, Math.max(2, (bw * Math.min(100, g.progress)) / 100), 2, 1, 1, 'F')
      }
      y += 4

      if (g.description) {
        text(g.description, M + 4, 9.5, { c: MUTED })
        y += 1
      }
      if (g.why) {
        text(`Beneficio / por qué: ${g.why}`, M + 4, 9.5, { c: MUTED })
        y += 1
      }
      const sc = smartCheck(g)
      const smartTxt = (Object.keys(sc) as (keyof typeof sc)[]).map((k) => (sc[k] ? k : '-')).join(' ')
      text(`SMART: ${smartTxt}  (${Object.values(sc).filter(Boolean).length}/5)`, M + 4, 8.5, { c: MUTED })
      y += 1
      const detail = (line: string) => {
        text(line, M + 4, 9.5)
        y += 1
      }
      switch (goalMode(g)) {
        case 'binary':
          detail(g.done ? `Lograda${g.doneDate ? ` el ${formatDate(g.doneDate, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}` : 'Todavía no lograda')
          break
        case 'metric': {
          const m = g.metric!
          const cur = metricCurrent(m)
          const f = (n: number) => formatAmount(n, m.unit)
          detail(
            metricDecreasing(m)
              ? `Bajar de ${f(m.start)} a ${f(m.target)} · ahora ${f(cur)} · por bajar ${f(metricRemaining(m))}`
              : `Llevas ${f(cur)} de ${f(m.target)} · te falta ${f(metricRemaining(m))}`,
          )
          break
        }
        case 'frequency': {
          const fr = g.frequency!
          const st = frequencyStats(g)
          detail(
            `${fr.times} ${fr.times === 1 ? 'vez' : 'veces'} ${PERIOD_LABEL[fr.period].per} · ${PERIOD_LABEL[fr.period].this}: ${st.thisPeriod}/${fr.times} · periodos cumplidos ${st.metPeriods} de ${st.periods.length} · racha ${st.streak}`,
          )
          break
        }
        case 'levels': {
          const l = g.levels!
          detail(`Nivel actual: ${l.levels[l.current]} · inicio: ${l.levels[l.start]} · meta: ${l.levels[l.target]}`)
          break
        }
        case 'rules': {
          const r = g.rules!
          const st = rulesStats(r)
          detail(
            `Práctica: ${Math.round(st.practice * 10) / 10} de ${r.targetDays} días · cumplimiento ${st.compliance === null ? 'sin datos' : st.compliance + '%'} · días perfectos seguidos: ${st.streak}`,
          )
          text('Reglas:', M + 4, 9.5, { bold: true })
          for (const [i, pr] of st.perRule.entries()) {
            text(`${i + 1}. ${pr.rule.text}${pr.pct === null ? '' : `  (${pr.pct}% cumplida)`}`, M + 8, 9.5)
          }
          y += 1
          break
        }
        case 'okr': {
          for (const [i, kr] of (g.keyResults ?? []).entries()) {
            const f = (n: number) => formatAmount(n, kr.unit)
            const state = kr.target < kr.start ? `ahora ${f(kr.current)}, bajar a ${f(kr.target)}` : `${f(kr.current)} de ${f(kr.target)}`
            text(`KR${i + 1}. ${kr.title}: ${state} (${keyResultProgress(kr)}%)`, M + 4, 9.5)
          }
          y += 1
          break
        }
        case 'streak': {
          const st = streakStats(g.streak!)
          detail(`Racha actual: ${st.current} de ${g.streak!.targetDays} días · mejor racha: ${st.best} días · reinicios: ${st.resets}`)
          break
        }
      }
      if (g.steps?.length) {
        const n = g.steps.filter((s) => s.done).length
        text(`Pasos (${n} de ${g.steps.length}):`, M + 4, 9.5)
        for (const st of g.steps) {
          text(`${st.done ? '[x]' : '[  ]'} ${st.text}`, M + 8, 9.5, { c: st.done ? MUTED : TEXT })
        }
        y += 1
      }
      if (g.obstacles?.length) {
        text('Plan si-entonces (WOOP):', M + 4, 9.5, { bold: true })
        for (const o of g.obstacles) text(`Si ${o.obstacle} -> entonces ${o.plan}`, M + 8, 9.5)
        y += 1
      }
      const linked = (g.habitIds ?? []).map((id) => extra.habits?.find((h) => h.id === id)).filter(Boolean) as Habit[]
      if (linked.length) {
        text(`Hábitos: ${linked.map((h) => h.name).join(' · ')}`, M + 4, 9.5)
        y += 1
      }
      // Separador
      y += 2
      doc.setDrawColor(TRACK[0], TRACK[1], TRACK[2])
      doc.setLineWidth(0.2)
      doc.line(M + 4, y, W - M, y)
      y += 4
    }
  }

  // Pie con número de página
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    color(MUTED)
    doc.text(`Página ${i} de ${pages}`, W - M, H - 8, { align: 'right' })
    doc.text('Ut in omnibus glorificetur Deus', M, H - 8)
  }

  doc.save(`metas-${toISODate()}.pdf`)
}
