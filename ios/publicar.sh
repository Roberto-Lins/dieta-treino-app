#!/usr/bin/env bash
# Publica a versão de iPhone no GitHub Pages (grátis), pelo ramo gh-pages. Cada publicação fica no histórico do ramo.
# Uso: ios/publicar.sh            publica o que está em main
#      ios/publicar.sh --voltar   volta para a publicação anterior
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
git fetch -q origin; pai=$(git rev-parse -q --verify origin/gh-pages || true)
if [ "${1:-}" = --voltar ]; then
  [ -n "$pai" ] || { echo "Nada publicado ainda."; exit 1; }
  arvore=$(git rev-parse "$pai~1^{tree}"); msg="Volta para a publicação anterior"
else
  [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "Antes, envie as mudanças com ./subir.sh."; exit 1; }
  tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
  apk=$(gh release view --json assets -q '[.assets[].url | select(endswith(".apk"))][0]')
  python3 ios/montar.py "$tmp/site" "$apk"
  export GIT_INDEX_FILE="$tmp/indice"; git --work-tree="$tmp/site" add -A .; arvore=$(git write-tree); unset GIT_INDEX_FILE
  msg="Publica $(git log -1 --format='%h %s')"
fi
novo=$(git commit-tree "$arvore" ${pai:+-p "$pai"} -m "$msg"); git push -q origin "$novo:refs/heads/gh-pages"
echo "Enviado. Em um ou dois minutos: https://roberto-lins.github.io/dieta-treino-app/"
