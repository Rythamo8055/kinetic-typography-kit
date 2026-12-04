# Render & composite

The library uses the installed **`lower-thirds`** skill renderer:

```text
~/.agents/skills/lower-thirds/scripts/render.mjs
```

It loads the HTML in headless Chromium, calls `window.draw(frame)` for every frame, reads `canvas.toDataURL('image/png')`, pipes the frames into ffmpeg and writes **ProRes 4444 with alpha** (`.mov`).

## Render an effect

```bash
cd /home/rythamo/data/kinetic-typography
bash render/render.sh effects/05-zoom-through/code/zoom-through.html effects/05-zoom-through/out/zoom-through.mov
```

`render.sh`:

- `cd`s to the library root, so `playwright-core` resolves from `node_modules/`
- creates the output directory
- tolerates the renderer’s alpha sanity-check exit for mostly-opaque/full-frame cards, as long as the `.mov` exists
- prints the output path

Set a different renderer path if the skill lives elsewhere:

```bash
LOWER_THIRDS_RENDERER=/path/to/render.mjs bash render/render.sh <html> <out.mov>
```

## Composite over a source

```bash
bash render/composite.sh \
  "/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4" \
  effects/05-zoom-through/out/zoom-through.mov \
  effects/05-zoom-through/output/zoom-through.mp4 \
  6 \
  "/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"
```

Arguments:

```text
composite.sh <source.mp4> <overlay.mov> <out.mp4> [duration=5] [audio.wav]
```

- `duration` trims the source and overlay to the sample length.
- `audio` is optional. If given, it is faded out over the last 0.5s.
- The overlay and source must have the same dimensions (the library effects are 1280×720).
- Encoding uses `libopenh264` because this ffmpeg build has no `libx264`. On another machine you can swap in `libx264`.

## Requirements

- Node 18+
- `npm install` in the library root (`playwright-core`)
- Chromium: the cached/installed browser is used; if missing, `npx playwright install chromium`
- ffmpeg with `libopenh264`
- Anton TTF in `assets/` (the HTML also loads Google Fonts as a fallback)

## Alpha check note

`render.mjs` checks the middle frame and expects a mostly transparent lower-third. These cards are intentionally mostly black, so the check can report `0% see-through` or a low percentage and exit non-zero. The `.mov` is already written and is valid. `render.sh` accepts it; always verify one composited frame.

## Other formats

`render.mjs` chooses the output by extension:

| Extension | Codec | Alpha |
|---|---|---|
| `.mov` | ProRes 4444 | yes |
| `.webm` | VP9 / yuva420p | yes |
| `.mp4` | H.264 | no |

For an editor that needs alpha, `.mov` is the safe choice. For web/OBS, `.webm` is smaller.
