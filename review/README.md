# Review folder

One place to watch every final clip.

## Open the gallery

Open [`index.html`](index.html) in a browser:

```bash
xdg-open review/index.html
# or
python3 -m http.server 8080
# then http://localhost:8080/review/
```

The gallery has category filters and a search box. Videos are click-to-play; only **12 — Audio-reactive** has sound.

## Videos in one folder

`review/videos/` contains symlinks to every final MP4, named by effect. It is local-only and gitignored, so the repo does not duplicate 30+ MB of video.

Recreate the links any time:

```bash
bash review/link-videos.sh
```

## The set

| # | Effect | Category | Length | File |
|---|---|---|---|---|
| 01 | Static knockout | matte | 5s | [`static-knockout.mp4`](../effects/01-static-knockout/output/static-knockout.mp4) |
| 02 | Growing white | matte | 5s | [`grow-white.mp4`](../effects/02-grow-white/output/grow-white.mp4) |
| 03 | Growing knockout | matte | 5s | [`grow-knockout.mp4`](../effects/03-grow-knockout/output/grow-knockout.mp4) |
| 04 | Fill-to-matte reveal | matte | 5s | [`grow-reveal.mp4`](../effects/04-grow-reveal/output/grow-reveal.mp4) |
| 05 | Zoom-through | matte | 6s | [`zoom-through.mp4`](../effects/05-zoom-through/output/zoom-through.mp4) |
| 06 | Video matte | matte | 6s | [`video-matte-sample.mp4`](../effects/06-video-matte/output/video-matte-sample.mp4) |
| 07 | Text behind subject | subject | 5s | [`text-behind-subject.mp4`](../effects/07-text-behind-subject/output/text-behind-subject.mp4) |
| 08 | Multi-plane + tracking | subject | 5s | [`multi-plane.mp4`](../effects/08-multi-plane/output/multi-plane.mp4) |
| 09 | Variable-font pulse | type | 5s | [`variable-pulse.mp4`](../effects/09-variable-font-pulse/output/variable-pulse.mp4) |
| 10 | 3D extrude | type | 5s | [`extrude.mp4`](../effects/10-3d-extrude/output/extrude.mp4) |
| 11 | Grain / texture | type | 5s | [`grain-type.mp4`](../effects/11-grain-texture/output/grain-type.mp4) |
| 12 | Audio-reactive | audio | 5s | [`audio-pulse.mp4`](../effects/12-audio-reactive/output/audio-pulse.mp4) |

## Review notes

- Every clip is 1280×720. 01–04 and 09–12 are 30fps; 05–06 are 60fps.
- The 5s typography clips (09–12) sit on `assets/stage.mp4`, a dark gradient with grain and vignette.
- The audio-reactive clip uses `assets/beat.wav`, a synthetic 120 BPM beat.
- To swap a clip, replace the file in `effects/<id>/output/` and keep the same filename; the gallery picks it up automatically.
- To add a new effect, add a card to `index.html` and a `link` line to `link-videos.sh`.
