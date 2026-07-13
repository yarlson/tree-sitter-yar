#!/bin/sh
set -eu

yar_repo="${YAR_REPO:-../yar}"
revision="$(tr -d '[:space:]' <YAR_REVISION)"

if ! git -C "$yar_repo" cat-file -e "$revision^{commit}"; then
  echo "declared YAR revision is unavailable: $revision" >&2
  exit 1
fi

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

git -C "$yar_repo" archive "$revision" testdata | tar -x -C "$tmp_dir"
find "$tmp_dir/testdata" -name '*.yar' -print0 |
  xargs -0 tree-sitter parse --quiet --stat >"$tmp_dir/parse.log" 2>&1
cat "$tmp_dir/parse.log"

if grep -Eq '\((ERROR|MISSING)( |\[)' "$tmp_dir/parse.log"; then
  echo "Tree-sitter failed to parse fixtures at YAR revision $revision" >&2
  exit 1
fi
