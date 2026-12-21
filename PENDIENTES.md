# Pendientes — Ora et Labora

Lista de trabajo para convertir la app en un producto con suscripción para católicos (web + Google Play).

## 🚧 Bloqueantes antes de cobrar

- [x] **Contenido con licencia.** Se quitó la API de Hozana. Ahora todo el contenido es propio o de dominio público:
  - Evangelio del día: un capítulo de los Evangelios por día con la Reina-Valera 1909 (`lib/gospels.json`, generado con `scripts/build-gospels.mjs`).
  - Espíritu Santo y María: una oración tradicional por día de la semana + un pasaje del Evangelio (`lib/devotions.ts`).
  - Oración: intenciones fijas por día (lunes enfermos, martes difuntos, miércoles vocaciones, jueves sacerdotes, viernes conversión, sábado familias, domingo la Iglesia).
  - [ ] Más adelante: pasar a una traducción católica (Torres Amat, de dominio público, si se consigue en formato digital limpio) y seguir el leccionario litúrgico real.
- [ ] **Cuentas y sincronización.** Los datos viven solo en `localStorage` (`lib/store.ts`). Pasar a Supabase Auth + tablas por usuario (con RLS) para que no se pierdan al cambiar de dispositivo.
- [x] **Nombre y marca católica.** Renombrada de "Séneca" a "Ora et Labora" (lema: *Ut in omnibus glorificetur Deus*).
  - [ ] Revisar el resto de la identidad: las máximas estoicas de `lib/stoic.ts` (cambiar por frases de santos y Padres de la Iglesia), la paleta grecorromana, el logo y el favicon.
  - [ ] Comprobar que el dominio y el nombre en Play Store estén disponibles.

## 💳 Monetización

- [ ] Definir el modelo freemium: qué es gratis y qué es Premium.
- [ ] Cobro en la web con Stripe o Mercado Pago, para validar sin la comisión de Google.
- [ ] Precios por país (LatAm ~US$2.99–3.99/mes, ~$19.99–29.99/año; EE.UU./España ~$5.99–6.99/mes, ~$39.99–49.99/año). Prueba gratis de 7 días.
- [ ] Plan grupal para parroquias, colegios y movimientos.

## 📱 Distribución

- [ ] Convertir en PWA y empaquetar como TWA para Google Play. iOS después.
- [ ] Páginas legales: términos, política de privacidad, cancelación de suscripción.
- [ ] Plan de contenido en redes que lleve a la app.

## ✨ Funciones inspiradas en Hallow (opcionales)

> **Posicionamiento:** Ora et Labora es una app católica de **productividad**, no una app de oración como Hallow. Estas ideas solo entran si refuerzan la organización de la vida (hábitos, metas, agenda); el audio y el contenido devocional extenso quedan fuera del foco.

- [ ] Rosario guiado interactivo (misterios del día, cuentas que avanzan).
- [ ] Audio: oraciones y meditaciones guiadas, Rosario en audio.
- [ ] Desafíos / retos de oración por temporada litúrgica (Adviento, Cuaresma "40 días", novenas).
- [ ] Novenas con recordatorio diario de 9 días.
- [ ] Calendario litúrgico: color del tiempo, santo del día, solemnidades y fiestas de precepto.
- [ ] Lectio Divina guiada en 4 pasos sobre el Evangelio del día.
- [ ] Examen de conciencia diario (método ignaciano) y preparación para la Confesión.
- [ ] Liturgia de las Horas (Laudes, Vísperas, Completas).
- [ ] Sección de sueño: oraciones nocturnas y Completas para dormir.
- [ ] Música sacra / gregoriano de fondo durante la oración.
- [ ] Comunidad: grupos de oración, rezar por intenciones de otros, rachas compartidas.
- [ ] Hábitos espirituales predefinidos (Misa, Rosario, Ángelus, lectura) conectados con el tracker.
- [ ] Recordatorios del Ángelus (12:00) y Coronilla de la Misericordia (15:00).
- [ ] Diario espiritual / propósitos con IA basada en fuentes católicas (opcional, más adelante).
