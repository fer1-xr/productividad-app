'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { ReadingTools } from './reading-tools'
import type { LinkedHabit } from '@/lib/store'
import { cn, toISODate } from '@/lib/utils'

export interface DayReading {
  date: string
  id: string
  title: string
  plainText: string
  body: ReactNode
}

export function DailyReadingView({
  days,
  previousDays,
  source,
  habit,
  icon,
  tint,
  todayLabel,
}: {
  /** Lecturas ordenadas por fecha, con margen alrededor de hoy */
  days: DayReading[]
  previousDays: number
  source: { label: string; path: string }
  habit: LinkedHabit
  icon: ReactNode
  tint: string
  todayLabel: string
}) {
  // En el servidor se usa la fecha UTC; al montar se pasa a la fecha local del usuario
  const [today, setToday] = useState(days[days.length - 2].date)
  useEffect(() => setToday(toISODate()), [])

  const index = Math.max(0, days.findIndex((d) => d.date === today))
  const current = days[index]
  const previous = days.slice(Math.max(0, index - previousDays), index).reverse()
  const tools = (d: DayReading) => ({ source, publication: { id: d.id, title: d.title }, plainText: d.plainText })

  return (
    <>
      <article className="card overflow-hidden">
        <header className={cn('flex items-center gap-3 border-b px-6 py-4', tint)}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface/70">{icon}</span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide opacity-80">{todayLabel}</p>
            <h2 className="truncate text-base font-semibold text-foreground">{current.title}</h2>
          </div>
        </header>
        <div className="px-6 py-5">
          <ReadingTools key={current.id} {...tools(current)} habit={habit}>
            {current.body}
          </ReadingTools>
        </div>
      </article>

      {previous.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold">Días anteriores</h2>
          <div className="space-y-2">
            {previous.map((d) => (
              <details key={d.date} className="card group">
                <summary className="cursor-pointer list-none px-5 py-3.5 text-sm font-medium marker:hidden">
                  <span className="mr-2 inline-block text-subtle transition-transform group-open:rotate-90">›</span>
                  {d.title}
                </summary>
                <div className="border-t px-5 py-4">
                  <ReadingTools {...tools(d)}>{d.body}</ReadingTools>
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
