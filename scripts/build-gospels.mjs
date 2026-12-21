/**
 * Genera lib/gospels.json con los cuatro Evangelios de la Reina-Valera 1909 (dominio público).
 *
 * Uso:
 *   curl -sLo rv1909.zip https://ebible.org/Scriptures/spaRV1909_usfm.zip
 *   unzip rv1909.zip -d rv1909
 *   node scripts/build-gospels.mjs rv1909
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) {
  console.error('Indica la carpeta con los archivos USFM de la RV1909')
  process.exit(1)
}

const BOOKS = [
  { code: 'MAT', name: 'Mateo' },
  { code: 'MRK', name: 'Marcos' },
  { code: 'LUK', name: 'Lucas' },
  { code: 'JHN', name: 'Juan' },
]

const clean = (text) =>
  text
    .replace(/\\w ([^|\\]*)\|[^\\]*\\w\*/g, '$1') // palabras con número Strong
    .replace(/\\\+?\w+\*?/g, '') // cualquier otro marcador (\add, \add*…)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?)])/g, '$1')
    .trim()

const files = readdirSync(dir)
const books = BOOKS.map(({ code, name }) => {
  const file = files.find((f) => f.includes(code) && f.endsWith('.usfm'))
  if (!file) throw new Error(`No se encontró ${code} en ${dir}`)
  const chapters = []
  for (const line of readFileSync(join(dir, file), 'utf8').split('\n')) {
    const c = line.match(/^\\c (\d+)/)
    if (c) chapters.push([])
    const v = line.match(/^\\v (\d+)\s+(.*)$/)
    if (v) chapters[chapters.length - 1].push(clean(v[2]))
  }
  return { code, name, chapters }
})

writeFileSync(new URL('../lib/gospels.json', import.meta.url), JSON.stringify({ version: 'Reina-Valera 1909', books }))
console.log(books.map((b) => `${b.name}: ${b.chapters.length} capítulos`).join('\n'))
