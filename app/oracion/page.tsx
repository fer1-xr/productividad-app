import { PageHeader } from '../components/ui'
import { PrayerSession } from './prayer-session'

export default function OracionPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Oración"
        description="Cada día de la semana tiene su intención. Por cada una, un Padre Nuestro y un Ave María."
      />
      <PrayerSession />
    </div>
  )
}
