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

El workflow que aplica la regla corre con `pull_request_target`: usa el
clasificador tal como está en `main`, no el de la PR. Si corriera la versión
de la PR, una PR podría cambiar el clasificador para declararse de
laboratorio y mergearse sola. Por la misma razón, tocar el clasificador o la CI
es núcleo.

## Por qué las reglas se vuelven verificaciones

Una regla que solo está escrita en `CLAUDE.md` se cumple mientras el agente se
acuerde de ella. Una regla de lint se cumple siempre: el agente no la puede
saltar y además se entera en el momento en que la rompe, no cuando Joaquín
revisa. Por eso cada regla que se pueda verificar con una herramienta pasa a
serlo: los imports prohibidos por carpeta, los límites entre laboratorios y el
uso de `supabase-js`.

Las verificaciones corren en cuatro momentos (la tabla está en `CLAUDE.md`):
al editar un archivo, al terminar un turno, al commitear y en la CI. La idea es
que el error aparezca lo antes posible, cuando arreglarlo es barato y el agente
todavía tiene el contexto. La CI es la red final, no la primera.

El hook de fin de turno solo mira los worktrees con código sin commitear, para
no cobrar segundos en cada respuesta de una conversación que no tocó código. Y
bloquea una sola vez por turno: si el agente no puede arreglar el error solo,
termina y lo tiene que reportar, en vez de quedar en loop.

Además de la CI corre ArchMe, que comenta el impacto de arquitectura de la PR.

## Capturas

Las capturas antes/después eran la parte más tediosa de cada PR, y la que más
le importa a Joaquín: el sitio se juzga mirándolo. Ahora las saca el agente con
Playwright, desde su servidor local ("después") y desde producción ("antes"), y
las publica en una rama aparte para que se vean dentro de la PR.

No salen de la preview de Vercel porque está detrás del login de Vercel. Hacerlo
desde la CI pediría un secreto de bypass de Vercel; queda en `BACKLOG.md`.

## Orquestación de modelos

La sesión principal, con el modelo más capaz, planifica, decide y revisa. Las
tareas acotadas y paralelizables se delegan a subagentes más baratos:
búsquedas amplias (`explorer`, Haiku), un componente o un test con una
especificación clara (`implementer`, Sonnet) y las capturas (`visual-qa`,
Sonnet). La revisión de las PRs de núcleo (`reviewer`) usa Opus: es donde un
error cuesta más, y un modelo más barato ahorra poco frente a una migración
mal revisada.

Los que revisan (`explorer`, `reviewer`, `visual-qa`) no tienen herramientas
para editar. Un test (`scripts/agents.test.ts`) lo verifica, junto con que cada
subagente declare un modelo válido: Claude Code no avisa si esa configuración
está mal.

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
