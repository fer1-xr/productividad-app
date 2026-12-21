/** Nombre y lema de la app. */
export const APP_NAME = 'Ora et Labora'
export const APP_MOTTO = 'Ut in omnibus glorificetur Deus'
export const APP_MOTTO_ES = 'Para que en todo sea Dios glorificado'

export interface Maxim {
  latin?: string
  text: string
  author: string
  work?: string
}

/** Máximas de filósofos griegos y romanos; rota una por día. */
export const MAXIMS: Maxim[] = [
  { latin: 'Omnia, Lucili, aliena sunt, tempus tantum nostrum est.', text: 'Todo, Lucilio, nos es ajeno; solo el tiempo es nuestro.', author: 'Séneca', work: 'Cartas a Lucilio, I' },
  { text: 'No es que tengamos poco tiempo, sino que perdemos mucho.', author: 'Séneca', work: 'De la brevedad de la vida' },
  { latin: 'Dum differtur vita transcurrit.', text: 'Mientras se aplaza, la vida pasa.', author: 'Séneca', work: 'Cartas a Lucilio, I' },
  { text: 'La suerte es lo que sucede cuando la preparación se encuentra con la oportunidad.', author: 'Séneca' },
  { text: 'Tienes poder sobre tu mente, no sobre los acontecimientos. Date cuenta de esto y encontrarás la fuerza.', author: 'Marco Aurelio', work: 'Meditaciones' },
  { text: 'Cuando te levantes por la mañana, piensa en el privilegio de vivir: respirar, pensar, disfrutar, amar.', author: 'Marco Aurelio', work: 'Meditaciones' },
  { text: 'Lo que se interpone en el camino se convierte en el camino.', author: 'Marco Aurelio', work: 'Meditaciones, V' },
  { text: 'No pierdas más tiempo discutiendo qué es un hombre bueno. Sé uno.', author: 'Marco Aurelio', work: 'Meditaciones, X' },
  { text: 'No son las cosas las que nos perturban, sino nuestras opiniones sobre ellas.', author: 'Epicteto', work: 'Enquiridión' },
  { text: 'Primero dite a ti mismo qué quieres ser; luego haz lo que tengas que hacer.', author: 'Epicteto', work: 'Disertaciones' },
  { text: 'Somos lo que hacemos repetidamente. La excelencia no es un acto, sino un hábito.', author: 'Aristóteles (según Will Durant)' },
  { text: 'El principio es la mitad del todo.', author: 'Platón' },
  { text: 'Nadie se baña dos veces en el mismo río.', author: 'Heráclito' },
  { text: 'Una vida sin examen no merece ser vivida.', author: 'Sócrates', work: 'Apología' },
  { latin: 'Gutta cavat lapidem.', text: 'La gota horada la piedra.', author: 'Ovidio' },
  { latin: 'Carpe diem, quam minimum credula postero.', text: 'Aprovecha el día, confía lo menos posible en el mañana.', author: 'Horacio', work: 'Odas, I' },
  { text: 'Si tienes un jardín y una biblioteca, tienes todo lo que necesitas.', author: 'Cicerón' },
  { text: 'No hay viento favorable para quien no sabe a qué puerto se dirige.', author: 'Séneca', work: 'Cartas a Lucilio, LXXI' },
  { text: 'La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.', author: 'Epicteto' },
  { text: 'El que es feliz hace felices a los demás.', author: 'Epicuro' },
]

export function maximOfDay(date: Date = new Date()): Maxim {
  const start = new Date(date.getFullYear(), 0, 0)
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000)
  return MAXIMS[day % MAXIMS.length]
}

/** Saludo en latín con traducción. */
export function latinGreeting(date: Date = new Date()) {
  const h = date.getHours()
  if (h < 12) return { latin: 'Salve', es: 'Buenos días' }
  if (h < 19) return { latin: 'Ave', es: 'Buenas tardes' }
  return { latin: 'Bona nox', es: 'Buenas noches' }
}

/** Número romano (1–3999). */
export function toRoman(n: number) {
  const map: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let out = ''
  for (const [v, s] of map) while (n >= v) { out += s; n -= v }
  return out
}
