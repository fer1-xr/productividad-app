import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AppShell } from './components/app-shell'
import { ServiceWorkerRegister } from './components/sw-register'
import { themeInitScript } from '@/lib/theme'
import { Cinzel, EB_Garamond } from 'next/font/google'

const display = Cinzel({ subsets: ['latin'], variable: '--font-display' })
const serif = EB_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-serif' })

export const metadata: Metadata = {
  title: 'Ora et Labora — Ut in omnibus glorificetur Deus',
  description: 'Organiza tu vida con fe: oración diaria, hábitos, metas, finanzas y plan semanal',
  applicationName: 'Ora et Labora',
  appleWebApp: { capable: true, title: 'Ora et Labora', statusBarStyle: 'black-translucent' },
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: '/icons/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3eee2' },
    { media: '(prefers-color-scheme: dark)', color: '#14110e' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${display.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ServiceWorkerRegister />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
