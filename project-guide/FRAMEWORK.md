# Cómo trabajamos con agentes

Las reglas están en `CLAUDE.md`. Este documento explica por qué están así.

## La meta

Trabajar en roahoki tiene que ser tan simple como abrir Claude en el repo,
desde Warp, y mandarle un prompt. El agente crea su worktree, construye, corre
las verificaciones, abre la PR con capturas y, si es un laboratorio, la PR se
mergea sola. Joaquín pone las ideas y decide cómo se ven; las herramientas
verifican que el código esté bien.

## Por qué dos capas

Hasta diciembre de 2026 todo el sitio seguía una sola guía de marca y cada
cambio pasaba por la revisión de Joaquín: 88 PRs revisadas a mano. Para un
sitio que quiere ser un espacio de experimentos, ese proceso era el cuello de
botella.

Pero no todo el sitio tiene el mismo riesgo. Un experimento que se ve raro se
arregla con otra PR y no le hace daño a nadie. Una migración mal hecha, un
hueco en la autenticación o una clave filtrada sí hacen daño, y no se deshacen
con un revert. De ahí las dos capas:

- **Núcleo**: datos, autenticación, panel y las páginas que ya existen. Se
  mueve lento y con revisión.
- **Laboratorios**: experimentos aislados, cada uno con su layout raíz, su
  estética y sus librerías. Se mueven rápido y sin revisión.

El aislamiento es lo que hace seguro saltarse la revisión: si un laboratorio no
puede importar de otro, el núcleo no importa de ninguno y ninguno toca la base
ni la autenticación, lo peor que puede pasar es que ese laboratorio se vea mal.

## Por qué la revisión depende de las carpetas

La regla es mecánica a propósito: una PR es de laboratorio si todos sus
archivos están en las carpetas de un laboratorio. No depende de que el agente
juzgue si su cambio es riesgoso, porque esa es justo la clase de juicio que no
queremos delegar. Las dependencias nuevas quedan fuera porque `package.json`
cambia lo que corre en todo el build, y un paquete malicioso es un riesgo para
el sitio entero.

## Por qué las reglas se vuelven verificaciones

Una regla que solo está escrita en `CLAUDE.md` se cumple mientras el agente se
acuerde de ella. Una regla de lint se cumple siempre: el agente no la puede
saltar y además se entera en el momento en que la rompe, no cuando Joaquín
revisa. Por eso cada regla que se pueda verificar con una herramienta pasa a
serlo: los imports prohibidos por carpeta, los límites entre laboratorios y el
uso de `supabase-js`.

Lo que se verifica hoy, en la CI de cada PR:

- Lint y formato con Biome.
- Tests con Vitest, incluidos los de integración contra un Postgres real.
- Build de producción, que también revisa los tipos.
- ArchMe, que comenta el impacto de arquitectura de la PR.

Lo que falta está en `TODO.md`, sección "Framework".

## Orquestación de modelos

La sesión principal, con el modelo más capaz, planifica, decide y revisa. Las
tareas acotadas y paralelizables se delegan a subagentes más baratos:
búsquedas amplias, un componente con una especificación clara, un test, las
capturas.

No todo conviene delegarlo. Cada subagente parte sin el contexto de la
conversación, así que en una tarea chica es más lento que hacerla directo. Y
las decisiones de diseño no se delegan nunca: son el punto del sitio.

## Inspiración

Joaquín encuentra sitios que le gustan y los estudia con REA (ingeniería
inversa) para entender cómo están hechos. Lo aprendido queda escrito en
`project-guide/inspo/`, para que un laboratorio lo pueda retomar después sin
repetir el análisis. Se estudian técnicas; no se copia el trabajo de otros.

## Aislado del trabajo

Este repo es personal. El toolkit de Buk (plugins, reglas, skills y
telemetría) está apagado en `.claude/settings.json`: sus convenciones no
aplican acá y sus instrucciones solo gastaban contexto y confundían a los
agentes.
