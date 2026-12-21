import { BookOpen } from 'lucide-react'
import { DailyReadingPage } from '../components/daily-reading'
import { BIBLE_VERSION, gospelForDate } from '@/lib/gospels'

export const dynamic = 'force-dynamic'

export default function EvangelioPage() {
  return (
    <DailyReadingPage
      title="Evangelio del día"
      description="Un capítulo de los Evangelios cada día: Mateo, Marcos, Lucas y Juan, de principio a fin."
      readingFor={gospelForDate}
      path="/evangelio"
      habit={{ key: 'lectura:evangelio', name: 'Leer el Evangelio del día', description: 'Un capítulo de los Evangelios cada día' }}
      icon={<BookOpen size={18} aria-hidden />}
      tint="bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
      footer={`Texto bíblico: ${BIBLE_VERSION} (dominio público). La lectura empieza en Mateo 1 cada 1 de enero.`}
    />
  )
}
