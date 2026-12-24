# La Ventanita

Propuesta de sitio para La Ventanita, la heladería de una amiga de Joaquín, con
dos locales en Providencia (Barrio Italia y General Holley). Es el primer caso
de su servicio de presencia digital para lugares con personalidad.

**Ella todavía no lo ha visto.** Joaquín se lo va a mostrar en persona, en su
celular. Desde el 2026-12-24 se enlaza en `/experimentos`, por decisión de
Joaquín. Sigue sin indexarse y el pie dice que es una propuesta no oficial.

## Quién entra y para qué

El usuario principal es **el del antojo**: está cerca, en la tarde, con el celu
en una mano, y entra con dos preguntas: ¿está abierto? ¿qué sabores hay hoy?
Hoy esa respuesta vive en historias de Instagram que duran 24 horas, una por
local. La página tiene que responderla en la primera pantalla, sin bajar.

Detrás viene **la dueña, la Javi**: si la web le suma trabajo, queda
desactualizada en dos semanas. Por eso tiene un panel donde marca los sabores
del día y eso genera también la imagen de la historia.

## La idea

v3, después del feedback de la v2 ("se ve de juguete", "layouts genéricos de
IA", azulejos falsos, no se entendía que la ventana se tocaba). Se adaptan
técnicas de heist.co (`project-guide/inspo/heist.co.md`) a su marca, con su
propio material de Instagram:

- **Portada como afiche**: "every season is", su foto HD de chirimoya alegre
  montada encima y su logo real gigante, "season." Abajo, si cada local está
  abierto y el botón "ver los sabores de hoy".
- **El cuchareable** (galleta tibia, helado y manjar) como producto estrella,
  en video dentro del arco de su ícono.
- **Vota por tu favorito**: sus cuatro posts del concurso como el afiche de la
  ventana. Al votar aparecen los resultados (con votos inventados de otras
  personas) y quién va ganando. Es un ejemplo de lo que se puede hacer.
- **Sabores de hoy** por local, una fila por sabor con columnas fijas para
  vegano, sin azúcar y foto (íconos de línea). Los sabores con foto llevan una
  miniatura y al tocarlos la foto sube en una hoja, sin mover la lista.
- **Cookies** justo después: van con los helados.
- **Los dos locales** con su foto, horario y "cómo llegar".
- La **tarjeta de timbres** (se timbra tocándola; el botón lleva a su tarjeta
  de Ruklo) y **el equipo**, al final.
- **Pie** con el acceso a su Instagram.
- **Barra fija abajo**: el local que uno mira, si está abierto, "sabores" y
  "cómo llegar".

### El panel de la Javi (`/laventanita/panel`)

1. Entrada de mentira: "hola, Javi" y un botón de entrar, sin clave.
2. Elige el local y marca los sabores que hay hoy, de un catálogo con todos
   (los de los dos locales y los que no salieron hoy). Parte de lo último que
   publicó.
3. Al publicar, la página muestra esos sabores ("actualizado hoy a las…") y se
   dibuja la historia de Instagram (1080 × 1920, en `story.ts`), lista para
   compartir o descargar.

Lo publicado queda en el celular (`today.ts`, localStorage): para la demo hay
que abrir el panel y la página en el mismo teléfono. Compartir directo a
Instagram necesita https (la preview de Vercel); por la red local se descarga.

Tres voces de letra: Instrument Serif para las frases, Inter Tight gruesa en
minúscula para los nombres y DM Mono para los datos. Azul profundo (el del
fondo de sus fotos), crema y rosa de acento.

Para revisarla a otra hora: `?hora=22:30&dia=vie`.

## Estado

v3 solo móvil, para mostrársela en su celular.

## Decisiones

- **Material**: fotos y videos de su Instagram, bajados por Joaquín. La foto
  de portada y la del equipo son versiones limpias y en HD que él preparó. El
  video del cuchareable se recorta para no mostrar el título que trae encima.
- **Fotos por sabor**: solo cuatro tienen (pistacella, pie de limón, limón
  menta jengibre y lotus cookie), recortadas de sus posts por fuera del texto.
  El resto llega cuando ella comparta sus fotos.
- **El logo es el real**, recortado de una historia como máscara en alta
  resolución (`logo.png`). Queda pendiente el SVG original.
- **Contenido** en `content.ts`: sabores por local con sus etiquetas y horario
  por día, de sus historias del 16 de diciembre de 2026. Lo que no se sabía
  (precios, delivery, venta por kilo) quedó fuera.
- **La votación no se cuenta de verdad**: los votos de los demás están
  inventados en `content.ts` y el tuyo queda en el celular. Contarla de verdad
  necesitaría base de datos, y eso es núcleo. Si ella dice que sí, el sitio se va a su propio repo y dominio.
- **El panel es maqueta**: sin cuenta ni base de datos (eso es núcleo). Solo
  hace la tarea de todos los días, sabores e historia; votación y avisos
  quedan para después.
- **La foto de portada no se difumina**: su fondo se emparejó y se extendió
  con el azul de la página, para que el helado se vea entero y nítido.
