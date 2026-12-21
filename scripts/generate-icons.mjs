// Genera los íconos PNG de la PWA y los recursos gráficos de Google Play a partir de public/icons/icon.svg.
// Uso: node scripts/generate-icons.mjs
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFile, mkdir } from 'node:fs/promises'

const svg = await readFile(new URL('../public/icons/icon.svg', import.meta.url), 'utf8')
const dataUri = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })

async function shot(file, width, height, html) {
  await page.setViewportSize({ width, height })
  await page.setContent(`<html><body style="margin:0">${html}</body></html>`, { waitUntil: 'load' })
  await page.screenshot({ path: file, omitBackground: false })
}

const icon = (size) => `<img src="${dataUri}" width="${size}" height="${size}" style="display:block">`

for (const size of [192, 512]) await shot(`public/icons/icon-${size}.png`, size, size, icon(size))
await shot('public/icons/apple-touch-icon.png', 180, 180, icon(180))
// Maskable: el ícono ya tiene fondo a sangre y la cruz cabe en la zona segura del 80 %.
await shot('public/icons/maskable-512.png', 512, 512, icon(512))

await mkdir('android/store', { recursive: true })
await shot('android/store/icon-512.png', 512, 512, icon(512))
await shot(
  'android/store/feature-graphic-1024x500.png',
  1024,
  500,
  `<div style="width:1024px;height:500px;display:flex;align-items:center;gap:48px;padding:0 80px;box-sizing:border-box;
     background:radial-gradient(ellipse at 20% 30%,#2a221a,#14110e 70%);font-family:Georgia,serif;color:#e8dcc4">
     <img src="${dataUri}" width="260" height="260" style="border-radius:48px">
     <div>
       <div style="font-size:58px;letter-spacing:3px;white-space:nowrap;color:#e2c27e">ORA ET LABORA</div>
       <div style="font-size:30px;font-style:italic;margin-top:12px">Organiza tu vida con fe</div>
       <div style="font-size:22px;margin-top:20px;opacity:.75">Plan semanal · Hábitos · Metas · Oración diaria</div>
     </div>
   </div>`,
)

await browser.close()
console.log('Íconos generados')
