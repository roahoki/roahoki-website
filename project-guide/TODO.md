# TODO

Pendientes del ciclo actual. Las ideas sin fecha van en `BACKLOG.md`.

## Seguridad

- [ ] **Rotar credenciales de Supabase y `ADMIN_PASSWORD`.** Hasta el 2026-08-05
      el repo exportaba telemetría con `OTEL_LOG_TOOL_CONTENT`/`TOOL_DETAILS`
      activos, y los valores reales aparecen en `tool_result`/`tool_use` de la
      sesión del 2026-07-28: la `service_role`, la anon key y la password del
      panel salieron hacia un endpoint externo. Rotar las tres.
- [ ] Definir `ADMIN_SESSION_SECRET` en Vercel. No bloquea nada: sin ella la
      clave de firma se deriva de `ADMIN_PASSWORD`. Con un secreto propio,
      rotar la password no cierra las sesiones abiertas.
- [ ] Rate limiting en `POST /api/testimonials`: hoy es un endpoint público sin
      límite.

## Framework

El porqué está en `FRAMEWORK.md`. Una PR por fila, en este orden.

| # | Rama | Contenido |
| --- | --- | --- |
| 1 ✅ #89 | `docs/nueva-direccion` | Las dos capas, revisión según el riesgo y forma de trabajo en `CLAUDE.md`; `FRAMEWORK.md`; roadmaps terminados al archivo; toolkit de Buk apagado |
| 2 ✅ | `chore/pnpm` | npm → pnpm, para que un worktree nuevo tarde segundos y comparta dependencias. Verificar que Turbopack lo acepte. Script que crea el worktree listo para trabajar |
| 3 ✅ | `chore/cops` | Imports prohibidos por carpeta en Biome (`supabase-js`, base de datos, límites de laboratorios); revisión de tipos aparte del build; pre-commit; hooks de Claude Code que corren Biome al editar y no dejan terminar con lint, tipos o tests rotos |
| 4 ✅ | `chore/capturas` | Playwright saca capturas de escritorio y móvil (local contra producción) y las publica en la PR |
| 5 ✅ | `chore/agentes` | Subagentes en `.claude/agents/` (explorar, implementar, revisar, capturas), cada uno con su modelo, y las reglas de cuándo delegar |
| 6 ✅ | `chore/auto-merge-labs` | Un workflow que clasifica la PR por sus carpetas y activa el mergeo automático si es de laboratorio |
| 7 ✅ | `chore/podar-deps` | Sacar los `@radix-ui/*` sin uso, `components.json` y `tailwind.config.ts` |

- [x] Configurar GitHub para el mergeo automático: permitirlo en el repo y
      exigir el check `check` en `main`. Los comandos están en la PR #94.

## Después del framework

- [x] `lab/soy-un-fatalista`: la experiencia del álbum de easykid (PR #101).
- ~~`lab/cine`: el portafolio que se siente como ir al cine.~~ Se probó en la
  PR #103 y se descartó: el portafolio no va por ahí.
