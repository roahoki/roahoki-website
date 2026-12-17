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

v2, "el muro con dos ventanas": la ventana es la información.

- **La cortina**: cada local es una ventana en el muro de azulejos. Si está
  cerrado, la cortina metálica está abajo, pintada con el logo y "volvemos a
  las 14:00". El servidor no sabe la hora, así que todas llegan cerradas y se
  suben las de los locales abiertos (hora de Santiago, no la del celular).
- **La luz según la hora**: mañana, tarde, atardecer y noche tiñen el muro y
  el cuarto de adentro. De noche, la ventana abierta se derrama sobre los
  azulejos.
- **Asomarse**: tocar una ventana la agranda hasta llenar la pantalla, que se
  vuelve el vidrio de la vitrina con los sabores del día escritos a plumón,
  filtros vegan y sin azúcar, horario y cómo llegar. Deja `#<local>` en la URL:
  el gesto de volver la cierra y el link sirve para mandar a un local.
- **🪟**: el emoji que usan en sus historias de horario marca cada local.

Para revisar las luces y las cortinas a cualquier hora hay un control de
desarrollo (abajo a la derecha). Se ve en local y, en producción, con `?dev`.

## Estado

v2 solo móvil. En pantallas anchas la página es una columna de 480 px sobre el
muro de azulejos.

## Decisiones

- **Contenido** en `content.ts`, separado del diseño: sabores por local con sus
  etiquetas y horario por día, sacados de sus historias del 16 de diciembre de
  2026. Lo que no se sabía (precios, delivery, venta por kilo) quedó fuera.
- **El cuarto de adentro está dibujado**, no fotografiado: así la luz de cada
  hora lo tiñe entero, y no depende de fotos en baja resolución.
- **El logo es un sustituto** (Leckerli One). El real se ve claro en sus
  historias; redibujarlo en SVG es lo que más subiría la calidad.
- **Sin panel** todavía. Si ella dice que sí, el sitio se va a su propio repo
  y dominio.
