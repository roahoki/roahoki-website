# Tech Stack Details

- Framework: Next.js 16 (App Router, React 19)
- Lenguaje: TypeScript (strict, alias `@/*` → `src/*`)
- Styling: Tailwind CSS v4 (CSS-first, `@theme` en `src/app/globals.css`)
- UI: componentes propios sobre Radix UI, con los tokens de Shadcn/ui
- Backend: Supabase (Postgres)
- Linter/Formatter: Biome (No ESLint, No Prettier)
- Deploy: Vercel

## Decisiones

**Tailwind v4 sin config JS.** El sistema de diseño vive en `globals.css` con
`@theme inline`. El `tailwind.config.ts` heredado de v3 y el `components.json`
del CLI de shadcn se borraron en diciembre de 2026: ninguno se usaba.

**Paleta y tipografía de roahoki como tokens.** La marca (brand book §5.3 y
§5.4) vive en `globals.css`: la paleta en `:root` (`paper`, `ink`, `faded`,
`rule`, `leaf`, `bottle`, nombres en inglés de fondo, texto, atenuado, borde,
acento y botella) y los estilos de texto como utilidades `text-*`
(`text-entry-title`, `text-card-meta`…) que traen tamaño, interlineado, tracking
y peso juntos. `src/lib/brand/palette.ts` repite los hex porque el CSS no puede
importar TypeScript; su test compara ambos y verifica la tabla de contrastes del
brand book. Solo hay paleta clara. Bricolage Grotesque se carga desde
`src/lib/fonts.ts` con el eje `opsz`, así el tamaño óptico lo pone el navegador.
Conviven con los tokens de Shadcn mientras existan páginas con el diseño anterior.

**El logo es código, no imágenes.** `src/components/brand/` tiene la figura
(`LogoMark`, que elige el grosor de trazo según el tamaño, como pide el brand
book), dibujada con trazos en `currentColor`, y el logo completo (`Logo`): la
figura cerca de la palabra "roahoki" en Bricolage Bold, que es texto real. Los dos
toman el color del texto que los rodea. Los trazos de la figura salen de los SVG
de la marca y viven en `paths.ts`. El favicon (`src/app/icon.svg`) es un SVG estático que repite esos
trazos y pasa a crema con el navegador en oscuro; un test avisa si se
desincroniza. El ícono de iOS (`apple-icon.tsx`) se genera con `next/og` porque
iOS no acepta SVG.

**Movimiento con GSAP.** El movimiento es parte de la marca, no adorno: se
eligió GSAP sobre CSS solo o Motion porque sus plugins (DrawSVG, SplitText,
ScrollTrigger, Flip, Draggable) resuelven justo lo que el sitio quiere hacer —el
logo es de trazos y se puede dibujar— y desde que Webflow lo compró son todos
gratis. Las curvas y duraciones son tokens en `src/lib/motion/tokens.ts`. GSAP
vive en componentes de cliente chicos con `useGSAP`; las páginas siguen siendo
Server Components. Todo gesto pasa por `gsap.matchMedia(MOTION_OK)`: con
movimiento reducido o sin JS, el contenido se ve quieto y entero.

**Shadcn sin `components/ui/`.** Se adoptaron los tokens y convenciones, pero los
componentes se escriben a mano sobre Radix en vez de generarse con el CLI. Del
scaffold original de v0 quedaban 24 paquetes `@radix-ui/*` y 14 librerías más
(formularios, carrusel, gráficos, toasts) que nunca se usaron; se quitaron en
diciembre de 2026. Quedan los tres Radix en uso: `alert-dialog`, `dialog` y
`dropdown-menu`.

**Auth del panel.** Comparación directa contra `ADMIN_PASSWORD` y cookie
`httpOnly` validada en el layout del route group `(protected)`. Es deliberadamente
mínimo: un solo usuario, sin tabla de sesiones.

**Middleware = `proxy.ts`, solo para `/admin`.** Renombrado así en Next 16.
Atrapaba todo el sitio para resolver el prefijo de idioma, y cada ruta pública
nueva había que acordarse de excluirla del matcher —un fallo silencioso caro—.
Al quitar next-intl le queda un solo trabajo: inyectar el `x-pathname` que el
layout protegido lee para armar el `?next=` del redirect al login. El matcher
pasó de lista de exclusiones a `/admin/:path*`.

**Un idioma, sin prefijo de ruta.** El sitio se sirve solo en español: no hay
`[locale]`, ni archivos de mensajes, ni selector de idioma. El texto vive en el
JSX de cada componente. Las URLs viejas (`/es/...`, `/en/...`) se redirigen con
301 desde `next.config.ts`.

**Un layout raíz por zona.** `(brand)` sirve el home (que hoy es el logbook) y
las entradas con la marca nueva; `(site)`, las páginas anteriores; `admin`,
`stats` y `cumple` traen el suyo, y cada laboratorio tiene el propio en
`(labs)/<slug>`. Son `<html>` distintos a propósito: `(brand)` y el panel van
con la marca y solo en claro, `(site)` y `stats` siguen el tema del visitante
hasta rediseñarse, y un laboratorio puede verse como quiera sin tocar al resto.

**Núcleo y laboratorios.** Desde diciembre de 2026 el sitio es un espacio para
probar ideas artísticas, no solo un portafolio con logbook. Los experimentos
viven aislados en `src/app/(labs)/<slug>/`, `src/labs/<slug>/` y
`public/labs/<slug>/`, con estética libre y mergeo sin revisión; el resto es el
núcleo, que sigue la marca y pasa por revisión. El porqué está en
`FRAMEWORK.md`.

## Entorno

Variables documentadas en `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` saltea RLS:
solo server-side, nunca bajo `NEXT_PUBLIC_`.

## Herramientas

Este repo es 100% personal y está aislado del toolkit organizacional de Buk:
sus dos plugins (`claude-toolkit` y `shared`) y su telemetría están
desactivados en `.claude/settings.json`. No aplican convenciones de commits, PR
ni narrativa de Buk.
