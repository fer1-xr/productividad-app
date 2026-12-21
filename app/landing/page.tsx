import type { Metadata } from 'next'
import Link from 'next/link'
import {
  BookOpen,
  CalendarRange,
  Coins,
  Flame,
  Gauge,
  Grid2x2,
  Moon,
  Sunrise,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { Pricing } from './pricing'

export const metadata: Metadata = {
  title: 'Ora et Labora — Una regla de vida para el católico de hoy',
  description:
    'La disciplina de los estoicos y la fe de los apóstoles en una sola app: plan semanal por roles, hábitos, metas, finanzas y oración diaria.',
}

const PILLARS = [
  {
    numeral: 'I',
    title: 'Estoica',
    subtitle: 'El dominio de sí',
    text: 'Distinguir lo que depende de ti, usar bien el tiempo y forjar el carácter con pequeños actos repetidos.',
    quote: 'No es que tengamos poco tiempo, sino que perdemos mucho.',
    author: 'Séneca',
  },
  {
    numeral: 'II',
    title: 'Apostólica',
    subtitle: 'El trabajo ofrecido',
    text: 'Cada tarea, por pequeña que sea, puede ser ofrenda. El trabajo bien hecho es también oración.',
    quote: 'Todo lo que hagáis, hacedlo de corazón, como para el Señor.',
    author: 'San Pablo · Colosenses 3, 23',
  },
  {
    numeral: 'III',
    title: 'Filosófica',
    subtitle: 'El orden del alma',
    text: 'Una vida examinada y ordenada hacia su fin: la verdad, el bien y, al final de todo, Dios.',
    quote: 'Nos hiciste, Señor, para ti, y nuestro corazón está inquieto hasta que descanse en ti.',
    author: 'San Agustín · Confesiones',
  },
]

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: CalendarRange, title: 'Plan semanal por roles', text: 'Organiza tu semana según tus roles —familia, trabajo, fe— y pon primero lo importante.' },
  { icon: Gauge, title: 'Rendimiento y equilibrio', text: 'Mide cuánto avanzas en cada rol y descubre cuál necesita más de ti esta semana.' },
  { icon: Flame, title: 'Hábitos y rachas', text: 'Construye virtudes con constancia diaria: oración, lectura, ejercicio, estudio.' },
  { icon: Target, title: 'Metas con pasos', text: 'Metas anuales, mensuales y semanales divididas en pasos concretos y medibles.' },
  { icon: Grid2x2, title: 'Matriz Eisenhower', text: 'Separa lo urgente de lo importante y deja de vivir apagando incendios.' },
  { icon: Coins, title: 'Finanzas con prudencia', text: 'Ingresos, gastos y presupuesto: administra bien lo que se te ha confiado.' },
  { icon: BookOpen, title: 'Evangelio y oración', text: 'La Palabra del día y un espacio de oración para empezar cada jornada en Dios.' },
  { icon: Sunrise, title: 'Ritual matutino', text: 'Una rutina breve para ordenar la mente y el corazón antes de comenzar.' },
  { icon: Moon, title: 'Sueño y energía', text: 'Descansa bien para servir mejor: registra tu sueño y cuida tu energía.' },
]

const HORARIUM = [
  { hour: 'Laudes', time: 'Al alba', text: 'Evangelio del día, oración y ritual matutino.' },
  { hour: 'Labora', time: 'Mañana', text: 'Trabajo profundo en lo importante, no en lo urgente.' },
  { hour: 'Angelus', time: 'Mediodía', text: 'Una pausa para volver a Dios y revisar el rumbo.' },
  { hour: 'Vísperas', time: 'Tarde', text: 'Revisión de hábitos, metas y rendimiento por rol.' },
  { hour: 'Completas', time: 'Noche', text: 'Examen, gratitud y descanso para el día siguiente.' },
]

const FAQ = [
  {
    q: '¿Necesito ser católico para usarla?',
    a: 'No. Las herramientas de productividad sirven a cualquiera. Pero la app está pensada desde la tradición católica, y eso se nota en su contenido y en su forma de entender el trabajo.',
  },
  {
    q: '¿Puedo cancelar cuando quiera?',
    a: 'Sí. Sin permanencia ni letra pequeña. Si cancelas, conservas el plan gratuito y tus datos.',
  },
  {
    q: '¿Funciona en el celular?',
    a: 'Sí. Funciona en el navegador de cualquier dispositivo y pronto estará en Google Play.',
  },
  {
    q: '¿Por qué cobran si es una app católica?',
    a: 'Para poder sostenerla sin anuncios ni venta de datos. Mantenemos precios modestos y, si alguien no puede pagar, buscamos la forma de que no se quede fuera.',
  },
]

/** Cruz latina dentro de un círculo con rayos finos, en trazo dorado. */
function CrossEmblem({ className }: { className?: string }) {
  const rays = Array.from({ length: 24 }, (_, i) => i * 15)
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" aria-hidden>
      <circle cx="100" cy="100" r="96" strokeWidth="0.6" />
      <circle cx="100" cy="100" r="78" strokeWidth="0.4" />
      {rays.map((deg) => (
        <line key={deg} x1="100" y1="10" x2="100" y2="20" strokeWidth="0.6" transform={`rotate(${deg} 100 100)`} />
      ))}
      <path d="M100 38V162M68 76H132" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="100" cy="76" r="9" strokeWidth="0.8" />
    </svg>
  )
}

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <p className="roman-caps text-xs text-gold">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{title}</h2>
      <div className="laurel-rule mx-auto mt-5 max-w-[10rem]" aria-hidden>
        <span className="text-[10px]">◆</span>
      </div>
      {children && <p className="mt-5 text-lg leading-8 text-muted">{children}</p>}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Navegación */}
      <header className="absolute inset-x-0 top-0 z-20">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-[#f0e8d8]">
          <Link href="/landing" className="roman-caps text-sm tracking-[0.3em]">
            Ora et Labora
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <a href="#pilares" className="hidden text-[#f0e8d8]/75 hover:text-[#f0e8d8] sm:inline">Filosofía</a>
            <a href="#herramientas" className="hidden text-[#f0e8d8]/75 hover:text-[#f0e8d8] sm:inline">Herramientas</a>
            <a href="#planes" className="hidden text-[#f0e8d8]/75 hover:text-[#f0e8d8] sm:inline">Planes</a>
            <Link href="/" className="rounded-full border border-[#c8a058]/60 px-4 py-1.5 text-[#e9cf98] transition-colors hover:bg-[#c8a058]/15">
              Entrar
            </Link>
          </div>
        </nav>
      </header>

      {/* Portada */}
      <section className="relative isolate overflow-hidden bg-[#14110e] text-[#f0e8d8]">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 50% 38%, rgba(200,160,88,0.20), transparent 70%), radial-gradient(ellipse 80% 60% at 50% 120%, rgba(150,48,34,0.35), transparent 70%)',
          }}
          aria-hidden
        />
        <CrossEmblem className="absolute left-1/2 top-1/2 -z-10 w-[min(90vw,640px)] -translate-x-1/2 -translate-y-1/2 text-[#c8a058]/[0.13]" />

        <div className="mx-auto flex min-h-[92vh] max-w-4xl flex-col items-center justify-center px-6 pb-24 pt-32 text-center">
          <p className="roman-caps text-xs text-[#c8a058]">Regula vitae · Una regla de vida</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-[0.08em] sm:text-7xl">
            ORA <span className="font-sans text-[0.8em] font-normal italic tracking-normal text-[#e9cf98]">et</span> LABORA
          </h1>
          <div className="laurel-rule mx-auto mt-8 w-48 text-[#c8a058]" aria-hidden>
            <span className="text-[10px]">✦</span>
          </div>
          <p className="mt-8 max-w-2xl text-xl leading-9 text-[#f0e8d8]/85 sm:text-2xl sm:leading-10">
            La disciplina de los estoicos y la fe de los apóstoles, reunidas en una sola herramienta para ordenar tu semana, tus
            hábitos y tu alma.
          </p>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="rounded-md bg-[#c8a058] px-8 py-3.5 text-base font-medium text-[#1e160c] shadow-lg transition-colors hover:bg-[#d8b46c]">
              Comenzar gratis
            </Link>
            <a href="#planes" className="rounded-md border border-[#f0e8d8]/25 px-8 py-3.5 text-base text-[#f0e8d8] transition-colors hover:bg-white/5">
              Ver planes
            </a>
          </div>
          <p className="mt-16 text-sm italic text-[#f0e8d8]/55">
            «Ut in omnibus glorificetur Deus» — Para que en todo sea Dios glorificado. <span className="not-italic">Regla de San Benito, 57</span>
          </p>
        </div>
        <div className="meander opacity-60" aria-hidden />
      </section>

      {/* Pilares */}
      <section id="pilares" className="scroll-mt-8 px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Tres tradiciones" title="Una vida ordenada hacia lo alto">
            Hace quince siglos, San Benito resumió la vida cristiana en dos palabras: reza y trabaja. Nosotros las unimos a la
            sabiduría de los antiguos para el católico de hoy.
          </SectionHeading>

          <div className="grid gap-8 md:grid-cols-3">
            {PILLARS.map((p) => (
              <article key={p.title} className="card flex flex-col p-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 font-display text-xl text-gold">
                  {p.numeral}
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-[0.12em] uppercase">{p.title}</h3>
                <p className="mt-1 text-sm italic text-gold">{p.subtitle}</p>
                <p className="mt-4 flex-1 leading-7 text-muted">{p.text}</p>
                <blockquote className="mt-6 border-t border-gold/30 pt-6">
                  <p className="text-lg italic leading-7">«{p.quote}»</p>
                  <footer className="roman-caps mt-3 text-[10px] text-subtle">{p.author}</footer>
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Herramientas */}
      <section id="herramientas" className="scroll-mt-8 border-y bg-surface/60 px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Instrumenta" title="Herramientas para cada día">
            Todo lo que necesitas para planificar, medir y perseverar, sin perder de vista para qué lo haces.
          </SectionHeading>

          <div className="grid gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-surface p-8">
                <Icon size={22} className="text-primary" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 leading-7 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Horario */}
      <section className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Horarium" title="Un día al ritmo de los monjes">
            La tradición benedictina ordena el día entre la oración y el trabajo. Ora et Labora te acompaña en cada momento.
          </SectionHeading>

          <ol className="relative grid gap-10 md:grid-cols-5 md:gap-6">
            <span className="absolute left-0 right-0 top-[11px] hidden h-px bg-gold/40 md:block" aria-hidden />
            {HORARIUM.map((h) => (
              <li key={h.hour} className="relative flex gap-5 md:block md:text-center">
                <span className="relative z-10 mt-1 block h-[22px] w-[22px] shrink-0 rotate-45 border border-gold bg-background md:mx-auto md:mt-0" aria-hidden />
                <div>
                  <p className="roman-caps mt-0 text-sm text-primary md:mt-5">{h.hour}</p>
                  <p className="text-xs italic text-subtle">{h.time}</p>
                  <p className="mt-2 leading-7 text-muted">{h.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cita */}
      <section className="bg-[#14110e] px-6 py-24 text-center text-[#f0e8d8]">
        <div className="mx-auto max-w-3xl">
          <CrossEmblem className="mx-auto h-14 w-14 text-[#c8a058]" />
          <p className="mt-8 font-sans text-2xl italic leading-relaxed sm:text-3xl">
            «Haz lo que debes, y haz bien lo que haces.»
          </p>
          <p className="roman-caps mt-6 text-xs text-[#c8a058]">Age quod agis · Máxima latina</p>
        </div>
      </section>

      {/* Planes */}
      <section id="planes" className="scroll-mt-8 px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Planes" title="Un precio modesto para una vida ordenada">
            Empieza gratis. Si la regla te ayuda, sostén el proyecto con menos de lo que cuesta un café al mes.
          </SectionHeading>
          <Pricing />
        </div>
      </section>

      {/* Preguntas */}
      <section className="border-t bg-surface/60 px-6 py-24">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="Quaestiones" title="Preguntas frecuentes" />
          <div className="divide-y rounded-md border bg-surface">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                  {f.q}
                  <span className="text-gold transition-transform group-open:rotate-45" aria-hidden>
                    ✛
                  </span>
                </summary>
                <p className="mt-3 leading-7 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Llamado final */}
      <section className="relative isolate overflow-hidden bg-[#14110e] px-6 py-28 text-center text-[#f0e8d8]">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: 'radial-gradient(ellipse 50% 70% at 50% 100%, rgba(200,160,88,0.18), transparent 70%)' }}
          aria-hidden
        />
        <h2 className="text-3xl font-semibold tracking-[0.06em] sm:text-5xl">Comienza hoy tu regla de vida</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[#f0e8d8]/80">
          Una semana ordenada, un alma en paz. Gratis para empezar, sin tarjeta.
        </p>
        <Link
          href="/"
          className="mt-10 inline-block rounded-md bg-[#c8a058] px-10 py-4 text-base font-medium text-[#1e160c] shadow-lg transition-colors hover:bg-[#d8b46c]"
        >
          Comenzar gratis
        </Link>
      </section>

      <footer className="bg-[#0e0c0a] px-6 py-10 text-[#f0e8d8]/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm sm:flex-row">
          <p className="roman-caps text-xs tracking-[0.3em] text-[#f0e8d8]/80">Ora et Labora</p>
          <p className="italic">Ad maiorem Dei gloriam</p>
          <p>© {new Date().getFullYear()} Ora et Labora</p>
        </div>
      </footer>
    </div>
  )
}
