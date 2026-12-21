import { Fragment, type ReactNode } from 'react'
import { PageHeader } from './ui'
import { DailyReadingView } from './daily-reading-view'
import type { LinkedHabit } from '@/lib/store'
import { cn } from '@/lib/utils'
import { dateWindow, type ContentNode, type Reading } from '@/lib/content'

/* El contenido se renderiza solo con etiquetas permitidas y como texto escapado por React. */
const BLOCK_CLASS: Record<string, string> = {
  p: 'my-3',
  h2: 'mt-6 mb-2 text-base font-semibold text-foreground first:mt-0',
  h3: 'mt-6 mb-2 text-sm font-semibold uppercase tracking-wide text-subtle',
  h4: 'mt-4 mb-1 text-sm font-semibold text-foreground',
  blockquote: 'my-3 border-l-2 pl-4',
  ul: 'my-3 list-disc pl-5',
  ol: 'my-3 list-decimal pl-5',
  li: 'my-1',
}
const INLINE_TAGS = new Set(['em', 'i', 'strong', 'b', 'u', 'span', 'sup', 'sub'])
const INLINE_CLASS: Record<string, string> = { sup: 'mr-0.5 text-[0.7em] font-semibold text-subtle' }

function renderNodes(nodes: ContentNode[] | undefined, keyPrefix = ''): ReactNode {
  return nodes?.map((node, i) => {
    const key = `${keyPrefix}${i}`
    if (typeof node === 'string') return <Fragment key={key}>{node}</Fragment>
    const children = renderNodes(node.content, `${key}-`)
    const tag = node.tag?.toLowerCase()
    if (tag === 'br') return <br key={key} />
    if (tag && INLINE_TAGS.has(tag)) {
      const Tag = tag as 'em'
      return (
        <Tag key={key} className={INLINE_CLASS[tag]}>
          {children}
        </Tag>
      )
    }
    if (tag && tag in BLOCK_CLASS) {
      const Tag = tag as 'p'
      const isQuote = node.attrs?.class?.includes('quote')
      return (
        <Tag key={key} className={cn(BLOCK_CLASS[tag], isQuote && 'rounded-lg border-amber-300 bg-surface-2 px-4 py-1')}>
          {children}
        </Tag>
      )
    }
    return <Fragment key={key}>{children}</Fragment>
  })
}

function toPlainText(nodes: ContentNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => {
      if (typeof node === 'string') return node
      const tag = node.tag?.toLowerCase()
      if (tag === 'br') return '\n'
      const inner = toPlainText(node.content)
      return tag && tag in BLOCK_CLASS ? `\n${inner}\n` : inner
    })
    .join('')
}

function plainText(r: Reading) {
  return toPlainText(r.content)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Días que se muestran: hoy y los seis anteriores. */
const PREVIOUS_DAYS = 6

/**
 * Página de lectura diaria con contenido propio de la app. Se preparan las lecturas de unos días
 * alrededor de hoy (en UTC) y el cliente elige la de su fecha local.
 */
export function DailyReadingPage({
  title,
  description,
  readingFor,
  path,
  habit,
  icon,
  tint,
  todayLabel = 'Lectura de hoy',
  footer,
}: {
  title: string
  description: string
  /** Lectura correspondiente a una fecha (YYYY-MM-DD) */
  readingFor: (date: string) => Reading
  path: string
  /** Hábito diario que se marca al terminar la lectura de hoy */
  habit: LinkedHabit
  icon: ReactNode
  tint: string
  todayLabel?: string
  footer: string
}) {
  // Un día de margen hacia cada lado cubre cualquier huso horario
  const days = dateWindow(PREVIOUS_DAYS + 1, 1).map((date) => {
    const reading = readingFor(date)
    return {
      date,
      id: reading.id,
      title: reading.title,
      plainText: plainText(reading),
      body: <div className="text-[15px] leading-relaxed text-muted">{renderNodes(reading.content)}</div>,
    }
  })

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={title} description={description} />
      <DailyReadingView
        days={days}
        previousDays={PREVIOUS_DAYS}
        source={{ label: title, path }}
        habit={habit}
        icon={icon}
        tint={tint}
        todayLabel={todayLabel}
      />
      <p className="mt-6 text-xs text-subtle">{footer}</p>
    </div>
  )
}
