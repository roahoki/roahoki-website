# Cine

El portafolio como ir al cine: cada trabajo de Joaquín es una función en
cartelera. Es un laboratorio exploratorio, libre del brand book, de lo que
podría ser roahoki entero.

## La idea

- **La entrada** (`/cine`): una sala a oscuras. Arriba, la pantalla grande;
  abajo, la cartelera, y al fondo dos filas de butacas de espaldas. Apuntar a
  una función la proyecta (solo el título y su línea, sin imágenes) y apaga
  las demás. Elegirla baja las luces y entra.
- **La función** (`/cine/<slug>`): la cuenta regresiva de la cola de una
  película (3, 2, 1, en un segundo), el título, las escenas, los créditos que
  suben y el FIN, con el link al trabajo de verdad y a la función siguiente.
  Se pasa con clic (el tercio izquierdo vuelve), flechas, espacio o swipe;
  Escape vuelve a la cartelera.
- **La sala**: grano de película, parpadeo del proyector, el cuadro que tiembla
  un poco en la ventanilla, un destello en cada corte, la viñeta y el haz del
  proyector cruzando la sala. Un código de tiempo a 24 cuadros corre arriba.

## Estado

v1. Seis funciones: *Soy un fatalista*, roki, *Muscle up*, *Estructuras de
datos* (las clases, con un video real), *Biomechanics.wav* y *Créditos* (la
trayectoria completa).

## Decisiones

- **Contenido en `content.ts`**, separado del diseño. Todo sale de lo ya
  publicado (perfil, trayectoria y notas del logbook). Lo que no se sabe, como
  el año de un trabajo, no se inventa. La Ventanita no está: sigue siendo
  sorpresa.
- **Tipos de escena**: fotograma (con `fit: "contain"` para las verticales),
  roki dibujándose, video, intertítulo. El título, los créditos y el fin los
  arma `reelOf` para todas igual.
- **Sin color propio**: la luz del proyector (`--cine-light`, un blanco
  cálido) es lo único. Instrument Serif para títulos, subtítulos y el FIN;
  IBM Plex Mono para rótulos y roles de los créditos.
- **La pantalla es un contenedor** (`container-type: size`): la tipografía de
  lo proyectado va en `cqi`/`cqh`. En escritorio es cinemascope (2,39:1); en el
  celular, vertical (3:4) en la función y 16:10 en la entrada.
- **Movimiento en CSS**, sin GSAP: el grano, el parpadeo, el corte, los
  créditos y roki dibujándose (`pathLength` y `stroke-dashoffset`). La cuenta
  regresiva es un temporizador. Con movimiento reducido no hay cuenta, ni
  grano animado, ni corte: los créditos aparecen quietos y roki entero.
- **Video**: el póster de YouTube y un "proyectar"; el reproductor
  (`youtube-nocookie`) carga recién al pedirlo.
- **Fotogramas** en `public/labs/cine/`: capturas de *Soy un fatalista* y de la
  portada, el roki original en papel (de Instagram) y las fotos de la nota del
  muscle up. *Biomechanics.wav* no tiene: su sitio está detrás de un desafío
  anti-bots, y va solo con intertítulo y créditos.

## Lo que sigue

- Fotogramas de verdad para Biomechanics.wav, Atipicus y Mesti.
- Sonido: el ruido del proyector, opcional.
- Decidir si el cine es el portafolio que cuelga de la portada (el link
  "trabajos").
