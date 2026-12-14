# Portada

Borrador del inicio de roahoki.com: lo primero que ve alguien que llega al
sitio. Vive en `/portada` mientras se itera; cuando quede, una PR de núcleo la
pasa a `/` y el logbook se muda a `/logbook`.

## La idea

Sale de estudiar agneagency.com (`project-guide/inspo/agneagency.com.md`): una
sola pantalla, sin scroll, con una foto a sangre y los links en los bordes.
Apuntar a un link cambia la foto: la navegación es un adelanto de adónde lleva.

Al centro, sí o sí, está roki. Empieza desde el primer trazo: la mano de
Joaquín escribe su R de un solo gesto, con su forma y su ritmo; la R se infla y se
vuelve roki, se le dibuja el ojo mirando a la derecha, la mano firma el año
debajo y roki parpadea. Después sigue parpadeando cada tanto (`roki-morph.tsx`, con MorphSVG y DrawSVG de GSAP).

## Estado

v1 con placeholders. Joaquín todavía no decide qué fotos van (suyas, de sus
trabajos o video), así que cada link tiene un degradé con grano en HD que dice
qué es y su tamaño.

## Decisiones

- **Layout A, "bordes"**: grilla de 3×3. Instagram arriba, laboratorios a la
  izquierda, roki al centro, trabajos a la derecha, logbook abajo y contacto
  abajo a la derecha. El nombre "roahoki" no se ve: queda como título oculto
  para lectores de pantalla y buscadores.
- **El año va dibujado debajo de roki**, en el mismo SVG: escala con él y lo
  escribe la misma mano, chico y fino, como una fecha anotada al pie. Los diez
  dígitos (`digits.ts`) están escritos torcidos a propósito, y cada posición
  tiene su propio giro, tamaño y altura, con la línea subiendo un poco: así no
  se lee como una fuente. El año se arma solo cuando cambie.
- **Contenido en `content.ts`**: links, destinos y fotos. Trabajos es la
  trayectoria (`/experience`) y contacto es el LinkedIn. "laboratorios" lleva a
  *Soy un fatalista* mientras no haya una página que los junte. La Ventanita no
  se enlaza: sigue siendo sorpresa.
- **La R y el 2026 son de Joaquín**, escritos a pulso en `/portada/trazo`.
  Los registros originales están en `hand/*.json`; `hand/r.ts` y
  `hand/year-2026.ts` tienen las curvas ajustadas a sus puntos y el ritmo de
  cada trazo, que la animación usa como `ease` (`hand/rhythm.ts`): frena y
  acelera donde frenó y aceleró su mano.
- **La R se corta para calzar con roki.** Su R es un solo gesto que ya tiene
  la forma del trazo de la cabeza: sube por el palo, da la vuelta, vuelve al
  palo con un quiebre y sale en la pata. El palo bajo se vuelve el hombro
  izquierdo; el resto, con los mismos tramos que la cabeza, se infla en ella.
  Nada se cruza al transformarse.
- **El año a pulso se acelera**: con mouse tardó 5 s, y se firma en 1,8 s con
  el mismo ritmo. Va más fino que roki (7 en sus unidades) para que el 0 no se
  cierre. Si el año en curso no está escrito a pulso, se arma con los dígitos
  de `digits.ts`: hay que escribir el próximo en el papel.
- **Versiones descartadas**: un círculo que se volvía una R de imprenta y
  después roki (el círculo retrasaba el inicio y la R geométrica no tenía nada
  que ver con el trazo de roki), y una R cursiva dibujada por el agente, que se
  reemplazó por la de Joaquín.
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

## Trazo a pulso (`/portada/trazo`)

Un papel para que Joaquín escriba la R y el año con su mano, y reemplazar los
que dibujó el agente. No se enlaza desde la portada.

- Se dibuja con el dedo, un lápiz o el mouse, en una caja con las unidades en
  que se va a usar: la R en las de roki (477 × 539) y el año en cuatro celdas
  de dígito (400 × 160). El trazo se ve con el grosor final.
- "guía" muestra a roki detrás de la R (o las celdas del año), por si sirve
  para calzar el tamaño.
- Registra cada punto con su tiempo y la presión: con eso la animación puede
  escribir con su ritmo, no solo con su forma. "reproducir" lo muestra.
- "copiar" deja un JSON en el portapapeles (`serializeTrace` en `trace.ts`)
  para pegárselo al agente. No se guarda nada en el sitio.

Para pasar un trazo a la portada, el agente ajusta curvas cúbicas a los puntos
(mínimos cuadrados, partiendo donde el error pasa de 1,4 unidades), saca el
ritmo de los tiempos y lo guarda en `hand/`. Para la R, además, la reparte en
los dos trazos que se transforman en roki (el palo bajo y el resto), con los
mismos tramos que la cabeza.

## Neo tribal (`/portada/neotribal`)

Una prueba de cambio de estética: la misma portada, pero roki en estilo neo
tribal, como tatuaje. No se enlaza desde la portada.

- **Misma silueta, otro material.** `tribal.ts` arma a roki desde sus líneas
  centrales: hojas que se hinchan y se afilan hasta la punta, montadas unas
  sobre otras para que se entrelacen; garras que nacen anchas del borde y se
  curvan; y el ojo como una almendra afilada con la pupila calada, mirando a la
  derecha. Es todo cuentas: cambiar el estilo es cambiar los números de las
  hojas y las garras.
- **Entra como un corte**: las hojas de golpe y girando un poco, las garras
  crecen desde donde nacen con un rebote seco y al final se abre el ojo.
- **Acabado blanco o cromo**, a elegir arriba a la derecha. En cromo, cada
  tanto le cruza un brillo.
- Sin el año: la firma a mano no conversa con esta estética.
