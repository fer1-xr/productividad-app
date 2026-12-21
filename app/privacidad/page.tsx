import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Política de privacidad — Ora et Labora',
  description: 'Qué datos usa Ora et Labora y dónde se guardan.',
}

const UPDATED = '21 de diciembre de 2026'

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 font-serif leading-relaxed">
      <Link href="/" className="text-sm text-muted hover:text-foreground">
        ← Volver a la app
      </Link>
      <h1 className="mt-6 font-display text-3xl text-gold">Política de privacidad</h1>
      <p className="mt-2 text-sm text-muted">Última actualización: {UPDATED}</p>

      <section className="mt-8 space-y-4">
        <p>
          Ora et Labora es una app de organización personal y oración. Esta página explica qué información usa la app y
          qué hace con ella.
        </p>

        <h2 className="pt-4 font-display text-xl">Tus datos se quedan en tu dispositivo</h2>
        <p>
          Tus hábitos, metas, plan semanal, finanzas, notas, registros de sueño, oraciones y demás contenido que escribes
          se guardan solo en el almacenamiento local de tu dispositivo. No los enviamos a nuestros servidores, no creamos
          una cuenta a tu nombre y no los compartimos con nadie.
        </p>
        <p>
          Por eso, si desinstalas la app o borras los datos del navegador, esa información se pierde y no podemos
          recuperarla.
        </p>

        <h2 className="pt-4 font-display text-xl">Lo que no hacemos</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>No pedimos tu nombre, correo ni teléfono.</li>
          <li>No usamos publicidad ni rastreadores de terceros.</li>
          <li>No vendemos ni cedemos datos.</li>
          <li>No accedemos a tu ubicación, contactos, cámara ni micrófono.</li>
        </ul>

        <h2 className="pt-4 font-display text-xl">Notificaciones</h2>
        <p>
          Si activas los recordatorios, la app te pide permiso para mostrar notificaciones antes de cada bloque de tu plan
          semanal. Se generan en tu dispositivo y puedes desactivarlas cuando quieras desde la app o desde los ajustes del
          teléfono.
        </p>

        <h2 className="pt-4 font-display text-xl">Contenido diario</h2>
        <p>
          El Evangelio del día y otros textos espirituales se descargan de un servicio externo cuando abres esas secciones.
          Esas peticiones las hace nuestro servidor y no incluyen ningún dato tuyo.
        </p>

        <h2 className="pt-4 font-display text-xl">Menores de edad</h2>
        <p>La app no está dirigida a menores de 13 años y no recoge datos de ningún usuario.</p>

        <h2 className="pt-4 font-display text-xl">Cambios y contacto</h2>
        <p>
          Si esta política cambia, publicaremos la nueva versión en esta página con su fecha. Para cualquier consulta
          puedes escribirnos al correo de contacto que figura en la ficha de Ora et Labora en Google Play.
        </p>
      </section>
    </main>
  )
}
