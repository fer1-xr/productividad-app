// Digital Asset Links: prueba ante Android que la app com.oraetlabora.app y este sitio son del mismo dueño,
// para que la app de Google Play abra la web a pantalla completa (sin barra del navegador).
// Se sirve en /.well-known/assetlinks.json (ver next.config.js).
// Huellas SHA-256: la clave de subida y, cuando Google Play la muestre, la clave de firma de apps de Google
// (Play Console → Configuración → Integridad de la app → Firma de apps).
const FINGERPRINTS = [
  // Clave de subida (upload-keystore.jks)
  '0A:78:9C:75:4F:0D:8B:17:8B:CA:9F:7A:90:42:5C:49:30:A4:4D:C8:DC:58:03:B3:E1:FD:69:18:09:A5:94:3D',
  ...(process.env.ANDROID_SHA256_FINGERPRINTS ?? '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean),
]

export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: 'com.oraetlabora.app', sha256_cert_fingerprints: FINGERPRINTS },
    },
  ])
}
