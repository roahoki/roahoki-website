# Portada

Borrador del inicio de roahoki.com: lo primero que ve alguien que llega al
sitio. Vive en `/portada` mientras se itera; cuando quede, una PR de núcleo la
pasa a `/` y el logbook se muda a `/logbook`.

## La idea

Sale de estudiar agneagency.com (`project-guide/inspo/agneagency.com.md`): una
sola pantalla, sin scroll, con una foto a sangre y los links en los bordes.
Apuntar a un link cambia la foto: la navegación es un adelanto de adónde lleva.

Al centro, sí o sí, está roki. Nace de un círculo vacío que se dibuja, se
vuelve una R y la R se vuelve el busto; al final se dibuja el ojo, mirando a la
derecha (`roki-morph.tsx`, con MorphSVG y DrawSVG de GSAP).

## Estado

v1 con placeholders. Joaquín todavía no decide qué fotos van (suyas, de sus
trabajos o video), así que cada link tiene un degradé con grano en HD que dice
qué es y su tamaño.

## Decisiones

- **Layout A, "bordes"**: grilla de 3×3. "roahoki" arriba a la izquierda,
  instagram arriba, laboratorios a la izquierda, roki al centro, trabajos a la
  derecha, logbook abajo y contacto abajo a la derecha; el año abajo a la
  izquierda.
- **Contenido en `content.ts`**: links, destinos y fotos. Trabajos es la
  trayectoria (`/experience`) y contacto es el LinkedIn. "laboratorios" lleva a
  *Soy un fatalista* mientras no haya una página que los junte. La Ventanita no
  se enlaza: sigue siendo sorpresa.
- **La R está dibujada para calzar con la figura**: su ojo y su pata siguen el
  orden del trazo de la cabeza (la pata se vuelve el hombro derecho) y la parte
  baja del palo se vuelve el hombro izquierdo. Con el mouse encima, se repite.
- **Fotos**: `public/labs/portada/<id>-desktop.jpg` (horizontal, 2560×1440) y
  `<id>-mobile.jpg` (vertical, 1080×1920). Cambiar una foto es reemplazar sus
  dos archivos. Van con `<picture>` y no con `next/image` para poder dar otro
  encuadre al celular.
- **El cambio de foto es seco**, sin fundido, como pasar de diapositiva.
- **Celular**: los links siguen en los bordes. Como no hay hover, el primer
  toque muestra la foto y el segundo entra; tocar la foto vuelve al reposo.
- **Acento verde fluor** (`--portada-accent`) para el cursor y el barrido del
  hover. Es el único color propio; el resto lo ponen las fotos.
- **Cursor**: un punto que reemplaza la flecha, solo con mouse.
