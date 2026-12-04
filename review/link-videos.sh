#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p review/videos

link() {
  ln -sf "../../effects/$1/output/$2" "review/videos/$3"
}

link 01-static-knockout static-knockout.mp4 01-static-knockout.mp4
link 02-grow-white grow-white.mp4 02-grow-white.mp4
link 03-grow-knockout grow-knockout.mp4 03-grow-knockout.mp4
link 04-grow-reveal grow-reveal.mp4 04-grow-reveal.mp4
link 05-zoom-through zoom-through.mp4 05-zoom-through.mp4
link 06-video-matte video-matte-sample.mp4 06-video-matte.mp4
link 07-text-behind-subject text-behind-subject.mp4 07-text-behind-subject.mp4
link 08-multi-plane multi-plane.mp4 08-multi-plane.mp4
link 09-variable-font-pulse variable-pulse.mp4 09-variable-font-pulse.mp4
link 10-3d-extrude extrude.mp4 10-3d-extrude.mp4
link 11-grain-texture grain-type.mp4 11-grain-texture.mp4
link 12-audio-reactive audio-pulse.mp4 12-audio-reactive.mp4

echo "Linked 12 videos in review/videos/"
