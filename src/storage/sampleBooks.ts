import { Book } from '../types/book';

export const SAMPLE_BOOKS: Array<{
  book: Book;
  content: string; // Plain text or Markdown with chapters
}> = [
  {
    book: {
      id: 'sample-luma-guide',
      title: 'Guía de Inicio: Bienvenido a Luma Reader',
      author: 'Equipo Luma Reader',
      filename: 'guia-luma-reader.txt',
      format: 'txt',
      fileSize: 12400,
      addedAt: Date.now() - 1000 * 60 * 60 * 2,
      lastOpenedAt: Date.now() - 1000 * 60 * 10,
      progress: {
        bookId: 'sample-luma-guide',
        percentage: 15,
        chapter: 'Capítulo 1: Privacidad y filosofía',
        location: '0',
        updatedAt: Date.now() - 1000 * 60 * 10,
      },
      isFavorite: true,
      description: 'Aprende a sacar el máximo provecho a tu lector personal Luma Reader.',
    },
    content: `# Bienvenido a Luma Reader
Tu lector personal, minimalista y 100% privado.

## Capítulo 1: Privacidad y filosofía
Luma Reader fue diseñado desde cero pensando en una premisa fundamental: **tus libros son tuyos**.

A diferencia de otras plataformas, aquí:
- No necesitas registrarte ni crear una cuenta.
- Tus libros nunca se envían a ningún servidor en la nube.
- Toda la lectura, metadatos, marcadores y progreso se guardan directamente en el almacenamiento seguro de tu navegador (IndexedDB).
- Puedes usar la aplicación completamente sin conexión a internet (PWA).

## Capítulo 2: Formatos compatibles
Luma Reader te permite disfrutar de:
1. **EPUB**: Texto fluido y reajustable con ajuste de tipografías, márgenes, interlineado y temas.
2. **PDF**: Visualización fiel con zoom táctil, ajuste automático y navegación ágil.
3. **TXT y Markdown**: Documentos de texto con separación inteligente de capítulos y estimación de tiempo.

## Capítulo 3: Gestos y controles de lectura
Para una lectura inmersiva y sin distracciones:
- **Toca en el centro de la pantalla** para mostrar u ocultar la barra superior y el progreso.
- **Toca a la derecha** o desliza hacia la izquierda para avanzar de página.
- **Toca a la izquierda** o desliza hacia la derecha para retroceder.
- Pulsa el icono **Aa** para personalizar el tema (Claro, Sepia, Oscuro, Negro OLED), la tipografía (Serif, Sans, Mono) y el tamaño.

¡Disfruta de la lectura!`,
  },
  {
    book: {
      id: 'sample-el-principito',
      title: 'El Principito',
      author: 'Antoine de Saint-Exupéry',
      filename: 'el-principito.txt',
      format: 'txt',
      fileSize: 48500,
      addedAt: Date.now() - 1000 * 60 * 60 * 24,
      lastOpenedAt: Date.now() - 1000 * 60 * 60 * 5,
      progress: {
        bookId: 'sample-el-principito',
        percentage: 35,
        chapter: 'Capítulo II: La oveja y la caja',
        location: '1',
        updatedAt: Date.now() - 1000 * 60 * 60 * 5,
      },
      isFavorite: true,
      description: 'Una de las obras más hermosas y leídas de la literatura universal.',
    },
    content: `# El Principito
*Antoine de Saint-Exupéry*

## Capítulo I: El dibujo de la boa
Pido perdón a los niños por haber dedicado este libro a una persona grande. Tengo una seria razón para ello: esta persona grande es el mejor amigo que tengo en el mundo. Tengo otra razón, además: esta persona grande puede comprenderlo todo, hasta los libros para niños.

Cuando yo tenía seis años vi en un libro sobre la selva virgen que se titulaba "Historias vividas", una magnífica lámina. Representaba una serpiente boa que se tragaba a una fiera.

El libro decía: "Las serpientes boas tragan sus presas enteras, sin masticarlas. Luego no pueden moverse y duermen durante los seis meses que dura su digestión".

Reflexioné mucho entonces sobre las aventuras de la selva y, a mi vez, logré trazar con un lápiz de colores mi primer dibujo. Mi dibujo número 1 era así:

Enseñé mi obra de arte a las personas grandes y les pregunté si mi dibujo les daba miedo.
—¿Por qué habría de dar miedo un sombrero? —me respondieron.

Mi dibujo no representaba un sombrero. Representaba una serpiente boa que digería un elefante. Dibujé entonces el interior de la serpiente boa a fin de que las personas grandes pudieran comprender. Siempre estas personas tienen necesidad de explicaciones.

## Capítulo II: La oveja y la caja
Viví así, solo, sin nadie con quien hablar verdaderamente, hasta un día en que se me averió el motor en el desierto de Sahara, hace seis años. Algo se había roto en mi motor. Y como no llevaba conmigo ni mecánico ni pasajeros, me dispuse a realizar, solo, una difícil reparación. Era para mí una cuestión de vida o muerte: apenas me quedaba agua de beber para ocho días.

La primera noche me dormí sobre la arena, a mil millas de toda tierra habitada. Estaba más aislado que un náufrago en una balsa en medio del océano. Imaginaos, pues, mi sorpresa cuando, al romper el día, me despertó una extraña vocecita que decía:
—Por favor... ¡dibújame una oveja!
—¿Eh?
—Dibújame una oveja...

Me puse en pie de un salto, como herido por el rayo. Me froté los ojos. Miré bien. Y vi un hombrecito extraordinario que me examinaba con gravedad.

Cuando la sorpresa es demasiado grande, no nos atrevemos a desobedecer. Por absurdo que aquello me pareciese a mil millas de todos los lugares habitados y en peligro de muerte, saqué del bolsillo una hoja de papel y mi estilográfica. Pero recordé que yo había estudiado especialmente geografía, historia, cálculo y gramática, y le dije al hombrecito (con un poco de mal humor) que no sabía dibujar. Me respondió:
—No importa. Dibújame una oveja.

Como jamás había dibujado una oveja, rehíce para él uno de los dos únicos dibujos de que era capaz: el de la boa cerrada. Y quedé estupefacto cuando oí al hombrecito responder:
—¡No, no! Yo no quiero un elefante dentro de una boa. Una boa es muy peligrosa y un elefante es muy embarazoso. En mi tierra todo es pequeño. Lo que necesito es una oveja. Dibújame una oveja.

Entonces dibujé. Él miró atentamente y luego:
—¡No! Esta está ya muy enferma. Haz otra.
Volví a dibujar. Mi amigo sonrió dulcemente, con indulgencia:
—¿Ves?... Esto no es una oveja, es un carnero. Tiene cuernos...
Rehíce nuevamente mi dibujo. Pero fue rechazado como los anteriores:
—Esta es demasiado vieja. Quiero una oveja que viva mucho tiempo.

Entonces, perdiendo la paciencia, como tenía prisa por comenzar a desmontar el motor, garabateé este dibujo y le espeté:
—Esta es la caja. La oveja que quieres está adentro.

Y quedé verdaderamente sorprendido al ver iluminarse el rostro de mi joven juez:
—¡Es exactamente como la quería! ¿Crees que hará falta mucha hierba para esta oveja?
—¿Por qué?
—Porque en mi tierra todo es pequeño...
—Alcanzará ciertamente. Te he dado una oveja pequeñita.

Inclinó la cabeza sobre el dibujo:
—No tan pequeña... ¡Mira! Se ha quedado dormida...

Y fue así como conocí al principito.

## Capítulo III: El planeta de origen
Me costó mucho tiempo comprender de dónde venía. El principito, que me hacía muchas preguntas, jamás parecía oír las mías. Fueron palabras pronunciadas al azar las que, poco a poco, me revelaron todo.

Así, cuando vio por primera vez mi avión (no dibujaré mi avión porque es un dibujo demasiado complicado para mí), me preguntó:
—¿Qué es esa cosa?
—No es una cosa. Vuela. Es un avión. Es mi avión.
Y me sentía orgulloso haciéndole saber que volaba. Entonces exclamó:
—¡Cómo! ¿Has caído del cielo?
—Sí —le dije modestamente.
—¡Ah! ¡Eso es curioso!

Y el principito lanzó una graciosa carcajada que me irritó mucho. Me gusta que mis desgracias se tomen en serio. Luego añadió:
—¿De modo que tú también vienes del cielo? ¿De qué planeta eres?

Vislumbré de pronto una luz en el misterio de su presencia y le pregunté bruscamente:
—¿Vienes, pues, de otro planeta?

Pero no me respondió. Movía la cabeza suavemente mientras miraba el avión:
—Es verdad que, en esto, no puedes venir de muy lejos...
Y se hundió en un ensueño que duró largo tiempo.`,
  },
  {
    book: {
      id: 'sample-don-quijote',
      title: 'Don Quijote de la Mancha',
      author: 'Miguel de Cervantes Saavedra',
      filename: 'don-quijote.txt',
      format: 'txt',
      fileSize: 62100,
      addedAt: Date.now() - 1000 * 60 * 60 * 48,
      lastOpenedAt: undefined,
      progress: {
        bookId: 'sample-don-quijote',
        percentage: 0,
        chapter: 'Capítulo Primero',
        location: '0',
        updatedAt: Date.now() - 1000 * 60 * 60 * 48,
      },
      isFavorite: false,
      description: 'El hidalgo Don Quijote y sus legendarias aventuras por tierras de España.',
    },
    content: `# El Ingenioso Hidalgo Don Quijote de la Mancha
*Miguel de Cervantes Saavedra*

## Capítulo Primero
*Que trata de la condición y ejercicio del famoso y valiente hidalgo don Quijote de la Mancha.*

En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura los domingos, consumían las tres partes de su hacienda.

El resto della concluían sayo de velarte, calzas de velludo para las fiestas, con sus pantuflos de lo mesmo, y los días de entresemana se honraba con su vellorí de lo más fino. Tenía en su casa una ama que pasaba de los cuarenta, y una sobrina que no llegaba a los veinte, y un mozo de campo y plaza, que así ensillaba el rocín como tomaba la podadera.

Frisaba la edad de nuestro hidalgo con los cincuenta años; era de complexión recia, seco de carnes, enjuto de rostro, gran madrugador y amigo de la caza. Quieren decir que tenía el sobrenombre de Quijada, o Quesada, que en esto hay alguna diferencia en los autores que deste caso escriben; aunque, por conjeturas verosímiles, se deja entender que se llamaba Quijana. Pero esto importa poco a nuestro cuento; basta que en la narración dél no se salga un punto de la verdad.

Es, pues, de saber que este sobredicho hidalgo, los ratos que estaba ocioso —que eran los más del año—, se daba a leer libros de caballerías, con tanta afición y gusto, que olvidó casi de todo punto el ejercicio de la caza, y aun la administración de su hacienda. Y llegó a tanto su curiosidad y desatino en esto, que vendió muchas hanegas de tierra de sembradura para comprar libros de caballerías en que leer, y así, llevó a su casa todos cuantos pudo haber dellos.

En resolución, él se enfrascó tanto en su letura, que se le pasaban las noches leyendo de claro en claro, y los días de turbio en turbio; y así, del poco dormir y del mucho leer, se le secó el celebro de manera que vino a perder el juicio. Llenósele la fantasía de todo aquello que leía en los libros, así de encantamentos como de pendencias, batallas, desafíos, heridas, requiebros, amores, tormentas y disparates imposibles; y asentósele de tal modo en la imaginación que era verdad toda aquella máquina de aquellas soñadas invenciones que leía, que para él no había otra historia más cierta en el mundo.`,
  },
];
