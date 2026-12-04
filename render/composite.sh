#!/usr/bin/env bash
# Composite a transparent effect .mov over a source video.
# Usage: bash render/composite.sh <source.mp4> <overlay.mov> <out.mp4> [duration=5] [audio.wav]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

SRC="${1:-}"
OVL="${2:-}"
OUT="${3:-}"
DUR="${4:-5}"
AUDIO="${5:-}"

if [[ -z "$SRC" || -z "$OVL" || -z "$OUT" ]]; then
  echo "usage: bash render/composite.sh <source.mp4> <overlay.mov> <out.mp4> [duration=5] [audio.wav]" >&2
  exit 2
fi

mkdir -p "$(dirname "$OUT")"

if [[ -n "$AUDIO" ]]; then
  FADE="$(python3 -c "import sys; print(max(0.0, float(sys.argv[1]) - 0.5))" "$DUR")"
  ffmpeg -y -t "$DUR" -i "$SRC" -i "$OVL" -i "$AUDIO" \
    -filter_complex "[1:v]format=yuva444p10le[ov];[0:v][ov]overlay=0:0:format=auto,format=yuv420p[v];[2:a]afade=t=out:st=${FADE}:d=0.5[a]" \
    -map "[v]" -map "[a]" -c:v libopenh264 -b:v 6M -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
else
  ffmpeg -y -t "$DUR" -i "$SRC" -i "$OVL" \
    -filter_complex "[1:v]format=yuva444p10le[ov];[0:v][ov]overlay=0:0:format=auto,format=yuv420p[v]" \
    -map "[v]" -c:v libopenh264 -b:v 6M -movflags +faststart -shortest "$OUT"
fi

echo "wrote $OUT"
