import data from './gospels.json'
import { dayOfYear, type ContentNode, type Reading } from './content'

/** Traducción de dominio público. Para regenerar el JSON: scripts/build-gospels.mjs */
export const BIBLE_VERSION = 'Reina-Valera 1909'

export type BookCode = 'MAT' | 'MRK' | 'LUK' | 'JHN'

interface Book {
  code: BookCode
  name: string
  chapters: string[][]
}

const BOOKS = (data as { books: Book[] }).books
const CHAPTERS = BOOKS.flatMap((book) => book.chapters.map((verses, i) => ({ book, chapter: i + 1, verses })))

function book(code: BookCode) {
  const found = BOOKS.find((b) => b.code === code)
  if (!found) throw new Error(`Libro desconocido: ${code}`)
  return found
}

function verseNodes(verses: string[], firstNumber: number): ContentNode[] {
  return verses.map((text, i) => ({
    tag: 'p',
    content: [{ tag: 'sup', content: [`${firstNumber + i} `] }, text],
  }))
}

export interface PassageRef {
  book: BookCode
  chapter: number
  from: number
  to: number
}

/** Un pasaje breve de los Evangelios, con su cita (p. ej. "Juan 14, 15-17"). */
export function passage({ book: code, chapter, from, to }: PassageRef) {
  const b = book(code)
  const verses = b.chapters[chapter - 1]?.slice(from - 1, to) ?? []
  return {
    reference: `${b.name} ${chapter}, ${from === to ? from : `${from}-${to}`}`,
    nodes: verseNodes(verses, from),
  }
}

/**
 * Lectura continua de los Evangelios: un capítulo por día (Mateo, Marcos, Lucas y Juan, 89 capítulos),
 * empezando por Mateo 1 cada 1 de enero.
 */
export function gospelForDate(date: string): Reading {
  const { book: b, chapter, verses } = CHAPTERS[dayOfYear(date) % CHAPTERS.length]
  return {
    id: `evangelio:${b.code}:${chapter}`,
    title: `Evangelio según san ${b.name}, capítulo ${chapter}`,
    date,
    content: verseNodes(verses, 1),
  }
}
