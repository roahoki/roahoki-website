# agneagency.com

- **URL:** https://agneagency.com/
- **Estudiado:** 2026-12-13
- **Por qué:** a Joaquín le gustó como forma de presentarse al entrar a
  roahoki.com: una portada que es solo una foto y los links.

## Cómo está hecho

Es mucho más simple de lo que parece. Un tema de WordPress con jQuery y un
`script.js` propio de unos 30 KB; sin GSAP, sin canvas, sin WebGL ni scroll
suave. La portada ocupa una sola pantalla (`scrollHeight` = alto de la
ventana): no hay scroll.

- **Foto a sangre como fondo.** Un `<picture>` con `object-fit: cover` llena la
  pantalla, con una foto distinta para móvil (vertical) y escritorio
  (horizontal) vía `<source media>`.
- **Links en los bordes, en una grilla de 3×3.** Logo arriba a la izquierda;
  los links reparten las esquinas y los centros de los bordes (Services arriba
  al centro, Contact arriba a la derecha, Projects y Archive a media altura,
  Instagram y About abajo, el año en la esquina inferior izquierda). Nada en el
  centro de la pantalla: la foto es la protagonista.
- **Cada link cambia la foto.** Cada link lleva un `data-img-id`; al hacer hover
  o focus se activa la imagen con ese id (todas apiladas con
  `position: absolute; inset: 0` y `opacity` 0/1) y al salir vuelve la foto por
  defecto. El cambio es seco, sin fundido. Las fotos de hover llegan sin `src` y
  se cargan recién después del `load`, y solo en escritorio.
- **Texto que se lee sobre cualquier foto.** Tipografía grotesca gruesa
  (Europa Grotesk), blanca, con `mix-blend-mode: difference` en algunas piezas.
- **Hover que "barre" el color.** El link se pinta con un
  `linear-gradient` mitad azul (`#0000FF`) y mitad blanco, recortado al texto, y
  el hover desplaza el fondo. El logo hace lo mismo con `clip-path: inset()`
  sobre una copia azul del SVG.
- **Cursor propio.** Un punto azul de 12 px que sigue al mouse y crece a 18 px
  sobre lo clickeable. Solo con `(hover: hover) and (pointer: fine)`.
- **Móvil.** Logo y "Menu" sobre la foto vertical; el menú abre un velo oscuro
  con los links en lista grande. No hay cambio de foto por hover.

## Qué nos llevamos

- Una portada de una sola pantalla, sin scroll, donde la imagen es el contenido
  y la navegación queda en los bordes.
- La navegación como **preview**: pasar por un link muestra a qué lleva, antes
  de entrar. En roahoki podría mostrar un fotograma de cada laboratorio o del
  cine.
- Un único color de acento fuerte para todo lo interactivo (cursor, hover,
  logo), sobre fotos sin tratar.
- Lo barato: CSS y un poco de JS bastan. Lo caro es tener buenas fotos.

## Dónde se usó

