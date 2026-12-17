# La Ventanita

Propuesta de sitio para La Ventanita, la heladería de una amiga de Joaquín, con
dos locales en Providencia (Barrio Italia y General Holley). Es el primer caso
de su servicio de presencia digital para lugares con personalidad.

**Ella todavía no lo ha visto.** Joaquín se lo va a mostrar en persona, en su
celular. Por eso la página no se indexa ni se enlaza desde el resto del sitio, y
el pie dice que es una propuesta no oficial.

## Quién entra y para qué

El usuario principal es **el del antojo**: está cerca, en la tarde, con el celu
en una mano, y entra con dos preguntas: ¿está abierto? ¿qué sabores hay hoy?
Hoy esa respuesta vive en historias de Instagram que duran 24 horas, una por
local. La página tiene que responderla en la primera pantalla, sin bajar.

Detrás viene **la dueña**: si la web le suma trabajo, queda desactualizada en
dos semanas. Por eso el paso siguiente es un panel donde marque los sabores del
día y que eso genere también la imagen de la historia.

## La idea

v3, después del feedback de la v2 ("se ve de juguete", "layouts genéricos de
IA", azulejos falsos, no se entendía que la ventana se tocaba). Se adaptan
técnicas de heist.co (`project-guide/inspo/heist.co.md`) a su marca, con su
propio material de Instagram:

- **Portada como afiche**: "every season is", el vaso de pie de limón
  montado encima y su logo real gigante, "season." Abajo, si cada local está
  abierto.
- **El cuchareable** (galleta tibia, helado y manjar) como producto estrella,
  en video dentro del arco de su ícono.
- **Vota por tu favorito**: sus cuatro posts del concurso como el afiche de la
  ventana. En la maqueta el voto queda guardado en el celular.
- **Sabores de hoy** por local, en letra grande como la lista de sus historias.
- **Los dos locales** con su foto, horario y "cómo llegar".
- **Barra fija abajo**: el local que uno mira, si está abierto y "cómo llegar".

Tres voces de letra: Instrument Serif para las frases, Inter Tight gruesa en
minúscula para los nombres y DM Mono para los datos. Azul profundo (el del
fondo de sus fotos), crema y rosa de acento.

Para revisarla a otra hora: `?hora=22:30&dia=vie`.

## Estado

v3 solo móvil, para mostrársela en su celular.

## Decisiones

- **Material**: fotos y videos de su Instagram, bajados por Joaquín. Al vaso
  de la portada se le borró el texto del post; el video del cuchareable se
  recorta para no mostrar el título que trae encima.
- **El logo es el real**, recortado de una historia como máscara en alta
  resolución (`logo.png`). Queda pendiente el SVG original.
- **Contenido** en `content.ts`: sabores por local con sus etiquetas y horario
  por día, de sus historias del 16 de diciembre de 2026. Lo que no se sabía
  (precios, delivery, venta por kilo) quedó fuera.
- **La votación no se cuenta de verdad**: necesitaría base de datos, y eso es
  núcleo. Si ella dice que sí, el sitio se va a su propio repo y dominio.
- **Sin panel** todavía: el panel de sabores que genera la historia es la PR
  siguiente.
