# CLAUDE.md

Sitio personal de Joaquín Peralta (**roahoki**). Next.js 16 + TypeScript +
Tailwind v4, Postgres en Supabase, deploy en Vercel.

roahoki es un **espacio libre para probar ideas artísticas** y, a la vez, la
presencia online de Joaquín. Responde a sus ganas creativas, no a una guía de
marca. Por eso el sitio tiene dos capas con reglas distintas: el **núcleo** y
los **laboratorios** (ver "Las dos capas").

Este archivo son **las reglas**. El *por qué* vive en `project-guide/`:

| Documento | Para qué |
| --- | --- |
| [`project-guide/FRAMEWORK.md`](project-guide/FRAMEWORK.md) | Cómo trabajamos con agentes y por qué |
| [`project-guide/STACK.md`](project-guide/STACK.md) | Cómo funciona el stack y por qué está armado así |
| [`project-guide/PROJECT.md`](project-guide/PROJECT.md) | Decisiones técnicas vigentes |
| [`project-guide/TODO.md`](project-guide/TODO.md) | Pendientes del ciclo actual |
| [`project-guide/BACKLOG.md`](project-guide/BACKLOG.md) | Ideas sin fecha |
| [`project-guide/inspo/`](project-guide/inspo/README.md) | Sitios estudiados como inspiración |
| [`project-guide/archive/`](project-guide/archive/) | Roadmaps terminados (logbook, cumpleaños) |

---

## Las dos capas

| | Núcleo | Laboratorios |
| --- | --- | --- |
| Qué es | El inicio (`/`), notas, panel `/admin`, datos, autenticación, `/cumple`, `/stats` y las páginas de `(site)` | Experimentos artísticos: el portafolio como cine, *Soy un fatalista* y los que vengan |
| Estética | La marca de roahoki (brand book) | Libre: cada laboratorio decide la suya |
| Revisión | Joaquín revisa cada PR | Se mergea sola con la CI en verde |
| Tests | Toda PR con código lleva sus tests | Basta un test que renderice la página sin romperse |

**Un laboratorio vive en tres carpetas, todas con su `<slug>`:**

- `src/app/(labs)/<slug>/`: las rutas. Su `layout.tsx` es un layout raíz con su
  propio `<html>`, así la estética del laboratorio no toca el resto del sitio.
  La URL es literal: `/<slug>`.
- `src/labs/<slug>/`: componentes, estilos y lógica. Lleva un `README.md` con la
  idea, el estado y las decisiones; es lo primero que lee un agente al entrar.
- `public/labs/<slug>/`: imágenes, audio y otros assets estáticos.

**Límites de un laboratorio:**

- Puede importar de `src/lib/` y `src/components/`. **El núcleo nunca importa de
  `src/labs/`, y un laboratorio nunca importa de otro.** Si algo sirve a dos
  laboratorios, se sube al núcleo en una PR aparte.
- Puede usar cualquier librería que necesite (three.js, Tone.js, lo que sea),
  siempre que solo se importe dentro de sus carpetas. Agregarla toca
  `package.json`, y por eso esa PR la revisa Joaquín.
- No toca el esquema de la base, la autenticación ni `/api`. Si necesita datos,
  la query o la migración van en una PR de núcleo primero.

El inicio (`/`) salió del laboratorio de paleta: roki observado por una
máquina. Vive en el núcleo (`src/app/(brand)/page.tsx` y
`src/components/home/`).

## Flujo de trabajo

**Una tarea atómica = una rama = una PR.** No se commitea directo a `main` ni se
acumulan varios cambios en una rama. Ante una tarea grande, lo primero es
proponer el desglose en PRs atómicas.

```bash
scripts/worktree.sh new <tipo>/<slug>   # ../roahoki-<slug>, con deps y .env
cd ../roahoki-<slug>
# trabajar; correr lint, tests y build en local
git push -u origin <tipo>/<slug> && gh pr create
scripts/worktree.sh done <tipo>/<slug>  # cuando la PR se mergea
```

Para apilar una PR sobre otra que todavía no se mergea, se pasa la rama base
como tercer argumento: `scripts/worktree.sh new <tipo>/<slug> origin/<otra>`.

Prefijos de rama: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `style/`,
y `lab/` para los laboratorios (`lab/<slug>-<qué>`). Los worktrees son
hermanos del repo. Al terminar se borran: no se acumulan.

**Revisión según el riesgo.** Una PR es de laboratorio si **todos** sus
archivos están dentro de las carpetas de un mismo laboratorio o de
`project-guide/inspo/`. Esas se mergean solas cuando la CI pasa: el workflow
`auto-merge-labs.yml` las clasifica con `scripts/lib/classify-pr.mjs` y les
activa el mergeo automático. Cualquier otra es de núcleo y la revisa Joaquín.
Eso incluye las que tocan `package.json`, este archivo, `.claude/`, la CI o
`project-guide/`. Un agente nunca mergea una PR de núcleo por su cuenta.

**La descripción de la PR:**

- Núcleo: las cinco secciones de `.github/PULL_REQUEST_TEMPLATE.md`, sin
  excepción. Si hay cambios de UI, capturas antes/después, incluyendo móvil,
  porque el panel es mobile-first.
- Laboratorio: tres secciones bastan: qué se probó, capturas (escritorio y
  móvil) y cómo verlo.

**Las capturas las saca el agente**, no Joaquín. Con el dev server corriendo
en el worktree:

```bash
pnpm screenshots capture --before https://www.roahoki.com /ruta /otra
pnpm screenshots publish <número de PR>   # imprime el markdown para la PR
```

`capture` guarda escritorio (1440) y móvil (390) en `.screenshots/`, con
movimiento reducido salvo que se pase `--motion`. Antes de publicar, el agente
mira las imágenes: es su propia revisión visual. `publish` las sube a la rama
`screenshots` (nunca se mergea) y el markdown va en la descripción de la PR.
La primera vez en una máquina hay que bajar el navegador:
`pnpm exec playwright install chromium`.

## Cómo trabajar con Joaquín

Lo difícil de este sitio no es el código: es decidir cómo se ve y se siente.

**En un laboratorio**, iterar rápido. Antes de construir, una sola ronda corta
de preguntas sobre el caso de uso y el layout, con 2 o 3 alternativas concretas
(`AskUserQuestion`, con previews ASCII si son variantes de layout). Después,
construir una versión rápida, mostrarla en la preview y ajustar sobre lo que
Joaquín ve. No hace falta resolver estados vacíos o de error de un experimento
salvo que importen a la idea.

**En el núcleo**, cuestionar el enfoque antes de codear:

1. **Caso de uso**: quién la usa, en qué momento y qué problema resuelve. ¿Es
   para el visitante o para Joaquín en `/admin`?
2. **Layout**: dónde vive en la página, qué la rodea y cómo se comporta en
   móvil.
3. **Modo de uso**: el flujo paso a paso, con los estados vacío, de carga y de
   error.
4. **Punto de entrada**: por la UI, por el esquema de datos o por una versión
   mínima de punta a punta.

Sin layout resuelto, proponer 2 o 3 alternativas con su trade-off y esperar a
que elija una.

Se arranca directo, sin preguntas, en bugs, refactors, cambios de estilo
puntuales, documentación, cuando el layout y el flujo ya se definieron en la
conversación o cuando Joaquín dice "andá directo" o algo parecido.

## Delegar en subagentes

La sesión principal planifica, decide, habla con Joaquín y hace los commits y
las PRs. El trabajo acotado se delega a los subagentes de `.claude/agents/`,
cada uno con el modelo que su tarea necesita:

| Subagente | Modelo | Cuándo |
| --- | --- | --- |
| `explorer` | Haiku | Búsquedas que obligan a leer muchos archivos y de las que solo importa la conclusión |
| `implementer` | Sonnet | Una tarea con especificación clara: qué archivos, qué hacer y cuándo está terminada. Varias en paralelo si no tocan los mismos archivos |
| `reviewer` | Opus | Antes de abrir toda PR de núcleo |
| `visual-qa` | Sonnet | Toda PR con cambios visibles, antes de publicar las capturas |

**No se delega:**

- Decidir cómo se ve o se siente algo. Es el punto del sitio y se conversa con
  Joaquín.
- Lo que se explica en menos tiempo del que toma hacerlo: cada subagente parte
  sin el contexto de la conversación, y en una tarea chica eso es más lento.
- Preguntarle algo a Joaquín, mergear o cerrar PRs.

Al delegar, el encargo tiene que bastarse solo: el worktree, los archivos, el
criterio de terminado y las decisiones ya tomadas. Lo que devuelve un subagente
se verifica antes de darlo por bueno.

**Estilo de escritura:** nada de guiones largos (—) en textos visibles,
títulos, commits ni documentación. Se usan dos puntos, comas o paréntesis.

## Convenciones de código

- **Todo el código en inglés**: identificadores, funciones, tipos, nombres de
  archivo, tablas, columnas y ramas.
- **Comentarios en español**, breves. Se comenta el *porqué*, no el *qué*. Es
  válido dejar `TODO:` y explicar decisiones de diseño cuando la razón no sea
  evidente leyendo el código.
- **Strings visibles al usuario en español**: son contenido, no código.
- **Commits y descripciones de PR en español**, con prefijo convencional
  (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `style:`, `lab:`).

## Datos

- **Todo acceso a datos pasa por Drizzle.** `supabase-js` queda confinado a
  `src/lib/storage/`; no se usa para consultar tablas.
- **Nunca queries inline en componentes o route handlers.** Van en
  `src/lib/<dominio>/queries.ts` y desde ahí se importan.
- **Los tipos se derivan del esquema** (`$inferSelect` / `$inferInsert`), nunca se
  escriben a mano.
- **Cambios de esquema solo por migración generada con `drizzle-kit` y
  commiteada.** Nunca editar tablas a mano en el dashboard de Supabase: el repo
  es la fuente de verdad del esquema.
- **Toda tabla nueva nace con sus políticas RLS en la misma migración que la
  crea.** Sin RLS queda abierta a internet; con RLS y sin políticas queda
  cerrada. Nunca es lo correcto por defecto.

> Drizzle conecta por Postgres directo y **se salta RLS**. La validación
> server-side es la barrera principal; RLS es la red de seguridad para lo que
> siga usando la anon key desde el browser. Detalle en `STACK.md` §4.3.

## Validación

- **zod para todo input externo.** Los esquemas viven en `src/lib/schemas/` y se
  comparten entre el formulario y el route handler: una sola definición.
- Nunca validar a mano con `if` encadenados en un route handler.

## Render

- **Server Components por defecto.** `"use client"` solo cuando hay interacción
  real (estado, eventos, hooks del browser), y lo más abajo posible en el árbol.
  En un laboratorio que es una experiencia interactiva entera, el cliente puede
  llegar alto; aun así, la página que lo monta es un Server Component.
- Los datos se consultan en el servidor y se pasan como props a los componentes
  de cliente.
- Páginas públicas con contenido de la DB: ISR (`export const revalidate`), no
  render dinámico.

## UI y estilos

- **Núcleo: componentes propios sobre Radix**, con los tokens de
  `src/app/globals.css`. No hay `src/components/ui/` generado por el CLI de
  shadcn y no se va a agregar. No se instalan librerías de UI nuevas en el
  núcleo sin discutirlo antes.
- **Laboratorios: estética libre.** Cada uno puede partir de los tokens de
  `globals.css` o traer su propia hoja desde `src/labs/<slug>/`.
- Tailwind v4, CSS-first: el sistema de diseño está en `@theme inline` dentro de
  `globals.css`. No hay config JS de Tailwind.
- **Movimiento con GSAP**, siempre detrás de `gsap.matchMedia(MOTION_OK)`: con
  movimiento reducido, el contenido se ve quieto y entero. Vale también en los
  laboratorios.
- **Biome** para lint y formato. No ESLint, no Prettier.

## Rutas

- **El sitio es solo en español y sin prefijo de idioma.** Las rutas son
  literales (`/projects`, `/cine`). No se reintroduce i18n.
- **Cada raíz del árbol trae su propio layout.** No hay `src/app/layout.tsx`
  porque cada raíz resuelve su tema por su cuenta:
  - `(brand)`: el inicio (`/`), `/experimentos` y el logbook (`/logbook` y
    `/logbook/[slug]`), con tres colores sobre una cuadrícula de cuaderno
    (`src/components/notebook/notebook.css`) y solo en claro (sin
    `next-themes`). Comparten raíz para que navegar entre ellas no recargue la
    página. El footer está en `(brand)/(inner)`, que es todo menos el inicio.
  - `admin`: el panel, solo en claro y sobre el mismo papel en que se lee, sin
    la cuadrícula.
  - `(site)`: las páginas anteriores (`/experience`, `/projects`, `/teaching`),
    sin links y con el tema del visitante, hasta que el cine las reemplace.
  - `stats` y `cumple`: lo suyo.
  - `(labs)/<slug>`: un layout raíz por laboratorio.
- Si cambia una ruta pública, actualizar `src/lib/public-routes.ts` (alimenta el
  sitemap y `/llms.txt`).
- **El middleware (`src/proxy.ts`) solo atiende `/admin`.** Inyecta el
  `x-pathname` que el layout protegido necesita para armar el `?next=`. Una ruta
  pública nueva no tiene que tocarlo.

## Seguridad

- **`NEXT_PUBLIC_` publica la variable en el bundle del browser.** Ninguna clave
  secreta puede llevar ese prefijo.
- `SUPABASE_SERVICE_ROLE_KEY` y `DATABASE_URL` son solo server-side.
- El panel `/admin` se protege en `src/app/admin/(protected)/layout.tsx`. Todo lo
  que deba estar protegido va dentro de ese route group; no se repite el chequeo
  por página.

## Inspiración

Cuando Joaquín trae un sitio como referencia, se estudia (con REA u otras
herramientas) y lo aprendido queda en `project-guide/inspo/<sitio>.md`, con el
formato de su `README.md`. Se estudian **técnicas**: no se copia el diseño, la
marca, los textos ni los assets de otro sitio.

## Comandos

```bash
pnpm dev         # servidor de desarrollo
pnpm build       # build de producción (verifica tipos)
pnpm lint        # Biome
pnpm typecheck   # tsc, sin el resto del build
pnpm format      # Biome con --write
pnpm test        # Vitest; los de integración piden el Postgres de pruebas:
                 # docker compose -f docker-compose.test.yml up -d
```

El gestor de paquetes es **pnpm**, en la versión que fija `packageManager` en
`package.json`. No se usa npm: dejaría un `package-lock.json` que compite con
`pnpm-lock.yaml`. Los paquetes que necesitan correr scripts al instalarse se
autorizan en `pnpm.onlyBuiltDependencies`.

## Verificaciones

Las reglas que se pueden verificar con una herramienta no dependen de que el
agente se acuerde. Corren en cuatro momentos, del más rápido al más lento:

| Cuándo | Dónde | Qué corre |
| --- | --- | --- |
| Al editar un archivo | Hook de Claude Code (`.claude/hooks/check-edited-file.sh`) | Biome lo formatea y devuelve los errores que quedan |
| Al terminar un turno | Hook de Claude Code (`.claude/hooks/verify-before-stop.sh`) | En cada worktree con código sin commitear: Biome, tipos y límites de arquitectura |
| Al commitear | `.githooks/pre-commit` | Biome sobre lo que está en stage, y tipos |
| En la PR | CI | Lint, tipos, tests con Postgres y build |

- **Nunca se saltan**: nada de `--no-verify` ni de apuntar `core.hooksPath` a
  otro lado. Si una verificación falla, se arregla la causa.
- Los imports prohibidos por carpeta (`supabase-js`, la base, Drizzle) están en
  los `overrides` de `biome.json`. Los límites de los laboratorios, en
  `src/lib/architecture/boundaries.ts`, con su test.
- Una regla nueva de este archivo que se pueda verificar con una herramienta se
  agrega también como verificación.

## Fricciones conocidas

- **Cada worktree tiene su propio `node_modules`**, que arma
  `scripts/worktree.sh`. Con pnpm eso toma segundos porque los paquetes salen
  del store global. Un symlink a un `node_modules` de otra carpeta no sirve:
  Turbopack falla con `Symlink [project]/node_modules is invalid, it points out
  of the filesystem root`.
- **Host de imágenes nuevo = agregarlo a `remotePatterns` en `next.config.ts`**, o
  `next/image` falla en runtime. Esa lista es un allowlist de seguridad.
- **El transaction pooler de Supabase (puerto 6543) exige `prepare: false`** en el
  driver postgres.js. Sin eso las queries fallan de forma confusa.
- **Ese mismo pooler se cuelga con dos queries simultáneas en una conexión.**
  `getDb()` las pone en fila (`src/db/query-queue.ts`), así que `Promise.all`
  funciona; pero **dentro de una transacción solo se usa el `tx`**, nunca
  `getDb()`, o la query espera a la transacción para siempre.
- **Video:** Supabase Storage no transcodifica ni hace streaming adaptativo, y un
  MP4 de celular supera el límite de request de Vercel. Para video se usa
  `src/components/youtube-embed.tsx`.
