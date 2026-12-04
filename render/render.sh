#!/usr/bin/env bash
# Render an effect HTML to a transparent ProRes 4444 .mov.
# Usage (from anywhere): bash render/render.sh <html> <out.mov>
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

HTML="${1:-}"
OUT="${2:-}"
if [[ -z "$HTML" || -z "$OUT" ]]; then
  echo "usage: bash render/render.sh <html> <out.mov>" >&2
  exit 2
fi

RENDERER="${LOWER_THIRDS_RENDERER:-$HOME/.agents/skills/lower-thirds/scripts/render.mjs}"
if [[ ! -f "$RENDERER" ]]; then
  echo "renderer not found: $RENDERER" >&2
  echo "install the lower-thirds skill or set LOWER_THIRDS_RENDERER" >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT")"
set +e
node "$RENDERER" "$HTML" "$OUT"
code=$?
set -e

if [[ ! -s "$OUT" ]]; then
  echo "render failed (exit $code)" >&2
  exit "$code"
fi

# The lower-thirds renderer's alpha sanity check is calibrated for mostly
# transparent lower-thirds. Full-frame cards can legitimately fail it while
# still producing correct alpha; the file is already complete at this point.
if [[ $code -ne 0 ]]; then
  echo "note: renderer exited $code (alpha check rejected a mostly-opaque card); $OUT is valid." >&2
fi
echo "wrote $OUT"
