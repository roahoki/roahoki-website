# Soy un fatalista

Una experiencia web para *Soy un fatalista*, el disco de easykid (2026), como
pieza de portafolio de Joaquín. Es una **propuesta no oficial**: no suplanta al
artista ni al sello, no se indexa y el pie lo dice.

El sitio oficial (soyunfatalista.net) es una sola página con fotos y un botón
para escuchar. La vara es cómo se vivió el concierto del 14 de noviembre de
2026 en el Estadio Bicentenario de La Florida.

## La idea

Dirección "el fanzine": cada tema es una página de fotocopia con recortes del
material oficial (los videos, el retrato, el merch, la contraportada) y la letra
en tiras pegadas, como una nota de rescate. Blanco y negro, con el rojo como
único acento, igual que la gráfica del disco.

Mientras suena la canción, los recortes tiemblan con los graves (un
`AnalyserNode` lee el audio y GSAP mueve cada recorte según su
`data-suf-jolt`). Cuando el bombo pega fuerte, las fotos salen invertidas un
instante, como una fotocopia que se pasa de tinta. Con movimiento reducido, la
música suena y nada se mueve.

## Estado

v1: solo **Down** (01/08), en `/soy-un-fatalista`. Escritorio y móvil.

## Decisiones

- **Material**: archivo de Figma "soy un fatalista", página "moodboard". Las
  imágenes son las originales de las secciones "oficial" y "canciones",
  pasadas a WebP.
- **Audio**: un fragmento de 30 s de Down (del segundo 55 al 85), no la canción
  entera: el repo y el sitio son públicos. Se eligió el tramo más fuerte según
  el volumen del archivo, sin escucharlo. Si Joaquín prefiere otro tramo, se
  corta de nuevo desde `~/Documentos/roahoki/soyunfatalista/down.mp3` (fuera
  del repo): el corte es por frames del MP3, sin recodificar, y el MP3 va a
  48 kHz (1152 muestras por frame).
- **Fundido**: el corte empieza y termina de golpe, así que el volumen sube en
  0,3 s y baja en los últimos 2 s con un `GainNode`.
- **Letras**: solo citas cortas del coro y del outro, nunca la letra entera.
- **Tipografías**: Anton (la condensada de la gráfica de la gira) y Special
  Elite (máquina de escribir gastada). El título mezcla además una serif del
  sistema, para que cada letra parezca recortada de una revista distinta.

## Lo que sigue

- Que Joaquín cuente el concierto: lo que pasó en Down en vivo puede cambiar la
  página.
- Los otros siete temas, cada uno su página del fanzine. Las capturas de
  Y si peleamos, Nada, Untitled Song y Joven Promesa están en sus tarjetas del
  Figma, pero sin confirmar cuál es cuál.
