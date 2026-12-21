/** Árbol de contenido de una lectura: se renderiza con etiquetas permitidas, sin inyectar HTML. */
export type ContentNode = string | { tag: string; attrs?: Record<string, string>; content?: ContentNode[] }

export interface Reading {
  id: string
  title: string
  /** Fecha del día al que corresponde (YYYY-MM-DD) */
  date: string
  content: ContentNode[]
}

/** Fechas ISO (YYYY-MM-DD) desde `before` días antes hasta `after` días después de hoy, en UTC. */
export function dateWindow(before: number, after: number): string[] {
  const now = new Date()
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const dates: string[] = []
  for (let offset = -before; offset <= after; offset++) {
    dates.push(new Date(base + offset * 86_400_000).toISOString().slice(0, 10))
  }
  return dates
}

function utcDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/** 0 = domingo … 6 = sábado */
export function weekdayOf(iso: string) {
  return utcDate(iso).getUTCDay()
}

/** 0 = 1 de enero */
export function dayOfYear(iso: string) {
  const date = utcDate(iso)
  return Math.round((date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86_400_000)
}
