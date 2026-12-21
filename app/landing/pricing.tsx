'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type Billing = 'monthly' | 'yearly'

interface Plan {
  name: string
  latin: string
  description: string
  monthly: number
  yearly: number
  features: string[]
  cta: string
  featured?: boolean
}

const PLANS: Plan[] = [
  {
    name: 'Catecúmeno',
    latin: 'Initium',
    description: 'Para dar los primeros pasos en una vida ordenada.',
    monthly: 0,
    yearly: 0,
    features: [
      'Hasta 5 hábitos con rachas',
      'Plan semanal con 3 roles',
      'Evangelio del día y oración',
      'Ritual matutino',
      'Notas y frases',
    ],
    cta: 'Comenzar gratis',
  },
  {
    name: 'Discípulo',
    latin: 'Disciplina',
    description: 'La regla de vida completa, para orar y trabajar con propósito.',
    monthly: 2.99,
    yearly: 24.99,
    features: [
      'Todo lo de Catecúmeno, sin límites',
      'Rendimiento y equilibrio por rol',
      'Metas anuales, mensuales y semanales',
      'Matriz Eisenhower',
      'Finanzas y presupuesto',
      'Sueño, energía y rueda de la vida',
      'Tus datos en todos tus dispositivos',
    ],
    cta: 'Elegir Discípulo',
    featured: true,
  },
  {
    name: 'Familia',
    latin: 'Ecclesia domestica',
    description: 'Para que el hogar entero camine con la misma regla.',
    monthly: 4.99,
    yearly: 39.99,
    features: [
      'Todo lo de Discípulo',
      'Hasta 5 personas',
      'Intenciones de oración compartidas',
      'Metas familiares',
      'Un solo pago para toda la casa',
    ],
    cta: 'Elegir Familia',
  },
]

function price(n: number) {
  return n === 0 ? '0' : n.toFixed(2)
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>('monthly')

  return (
    <div>
      <div className="mb-12 flex justify-center">
        <div role="radiogroup" aria-label="Periodo de pago" className="inline-flex rounded-full border border-gold/40 bg-surface p-1 shadow-card">
          {(
            [
              ['monthly', 'Mensual'],
              ['yearly', 'Anual · ahorra 30 %'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              role="radio"
              aria-checked={billing === value}
              onClick={() => setBilling(value)}
              className={cn(
                'rounded-full px-5 py-2 text-sm transition-colors',
                billing === value ? 'bg-primary text-primary-foreground shadow-card' : 'text-muted hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
        {PLANS.map((plan) => {
          const amount = billing === 'monthly' ? plan.monthly : plan.yearly
          const perMonth = billing === 'yearly' && plan.yearly > 0 ? plan.yearly / 12 : null
          return (
            <article
              key={plan.name}
              className={cn(
                'relative flex flex-col rounded-md border bg-surface p-8 shadow-card',
                plan.featured && 'border-gold/70 ring-1 ring-gold/40 lg:-my-4 lg:py-12',
              )}
            >
              {plan.featured && (
                <span className="roman-caps absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1 text-[10px] text-primary-foreground">
                  El más elegido
                </span>
              )}
              <p className="text-sm italic text-gold">{plan.latin}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold tracking-wide">{plan.name}</h3>
              <p className="mt-2 min-h-[3rem] text-sm leading-6 text-muted">{plan.description}</p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-lg text-subtle">US$</span>
                <span className="tabular font-display text-5xl font-semibold">{price(amount)}</span>
                <span className="text-sm text-subtle">{amount === 0 ? 'para siempre' : billing === 'monthly' ? '/ mes' : '/ año'}</span>
              </div>
              <p className="mt-1 h-5 text-xs text-subtle">
                {perMonth !== null && `Equivale a US$${perMonth.toFixed(2)} al mes`}
                {billing === 'monthly' && amount > 0 && 'Cancela cuando quieras'}
              </p>

              <div className="laurel-rule my-6" aria-hidden>
                <span className="text-[10px]">◆</span>
              </div>

              <ul className="flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/"
                className={cn('mt-8 w-full py-3', plan.featured ? 'btn-primary' : 'btn-secondary')}
              >
                {plan.cta}
              </Link>
            </article>
          )
        })}
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-6 text-muted">
        Precios en dólares estadounidenses. Si el precio es un obstáculo para ti o tu comunidad, escríbenos:
        nadie debería quedarse fuera por dinero.
      </p>
    </div>
  )
}
