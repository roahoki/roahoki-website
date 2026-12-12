#!/usr/bin/env bash
# Stop: antes de que Claude dé por terminado el turno, en cada worktree con
# código sin commitear corren Biome, los tipos y los límites de arquitectura.
# Si algo falla, Claude sigue trabajando con el error a la vista.
set -uo pipefail

input=$(cat)
# Si este turno ya se bloqueó una vez, no se bloquea de nuevo: sin esto, un
# error que Claude no puede arreglar solo dejaría el turno en loop.
[[ $(jq -r '.stop_hook_active // false' <<<"$input") == true ]] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
report=""

while read -r dir; do
  [[ -x $dir/node_modules/.bin/biome ]] || continue
  # Solo cuenta el código: un .env o un script personal sin trackear no.
  changed=$(git -C "$dir" status --porcelain --untracked-files=all |
    grep -E '\.(ts|tsx|js|jsx|mjs|json|css)$' || true)
  [[ -n $changed ]] || continue

  cd "$dir" || continue
  if ! out=$(node_modules/.bin/biome check --max-diagnostics=10 . 2>&1); then
    report+=$'\n'"== $dir: Biome"$'\n'"$out"
  fi
  if ! out=$(node_modules/.bin/tsc --noEmit 2>&1); then
    report+=$'\n'"== $dir: tipos"$'\n'"$(head -40 <<<"$out")"
  fi
  if ! out=$(node_modules/.bin/vitest run src/lib/architecture 2>&1); then
    report+=$'\n'"== $dir: límites de arquitectura"$'\n'"$(grep -E 'reason|file|specifier' <<<"$out" | head -30)"
  fi
done < <(git worktree list --porcelain | awk '/^worktree /{print $2}')

if [[ -n $report ]]; then
  echo "Hay errores en código sin commitear. Arreglalos antes de terminar:$report" >&2
  exit 2
fi
