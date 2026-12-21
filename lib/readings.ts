import { SPIRIT_PRAYERS, MARY_PRAYERS, type Prayer } from './devotions'
import { passage } from './gospels'
import { weekdayOf, type ContentNode, type Reading } from './content'

function prayerNodes(text: string): ContentNode[] {
  return text.split(/\n{2,}/).map((paragraph) => ({
    tag: 'p',
    content: paragraph.split('\n').flatMap((line, i) => (i === 0 ? [line] : [{ tag: 'br' }, line])),
  }))
}

function prayerReading(prefix: string, prayers: Prayer[], date: string): Reading {
  const prayer = prayers[weekdayOf(date)]
  const scripture = passage(prayer.scripture)
  return {
    id: `${prefix}:${prayer.id}`,
    title: prayer.title,
    date,
    content: [
      ...prayerNodes(prayer.text),
      { tag: 'h3', content: ['Para meditar'] },
      {
        tag: 'blockquote',
        attrs: { class: 'quote' },
        content: [...scripture.nodes, { tag: 'p', content: [{ tag: 'em', content: [scripture.reference] }] }],
      },
    ],
  }
}

export const spiritReading = (date: string) => prayerReading('espiritu-santo', SPIRIT_PRAYERS, date)
export const maryReading = (date: string) => prayerReading('maria', MARY_PRAYERS, date)
