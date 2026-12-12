#!/usr/bin/env bash
# Crea o cierra el worktree de una tarea, hermano del repo.
#
#   scripts/worktree.sh new <tipo>/<slug> [base]   rama nueva desde origin/main
#                                                  (o desde [base]), con
#                                                  dependencias y .env listos
#   scripts/worktree.sh done <tipo>/<slug>         borra el worktree y la rama local
#
# El worktree queda en ../roahoki-<slug>. Funciona desde cualquier worktree.
set -euo pipefail

usage() {
  echo "Uso: scripts/worktree.sh new|done <tipo>/<slug> [base]" >&2
  exit 1
}

[[ $# -eq 2 || $# -eq 3 ]] || usage
action=$1
branch=$2
# La base distinta de main sirve para apilar una PR sobre otra que no se mergeó.
base=${3:-origin/main}
[[ $branch =~ ^(feat|fix|chore|docs|refactor|style|lab)/[a-z0-9-]+$ ]] || {
  echo "La rama tiene que ser <tipo>/<slug> en minúsculas, con tipo feat, fix, chore, docs, refactor, style o lab." >&2
  exit 1
}

# El primer worktree de la lista es la copia principal: de ahí salen los .env.
main_dir=$(git worktree list --porcelain | awk '/^worktree /{print $2; exit}')
target="$(dirname "$main_dir")/roahoki-${branch#*/}"

case $action in
  new)
    git -C "$main_dir" fetch --quiet origin
    git -C "$main_dir" worktree add --quiet "$target" -b "$branch" "$base"
    # Los .env no se versionan; sin ellos el dev server no llega a la base.
    for env_file in .env .env.local; do
      if [[ -f "$main_dir/$env_file" ]]; then cp "$main_dir/$env_file" "$target/"; fi
    done
    # pnpm reutiliza su store global: instalar es copiar enlaces, no descargar.
    (cd "$target" && pnpm install --frozen-lockfile --prefer-offline)
    echo "$target"
    ;;
  done)
    git -C "$main_dir" worktree remove --force "$target"
    # -d y no -D: si la rama no está mergeada ni subida, git se niega y avisa.
    git -C "$main_dir" branch -d "$branch"
    ;;
  *)
    usage
    ;;
esac
