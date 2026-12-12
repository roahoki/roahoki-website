#!/usr/bin/env bash
# PostToolUse de Edit y Write: Biome formatea el archivo recién editado y, si
# queda un error de lint, se lo devuelve a Claude para que lo corrija en el
# momento y no al final del turno.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty')
[[ -n $file && -f $file ]] || exit 0
case $file in
  *.ts | *.tsx | *.js | *.jsx | *.mjs | *.json | *.css) ;;
  *) exit 0 ;;
esac

# El archivo puede estar en cualquier worktree: Biome corre desde el suyo.
root=$(git -C "$(dirname "$file")" rev-parse --show-toplevel 2>/dev/null) || exit 0
biome="$root/node_modules/.bin/biome"
[[ -f $root/biome.json && -x $biome ]] || exit 0

cd "$root"
"$biome" check --write --no-errors-on-unmatched "$file" >/dev/null 2>&1
if ! output=$("$biome" check --no-errors-on-unmatched --max-diagnostics=10 "$file" 2>&1); then
  echo "Biome encontró errores en $file que no se arreglan solos:" >&2
  echo "$output" >&2
  exit 2
fi
