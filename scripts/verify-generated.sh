#!/bin/sh
set -eu

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

cp src/grammar.json src/node-types.json src/parser.c "$tmp_dir"
npm run generate >/dev/null

for artifact in grammar.json node-types.json parser.c; do
  if ! cmp -s "$tmp_dir/$artifact" "src/$artifact"; then
    echo "generated parser artifact is stale: src/$artifact" >&2
    exit 1
  fi
done
