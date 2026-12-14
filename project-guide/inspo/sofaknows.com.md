# sofaknows.com

- **URL:** https://sofaknows.com/
- **Estudiado:** 2026-12-14
- **Por qué:** a Joaquín le encantó la estética para tomarla en la experiencia
  de *Soy un fatalista* (`/soy-un-fatalista`).

Portafolio de una artista que tatúa, filma y diseña joyas. Diseño de Artem
Militonian y desarrollo de Surya Aditya (según los créditos del pie).

## Cómo está hecho

- **Sin framework ni librerías de animación.** Un solo `d.js` (~80 KB) y un
  `d.css` propios. No hay GSAP, Three.js ni Lenis en `window`. El contenido
  viene de Prismic (los videos salen de `sofaknows.cdn.prismic.io`).
- **El home es una sola pantalla**, sin scroll: un video en blanco y negro a
  pantalla completa (piel con un tatuaje de líneas con púas), el menú arriba a
  la izquierda, un párrafo chico abajo y "pause video / unmute" arriba a la
  derecha.
- **Texto "de cromo" con `mix-blend-mode: difference`.** El menú (`#n`) es
  gris claro (`#c7c7c7`) en `difference` sobre el video: cada letra invierte
  la piel que tiene debajo y por eso se ve metálica y cambia con el video. Lo
  mismo en el logo, los créditos, el cursor y varias imágenes. Es el efecto
  que más define el sitio, y es CSS puro.
- **Una grotesca extendida estirada con `scaleY`.** La tipografía de marca
  es muy ancha y se deforma en vertical: arriba, el nombre va aplastado en una
  franja delgada de lado a lado; en la carga y entre páginas, el mismo nombre
  se estira hasta llenar la pantalla (letras de 2 a 3 veces más altas que
  anchas), corre en horizontal y se comprime de vuelta hasta la franja de
  arriba (`#l-grey`, `transform: scaleY()` con
  `cubic-bezier(.87,0,.13,1)` en 1 s). Tres familias propias, servidas como
  `an`, `dr` y `su`: la extendida para el nombre y los rótulos, una
  neogrotesca para los textos grandes y otra chica para los párrafos.
- **Carga:** el nombre repetido en una columna de líneas iguales y, entre
  ellas, una tira de cuadros chicos (fotogramas) que se van cargando. Después
  viene el nombre estirado y la página.
- **WebGL hecho a mano** (`getContext("webgl")`, shaders propios). Cada video
  o imagen es un plano de 30×30 vértices. El vertex shader curva los bordes
  izquierdo y derecho como una hoja que se dobla (`beLR`, `beRL`, más fuerte en
  horizontal que en vertical), y el fragment shader comprime la textura hacia
  el borde que se dobla, la pasa a gris (`g`) y la recorta con bordes suaves
  (`mTB`, `mLR`). Los videos que salen de pantalla se pausan.
- **Detalles:** fondo blanco con una grilla de puntos en las páginas internas,
  cursor de cruz en `difference`, créditos con fondo amarillo y azul como
  resaltador, títulos que entran desde un `filter: blur()`. Todo el tamaño va
  en `vw`, así que la composición escala igual en cualquier ancho.

## Qué nos llevamos

- **Texto en `difference` sobre la foto** en vez de una sombra para que se
  lea: el texto se vuelve parte de la imagen y nunca desaparece, sea la foto
  clara u oscura.
- **Una sola tipografía extendida, deformada con `scaleY`** como recurso de
  identidad: aplastada en un rótulo delgado o estirada hasta llenar la
  pantalla, y la transición entre una y otra como corte entre escenas.
- **El corte de escena con la palabra estirada:** una palabra enorme tapa la
  pantalla, corre y se comprime hasta su lugar, y deja ver lo nuevo.
- **La carga como hoja de contactos:** el nombre repetido y los fotogramas en
  fila mientras cargan.
- **Imagen que se dobla como papel** al arrastrarla: un plano subdividido en
  WebGL con los bordes curvados en el vertex shader. Es la técnica más cara de
  reproducir.
- **Blanco y negro como regla:** el color sale y queda la textura.

## Dónde se usó

Vacío hasta que pase.
