import { Flame } from 'lucide-react'
import { DailyReadingPage } from '../components/daily-reading'
import { spiritReading } from '@/lib/readings'
import { BIBLE_VERSION } from '@/lib/gospels'

export const dynamic = 'force-dynamic'

export default function EspirituSantoPage() {
  return (
    <DailyReadingPage
      title="5 minutos con el Espíritu Santo"
      description="Una oración al Espíritu Santo para cada día de la semana y un pasaje del Evangelio para meditar."
      readingFor={spiritReading}
      path="/espiritu-santo"
      habit={{ key: 'lectura:espiritu-santo', name: '5 minutos con el Espíritu Santo', description: 'Oración diaria' }}
      icon={<Flame size={18} aria-hidden />}
      tint="bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-200"
      todayLabel="Oración de hoy"
      footer={`Oraciones tradicionales de la Iglesia. Texto bíblico: ${BIBLE_VERSION} (dominio público).`}
    />
  )
}
