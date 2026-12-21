# Publicar Ora et Labora en Google Play

La app de Android es una **Trusted Web Activity (TWA)**: un envoltorio nativo que abre la web
`https://productividad-app-mk85.vercel.app` a pantalla completa, sin barra del navegador. Cada cambio que
publiques en la web llega a la app sin subir una versión nueva a Play.

- Paquete: `com.oraetlabora.app` (no se puede cambiar después de publicar)
- Versión: 1.0.0 (código 1)
- SDK mínimo 24 (Android 7), objetivo 36

## Archivos

| Archivo | Para qué |
| --- | --- |
| `release/ora-et-labora-1.0.0.aab` | El paquete que se sube a Google Play |
| `release/ora-et-labora-1.0.0-prueba.apk` | Para instalar a mano en tu teléfono y probar |
| `keys/upload-keystore.jks` + `keys/password.txt` | Clave de subida. **Guárdala fuera del repositorio** (gestor de contraseñas o Drive privado). Sin ella no puedes subir actualizaciones del envoltorio |
| `store/icon-512.png` | Ícono de la ficha |
| `store/feature-graphic-1024x500.png` | Gráfico destacado de la ficha |

`release/` y `keys/` no se suben a git (están en `.gitignore`).

## Pasos

1. **Cuenta de desarrollador.** Crea la cuenta en https://play.google.com/console (pago único de US$25 y
   verificación de identidad).
   - Las cuentas **personales** nuevas tienen que hacer una **prueba cerrada con al menos 12 testers durante
     14 días** antes de poder publicar en producción. Tus seguidores pueden ser esos testers.
2. **Crear la app**: nombre "Ora et Labora", idioma español, App, Gratis.
3. **Ficha de Play Store** (textos abajo): ícono, gráfico destacado y al menos 2 capturas del teléfono.
4. **Contenido de la app**:
   - Política de privacidad: `https://productividad-app-mk85.vercel.app/privacidad`
   - Anuncios: No.
   - Seguridad de los datos: la app **no recoge ni comparte datos** (todo vive en el dispositivo).
   - Clasificación de contenido: cuestionario (sin violencia ni contenido sensible).
   - Público objetivo: mayores de 13 años.
5. **Subir el AAB** en Pruebas → Prueba cerrada → Crear versión → `ora-et-labora-1.0.0.aab`.
   Acepta la **Firma de apps de Google Play**.
6. **Conectar la web con la app** (para que se abra sin barra del navegador):
   en Play Console → Configuración → Integridad de la app → Firma de apps, copia la huella **SHA-256 de la
   clave de firma de apps**. Agrégala en Vercel como variable de entorno de producción
   `ANDROID_SHA256_FINGERPRINTS` (varias separadas por coma) y vuelve a desplegar. Comprueba:
   `https://productividad-app-mk85.vercel.app/.well-known/assetlinks.json`
7. Tras los 14 días de prueba cerrada, pide el acceso a producción y publica.

## Textos para la ficha

**Nombre:** Ora et Labora

**Descripción breve (máx. 80):**
Organiza tu semana, tus hábitos y tus metas con Dios en el centro.

**Descripción completa:**
Ora et Labora es una regla de vida para el católico de hoy: la disciplina de los estoicos y la fe de los
apóstoles en una sola app.

• Plan semanal por roles, inspirado en Los 7 hábitos.
• Hábitos con rachas y metas con pasos y avance.
• Matriz de Eisenhower para decidir qué es urgente y qué es importante.
• Ritual matutino, rueda de la vida y registro de sueño y energía.
• Oración diaria, Evangelio del día y momentos con el Espíritu Santo y con María.
• Finanzas personales y notas.
• Modo claro y oscuro.

Tus datos se guardan solo en tu teléfono: sin cuentas, sin anuncios y sin rastreadores.

*Ut in omnibus glorificetur Deus* — para que en todo sea Dios glorificado.

**Categoría:** Productividad · **Etiquetas:** hábitos, planificación, oración

## Volver a compilar

Hace falta JDK 17+ y el Android SDK (plataforma 36). Para una versión nueva del envoltorio, sube
`appVersionCode` y `appVersionName` en `app/build.gradle` y `twa-manifest.json`, y luego:

```bash
cd android
./gradlew bundleRelease
jarsigner -keystore keys/upload-keystore.jks -sigalg SHA256withRSA -digestalg SHA-256 \
  app/build/outputs/bundle/release/app-release.aab upload
```

Los íconos se regeneran con `node scripts/generate-icons.mjs`.
