import { Flower2 } from 'lucide-react'
import { DailyReadingPage } from '../components/daily-reading'
import { maryReading } from '@/lib/readings'
import { BIBLE_VERSION } from '@/lib/gospels'

export const dynamic = 'force-dynamic'

export default function MariaPage() {
  return (
    <DailyReadingPage
      title="5 minutos con la Virgen María"
      description="Una oración mariana para cada día de la semana y un pasaje del Evangelio para meditar."
      readingFor={maryReading}
      path="/maria"
      habit={{ key: 'lectura:maria', name: '5 minutos con la Virgen María', description: 'Oración diaria' }}
      icon={<Flower2 size={18} aria-hidden />}
      tint="bg-sky-50 text-sky-800 dark:bg-sky-950/30 dark:text-sky-200"
      todayLabel="Oración de hoy"
      footer={`Oraciones tradicionales de la Iglesia. Texto bíblico: ${BIBLE_VERSION} (dominio público).`}
    />
  )
}
