# roahoki-website

Sitio personal de Joaquín Peralta: un espacio para probar ideas artísticas y su
presencia online. Tiene un logbook de notas, un panel privado en `/admin` y
laboratorios: experimentos aislados, cada uno con su propia estética.

## Puesta en marcha

```bash
corepack enable              # activa pnpm en la versión de package.json
pnpm install
cp .env.example .env.local   # completar credenciales
pnpm dev                     # http://localhost:3000
```

Las variables de entorno están documentadas en `.env.example`.

## Dónde está cada cosa

- [`CLAUDE.md`](CLAUDE.md): las reglas del repo, para personas y agentes.
- [`project-guide/`](project-guide/): el stack explicado, las decisiones
  vigentes, cómo trabajamos con agentes, pendientes e ideas.
