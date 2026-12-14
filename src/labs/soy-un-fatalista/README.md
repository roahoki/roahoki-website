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

- **Entrada**: la sala vacía (azulejos y luz de tubo, hecha con CSS) con el
  lettering. El primer toque la agrieta y empieza a sonar Down.
- **Los ocho temas**: la foto, el nombre enorme abajo y una cita corta.
- **Cierre**: la sala a oscuras, "S-S-Soy un fa-fa-" (el título casi nunca se
  dice entero en el disco), el link para escuchar y "volver a entrar".

Cada vez que se pasa de historia, el vidrio entre el visitante y la sala se
agrieta **desde donde tocó** (con teclado o avance solo, cerca del centro),
hay un destello de flash y la sala tiembla. Las grietas se acumulan y no se
curan al volver atrás. La sala se oscurece con el daño y el tubo fluorescente
parpadea cada vez más.

Cada historia dura 6 s; mantener apretado pausa. El tercio izquierdo vuelve.

## Estado

v3 en `/soy-un-fatalista`, reemplaza el fanzine de Down. Escritorio y móvil.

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
- **Grietas**: `cracks.ts` las genera (función pura, probada). Rayos casi
  rectos, alguna rama y un anillo: más rectas que una telaraña, porque así se
  quiebra el vidrio. Se dibujan con `stroke-dashoffset` y `pathLength={1}`, sin
  el plugin DrawSVG.
- **Tipografías**: Archivo, angosta y en su peso más negro, que es la grotesca
  de soyunfatalista.net y de la gráfica de la gira; IBM Plex Mono para los
  rótulos.
- **Audio**: el fragmento de 30 s de Down (del segundo 55 al 85) en loop, no
  la canción entera: el repo y el sitio son públicos. Empieza con el primer
  toque, porque el navegador no deja sonar sin un gesto.
- **Letras**: solo citas cortas. Faltan las de cinco temas (`TODO` en
  `content.ts`): las elige Joaquín.
- **Movimiento reducido**: sin destello, temblor, parpadeo ni avance solo; las
  grietas aparecen enteras.

## Lo que sigue

- Las citas que faltan.
- Que Joaquín cuente el concierto: lo que pasó en vivo puede cambiar la sala.
