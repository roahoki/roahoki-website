# Soy un fatalista

Una experiencia web para *Soy un fatalista*, el disco de easykid (2026), como
pieza de portafolio de Joaquín. Es una **propuesta no oficial**: no suplanta al
artista ni al sello, no se indexa y el cierre lo dice.

El sitio oficial (soyunfatalista.net) es una sola página con fotos y un botón
para escuchar. La vara es cómo se vivió el concierto del 14 de noviembre de
2026 en el Estadio Bicentenario de La Florida.

## La idea: la sala que se rompe

El disco en historias a pantalla completa, que se pasan con un toque, un swipe
o las flechas, como un resumen de fin de año. Lo que importa es el gesto de ir
pasando, no los datos: no hay login ni nada del visitante.

Las fotos oficiales ya cuentan un recorrido: una sala de azulejos blancos
intacta, el bate, el hacha, los escombros, un edificio abandonado y la
oscuridad. Las historias lo siguen, una por tema en el orden del disco:

- **Portada**: la foto de la sala blanca intacta y el lettering, todo fuera de
  foco como una cámara que todavía no enfoca. Lo único nítido es "TOCA PARA
  ENTRAR" en la tipografía ancha, con un punto rojo de grabar que parpadea. El
  primer toque agrieta el vidrio y empieza a sonar Down.
- **Los ocho temas**: la foto, el nombre estirado abajo y una cita corta.
- **Cierre**: la sala a oscuras con "SOY UN FATALISTA, UN EGOÍSTA Y UN PATÁN"
  en tres renglones estirados (la línea de Nada), el link para escuchar y
  "volver a entrar".

Cada vez que se pasa de historia, el vidrio entre el visitante y la sala se
agrieta **desde donde tocó** (con teclado o avance solo, cerca del centro),
hay un destello de flash y la sala tiembla. Después viene **el corte**: el
negativo de la foto nueva con el nombre del tema estirado a pantalla completa
(las letras dejan ver la foto real), que corre y se comprime hacia abajo hasta
quedar como título. Las grietas quedan delante del corte: están en el vidrio.

La foto es **una hoja**: al arrastrarla, sus bordes se curvan hacia atrás y al
soltarla rebota. Cada golpe también la sacude. Las grietas se acumulan y no se
curan al volver atrás. La sala se oscurece con el daño y el tubo fluorescente
parpadea cada vez más.

Cada historia dura 6 s; mantener apretado pausa. El tercio izquierdo vuelve.

## Estado

v6 en `/soy-un-fatalista`, reemplaza el fanzine de Down. Escritorio y móvil.

## Decisiones

- **El fanzine, descartado**: las versiones 1 y 2 tradujeron el disco a
  collage de fotocopia en blanco y negro y rojo. A Joaquín no le gustó: "toma
  0% la estética del álbum". El error fue leer la gráfica (lettering, merch,
  banner) y no las fotos, que son el disco: color frío y lavado, flash directo,
  lugares reales que se rompen.
- **Por qué la sala**: de cuatro direcciones (flash directo, la sala que se
  rompe, cine de los 90, librito de CD nu-metal), Joaquín eligió esta. Toma del
  "flash directo" el destello y la fecha de cámara compacta (`14 11 '26`, el
  día del concierto). Referencia: los videos de Chris Cunningham, blanco
  clínico y violencia.
- **Fotos**: 9 de las 18 del sitio oficial, en color y sin retocar más que un
  poco de saturación y contraste. Son 800×800 de origen (no hay más grandes),
  así que en escritorio se estiran: el grano lo disimula. Las originales están
  en `~/Documentos/roahoki/soyunfatalista/sitio-oficial/`, fuera del repo.
  `focus` en `content.ts` dice qué punto de cada foto no se corta.
- **El vidrio quebrado (v6)**: la primera versión eran líneas blancas y "no
  se entendía". Lo que hace que el ojo lea vidrio roto es otra cosa, y eso es
  lo que hay ahora:
  - **Pedazos** (`cracks.ts`, función pura y probada): un golpe puntual quiebra
    en rayos que salen del punto y anillos que los cruzan, y entre unos y otros
    quedan los pedazos. No hace falta Voronoi ni una librería: ese patrón es el
    de un impacto real.
  - **Refracción**: cada pedazo corre la foto unos píxeles en su propia
    dirección (más cerca del golpe) y la aclara u oscurece según su
    inclinación, con aberración cromática en los cortes. `glass-layer.ts`
    pinta un mapa (rojo y verde: corrimiento; azul: inclinación) y la hoja de
    WebGL (`photo-plane.ts`) lo aplica en una segunda pasada sobre la escena.
    El mapa va con `NEAREST` para que el borde entre pedazos sea un corte.
  - **Luz**: cada pedazo con un brillo en una dirección distinta, cada grieta
    con un lado claro y otro oscuro y más gruesa cerca del golpe, destellos
    sueltos, y el centro pulverizado (blanco opaco con astillas).
  - **Sonido** (`glass-sound.ts`): sintetizado con Web Audio, sin archivos.
    Un golpe grave, el chasquido (ruido agudo) y tintineos de pedazos. Más una
    vibración corta en Android.
  - La grieta se abre desde el golpe en 260 ms. Sin WebGL o con movimiento
    reducido no hay refracción, pero el vidrio dibujado (pedazos, luz y
    centro) se ve igual.
- **La estética de sofaknows.com** (v4): Joaquín la trajo como referencia
  (estudio en `project-guide/inspo/sofaknows.com.md`) y eligió llevarse
  cuatro técnicas: el texto "de cromo", la tipografía estirada, el corte con
  la palabra estirada y la foto que se dobla. Las fotos **mantienen el color
  frío del disco** (Sofa es blanco y negro) y **las grietas y el flash se
  quedan**.
- **Portada (v5)**: a Joaquín la primera portada (sala de CSS, lettering
  negro y un botón rojo) le pareció "pésima": sin esencia, y el botón con una
  forma que no encajaba. Pidió desenfocar todo menos la invitación a entrar.
  También sacó el nombre del disco aplastado arriba: repetía el lettering y
  sobraba mientras se pasan las historias.
- **Texto "de cromo"**: los títulos y las citas van en una capa con
  `mix-blend-mode: difference`, sin sombra debajo. Sobre azulejo blanco se ven
  oscuros, sobre la oscuridad claros, y en los grises medios se pierden un
  poco: es el precio del efecto.
- **Tipografía estirada**: `stretched-word.tsx`, texto SVG con `textLength` y
  `preserveAspectRatio="none"`, así cada palabra llena su caja sin medir nada
  en JavaScript. Una palabra corta ("NADA") queda con letras anchas y una
  larga ("HERIDA DE GRAVEDAD") con letras angostas. La familia es Archivo en
  su ancho máximo (eje `wdth` en 125) y su peso más negro, la misma que antes
  iba angosta. IBM Plex Mono para los rótulos.
- **La hoja en WebGL**: `photo-plane.ts`, hecha a mano (sin Three.js): un plano
  de 40×40 que se enrolla sobre un cilindro desde el 20% de cada borde, con una
  perspectiva simple. Reproduce `object-fit: cover` con el `focus` de cada foto
  (`coverCrop`, probado). Sin WebGL o con movimiento reducido quedan las
  imágenes de `next/image`.
- **Audio**: un fragmento de 30 s por tema, no la canción entera: el repo y el
  sitio son públicos. Cada historia pone a sonar el suyo desde el principio, y
  el cambio cae con el flash; un tema sin fragmento sigue con el que venía.
  Hay tres: Down (desde el segundo 55, el tramo más fuerte), Y si peleamos
  (desde el 46, donde sube de golpe) y Untitled Song (desde el 13, donde entra
  la banda). Se eligieron midiendo el volumen, sin escucharlos. Las canciones
  completas están en `~/Documentos/roahoki/soyunfatalista/` (fuera del repo);
  no hay ffmpeg: se decodifican en Chromium para medir el volumen y se cortan
  por frames del MP3 (48 kHz, 1152 muestras por frame) sin recodificar.
  `playFor` cambia el audio dentro del toque y no en un efecto, porque Safari
  en iOS solo deja sonar audio dentro del gesto.
- **Letras**: solo citas cortas. Faltan las de cinco temas (`TODO` en
  `content.ts`): las elige Joaquín.
- **Movimiento reducido**: sin destello, temblor, corte, parpadeo, hoja que se
  dobla ni avance solo; las grietas aparecen enteras.

## Lo que sigue

- Las citas que faltan.
- Fragmentos de los otros cinco temas, cuando estén las canciones.
- Que Joaquín cuente el concierto: lo que pasó en vivo puede cambiar la sala.
