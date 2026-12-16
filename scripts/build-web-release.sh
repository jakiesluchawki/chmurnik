#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
RELEASE_DIR="$ROOT/release"
CYBERFOLKS_ZIP="$RELEASE_DIR/chmurnik-cyberfolks.zip"

cd "$ROOT"
npm test
node --test pages-proby/*.test.mjs pages-nowy/*.test.mjs pages-en/*.test.mjs
npm run check:lessons
npm run check:links

mkdir -p "$RELEASE_DIR"
STAGE=$(mktemp -d "$RELEASE_DIR/.web-XXXXXX")
trap 'rm -f "$STAGE/cloud.zip"; rmdir "$STAGE"' EXIT

npm run build:cloud
(
  cd build/web-wyprawy
  test -s pogoda-preview/index.html
  test -s pogoda-preview/bundle-manifest.json
  test -s service-worker.js
  test -s support-en.html
  test -s privacy-en.html
  zip -q -r "$STAGE/cloud.zip" .
)

npm run build:pages
test -s dist/pogoda-preview/index.html
test -s dist/pogoda-preview/bundle-manifest.json
node pages-proby/build.mjs
node pages-nowy/build.mjs
node pages-nowy/build.mjs --english
test -s dist/en/index.html
test -s dist/start/index.html
mv "$STAGE/cloud.zip" "$CYBERFOLKS_ZIP"

printf '\nReady:\n  Cyber_Folks: %s\n  GitHub Pages build: %s\n' \
  "$CYBERFOLKS_ZIP" \
  "$ROOT/dist"
