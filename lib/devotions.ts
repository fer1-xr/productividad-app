/* Oraciones tradicionales de la Iglesia y textos propios de la app. Las citas bíblicas se toman de la
   Reina-Valera 1909 (dominio público) al armar cada lectura. Este archivo no importa la Biblia para
   poder usarse también en el cliente. */

export interface Prayer {
  id: string
  title: string
  /** Párrafos separados por una línea en blanco; los saltos simples se respetan */
  text: string
  scripture: { book: 'MAT' | 'MRK' | 'LUK' | 'JHN'; chapter: number; from: number; to: number }
}

/** Una oración por día de la semana (índice 0 = domingo). */
export const SPIRIT_PRAYERS: Prayer[] = [
  {
    id: 'secuencia',
    title: 'Secuencia de Pentecostés',
    text: `Ven, Espíritu Santo,
y envía desde el cielo
un rayo de tu luz.

Ven, padre de los pobres;
ven, dador de las gracias;
ven, luz de los corazones.

Consolador óptimo,
dulce huésped del alma,
dulce refrigerio.
Descanso en el trabajo,
frescura en el ardor,
consuelo en el llanto.

Oh luz santísima,
llena lo más íntimo
del corazón de tus fieles.
Sin tu ayuda
nada hay en el hombre,
nada que sea inocente.

Lava lo que está manchado,
riega lo que está seco,
sana lo que está herido.
Doblega lo que es rígido,
calienta lo que está frío,
endereza lo que está extraviado.

Concede a tus fieles,
que en ti confían,
tus siete sagrados dones.
Dales el mérito de la virtud,
dales el puerto de la salvación,
dales el gozo eterno.
Amén.`,
    scripture: { book: 'JHN', chapter: 20, from: 19, to: 23 },
  },
  {
    id: 'ven-espiritu-santo',
    title: 'Ven, Espíritu Santo',
    text: `Ven, Espíritu Santo,
llena los corazones de tus fieles
y enciende en ellos el fuego de tu amor.

Envía tu Espíritu y todo será creado,
y renovarás la faz de la tierra.

Oremos. Oh Dios, que has iluminado los corazones de tus hijos con la luz del Espíritu Santo: concédenos, por este mismo Espíritu, saborear el bien y gozar siempre de su consuelo. Por Cristo nuestro Señor.
Amén.`,
    scripture: { book: 'JHN', chapter: 14, from: 15, to: 17 },
  },
  {
    id: 'veni-creator',
    title: 'Ven, Espíritu Creador',
    text: `Ven, Espíritu Creador,
visita las almas de los tuyos
y llena de gracia celestial
los corazones que tú creaste.

Tú eres llamado Consolador,
don del Dios altísimo,
fuente viva, fuego, caridad
y unción del alma.

Tú, con tus siete dones,
eres el dedo de la diestra del Padre;
tú, el prometido por el Padre,
pones en nuestros labios la palabra.

Enciende tu luz en nuestros sentidos,
infunde tu amor en nuestros corazones
y fortalece con tu fuerza constante
la debilidad de nuestro cuerpo.

Aleja de nosotros al enemigo,
danos pronto la paz;
que, guiados por ti,
evitemos todo mal.

Por ti conozcamos al Padre
y también al Hijo,
y en ti, Espíritu de ambos,
creamos en todo tiempo.

Gloria a Dios Padre,
y al Hijo, que resucitó de entre los muertos,
y al Espíritu Consolador,
por los siglos de los siglos.
Amén.`,
    scripture: { book: 'JHN', chapter: 14, from: 25, to: 27 },
  },
  {
    id: 'san-agustin',
    title: 'Oración de san Agustín al Espíritu Santo',
    text: `Respira en mí, oh Espíritu Santo,
para que mis pensamientos sean santos.

Actúa en mí, oh Espíritu Santo,
para que mis obras sean santas.

Atrae mi corazón, oh Espíritu Santo,
para que solo ame lo que es santo.

Fortaléceme, oh Espíritu Santo,
para que defienda todo lo que es santo.

Guárdame, oh Espíritu Santo,
para que nunca pierda lo que es santo.
Amén.`,
    scripture: { book: 'JHN', chapter: 16, from: 12, to: 15 },
  },
  {
    id: 'secreto-santidad',
    title: 'El secreto de la santidad (cardenal Mercier)',
    text: `Oh Espíritu Santo, alma de mi alma, te adoro.
Ilumíname, guíame, fortaléceme, consuélame.
Dime lo que debo hacer; dame tus órdenes.

Te prometo someterme a todo lo que quieras de mí
y aceptar todo lo que permitas que me suceda.
Hazme solamente conocer tu voluntad.
Amén.`,
    scripture: { book: 'LUK', chapter: 11, from: 9, to: 13 },
  },
  {
    id: 'siete-dones',
    title: 'Oración para pedir los siete dones',
    text: `Espíritu Santo, dame el don de sabiduría, para gustar las cosas de Dios y ordenar mi vida según su voluntad.

Dame el don de entendimiento, para comprender la fe; el don de consejo, para elegir bien en lo que hoy tengo que decidir; y el don de fortaleza, para no rendirme ante el cansancio ni el miedo.

Dame el don de ciencia, para ver la mano de Dios en las cosas de cada día; el don de piedad, para tratar a Dios como Padre y a los demás como hermanos; y el don de temor de Dios, para no apartarme nunca de Él.

Que mi trabajo de hoy sea oración, y mi oración me dé fuerzas para trabajar.
Amén.`,
    scripture: { book: 'LUK', chapter: 4, from: 16, to: 21 },
  },
  {
    id: 'docilidad',
    title: 'Oración para ser dócil al Espíritu',
    text: `Espíritu Santo, te entrego este día: mis planes, mis tareas y mis preocupaciones.

Enséñame a escuchar tu voz en el silencio, a reconocer tus inspiraciones y a seguirlas con prontitud. Que no te contriste con mi pereza ni con mi impaciencia.

Haz de mí un instrumento dócil en tus manos, para que en todo lo que haga sea glorificado Dios.
Amén.`,
    scripture: { book: 'JHN', chapter: 3, from: 5, to: 8 },
  },
]

/** Una oración mariana por día de la semana (índice 0 = domingo). */
export const MARY_PRAYERS: Prayer[] = [
  {
    id: 'bendita-sea-tu-pureza',
    title: 'Bendita sea tu pureza',
    text: `Bendita sea tu pureza
y eternamente lo sea,
pues todo un Dios se recrea
en tan graciosa belleza.

A ti, celestial Princesa,
Virgen sagrada María,
te ofrezco en este día
alma, vida y corazón.
Mírame con compasión,
no me dejes, Madre mía.
Amén.`,
    scripture: { book: 'LUK', chapter: 2, from: 15, to: 19 },
  },
  {
    id: 'ave-maria',
    title: 'Ave María',
    text: `Dios te salve, María, llena eres de gracia;
el Señor es contigo.
Bendita tú eres entre todas las mujeres,
y bendito es el fruto de tu vientre, Jesús.

Santa María, Madre de Dios,
ruega por nosotros, pecadores,
ahora y en la hora de nuestra muerte.
Amén.`,
    scripture: { book: 'LUK', chapter: 1, from: 26, to: 38 },
  },
  {
    id: 'angelus',
    title: 'El Ángelus',
    text: `El ángel del Señor anunció a María.
— Y concibió por obra del Espíritu Santo.
Dios te salve, María…

He aquí la esclava del Señor.
— Hágase en mí según tu palabra.
Dios te salve, María…

Y el Verbo se hizo carne.
— Y habitó entre nosotros.
Dios te salve, María…

Ruega por nosotros, santa Madre de Dios.
— Para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo.

Oremos. Derrama, Señor, tu gracia en nuestros corazones, para que, habiendo conocido por el anuncio del ángel la encarnación de tu Hijo Jesucristo, lleguemos por su pasión y su cruz a la gloria de la resurrección. Por Cristo nuestro Señor.
Amén.`,
    scripture: { book: 'JHN', chapter: 1, from: 1, to: 14 },
  },
  {
    id: 'bajo-tu-amparo',
    title: 'Bajo tu amparo',
    text: `Bajo tu amparo nos acogemos,
santa Madre de Dios;
no desprecies las súplicas
que te dirigimos en nuestras necesidades,
antes bien, líbranos siempre de todo peligro,
oh Virgen gloriosa y bendita.
Amén.`,
    scripture: { book: 'JHN', chapter: 2, from: 1, to: 11 },
  },
  {
    id: 'acordaos',
    title: 'Acordaos',
    text: `Acordaos, oh piadosísima Virgen María, que jamás se ha oído decir que ninguno de los que han acudido a vuestra protección, implorando vuestra asistencia y reclamando vuestro socorro, haya sido abandonado de vos.

Animado con esta confianza, a vos también acudo, oh Madre, Virgen de las vírgenes, y aunque gimiendo bajo el peso de mis pecados, me atrevo a comparecer ante vuestra presencia soberana.

No desechéis, oh Madre de Dios, mis humildes súplicas; antes bien, escuchadlas y acogedlas benignamente.
Amén.`,
    scripture: { book: 'JHN', chapter: 19, from: 25, to: 27 },
  },
  {
    id: 'salve',
    title: 'La Salve',
    text: `Dios te salve, Reina y Madre de misericordia,
vida, dulzura y esperanza nuestra; Dios te salve.
A ti llamamos los desterrados hijos de Eva;
a ti suspiramos, gimiendo y llorando
en este valle de lágrimas.

Ea, pues, Señora, abogada nuestra,
vuelve a nosotros esos tus ojos misericordiosos;
y después de este destierro, muéstranos a Jesús,
fruto bendito de tu vientre.
¡Oh clementísima, oh piadosa, oh dulce Virgen María!

Ruega por nosotros, santa Madre de Dios,
para que seamos dignos de alcanzar
las promesas de nuestro Señor Jesucristo.
Amén.`,
    scripture: { book: 'LUK', chapter: 1, from: 39, to: 45 },
  },
  {
    id: 'consagracion',
    title: 'Oh Señora mía (consagración a la Virgen)',
    text: `¡Oh Señora mía! ¡Oh Madre mía!
Yo me ofrezco enteramente a ti,
y en prueba de mi filial afecto
te consagro en este día
mis ojos, mis oídos, mi lengua, mi corazón;
en una palabra, todo mi ser.

Ya que soy todo tuyo, oh Madre de bondad,
guárdame y defiéndeme
como cosa y posesión tuya.
Amén.`,
    scripture: { book: 'LUK', chapter: 1, from: 46, to: 55 },
  },
]

export interface DayIntentions {
  weekday: string
  theme: string
  intentions: [string, string, string]
}

/** Intenciones de oración fijas por día de la semana (índice 0 = domingo). */
export const WEEKLY_INTENTIONS: DayIntentions[] = [
  {
    weekday: 'Domingo',
    theme: 'Por la Iglesia y el mundo',
    intentions: [
      'Por la Iglesia: que sea fiel al Evangelio y anuncie a Cristo con alegría.',
      'Por la paz en el mundo, en especial en los países que sufren la guerra.',
      'Por quienes todavía no conocen a Dios o se han alejado de Él.',
    ],
  },
  {
    weekday: 'Lunes',
    theme: 'Por los enfermos',
    intentions: [
      'Por los enfermos de nuestra familia y de nuestros amigos: que el Señor les dé salud y fortaleza.',
      'Por los que están hospitalizados o viven su enfermedad en soledad.',
      'Por los médicos, enfermeros y todos los que cuidan a los enfermos.',
    ],
  },
  {
    weekday: 'Martes',
    theme: 'Por los fieles difuntos',
    intentions: [
      'Por nuestros familiares y amigos difuntos: que gocen de la luz eterna.',
      'Por las almas del purgatorio, en especial las más olvidadas.',
      'Por los que murieron hoy y por los que no tienen a nadie que rece por ellos.',
    ],
  },
  {
    weekday: 'Miércoles',
    theme: 'Por las vocaciones',
    intentions: [
      'Para que el Señor envíe obreros a su mies: sacerdotes santos y entregados.',
      'Por las vocaciones a la vida consagrada y por los religiosos que hoy perseveran.',
      'Por los jóvenes que disciernen su camino y por los matrimonios cristianos.',
    ],
  },
  {
    weekday: 'Jueves',
    theme: 'Por los sacerdotes',
    intentions: [
      'Por el Papa y los obispos: que el Espíritu Santo los guíe.',
      'Por los sacerdotes de nuestra parroquia y por todos los que nos acercan los sacramentos.',
      'Por los sacerdotes que atraviesan cansancio, soledad o dificultades.',
    ],
  },
  {
    weekday: 'Viernes',
    theme: 'Por la conversión de los pecadores',
    intentions: [
      'Por la conversión de los pecadores, empezando por mi propia conversión.',
      'Por los cristianos perseguidos a causa de su fe.',
      'Por los que sufren pobreza, injusticia o violencia.',
    ],
  },
  {
    weekday: 'Sábado',
    theme: 'Por las familias',
    intentions: [
      'Por nuestras familias: que la Virgen María las proteja y las una.',
      'Por los matrimonios en crisis y las familias divididas.',
      'Por los niños y los jóvenes, para que crezcan en la fe.',
    ],
  },
]
