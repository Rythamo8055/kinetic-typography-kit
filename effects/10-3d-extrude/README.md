# 10 — 3D extrude

**Also called:** extruded type, fake 3D text, block type, long-shadow type, chunky type.

**What it does:** **DEPTH** is built from 28 offset copies stepping down-right, with a cream face, a dark side, a gold edge and a slow yaw. The camera move is small so the extrusion does the work.

This is deliberately **tactile, not glossy**: a heavy slab of type, not a chrome render.

**Timeline (5s, 30fps):**

- Slow yaw from −0.03 to +0.03 rad.
- Slow horizontal scale breathing.
- The extrusion stays fixed; only the whole word rotates/scales.

## Files

| Path | What |
|---|---|
| `code/extrude.html` | canvas overlay (`?text=` supported) |
| `out/extrude.mov` | rendered ProRes 4444 alpha |
| `preview/contact.jpg` | 0.5s / 1.5s / 2.5s / 3.5s / 4.5s |
| `preview/frame.jpg` | hero frame at 2.5s |
| `output/extrude.mp4` | 5s sample over the dark stage |

## Recreate

```bash
cd /home/rythamo/data/kinetic-typography

node bin/kt.js render effects/10-3d-extrude/code/extrude.html \
  -o effects/10-3d-extrude/out/extrude.mov \
  --duration 5 --text DEPTH

node bin/kt.js composite assets/stage.mp4 \
  effects/10-3d-extrude/out/extrude.mov \
  -o effects/10-3d-extrude/output/extrude.mp4 \
  --duration 5
```

## Prompt

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “DEPTH” in Anton, cream face, 28 dark offset copies stepping down-right to fake a 3D extrusion, a thin gold edge, and a slow yaw/scale. No background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## Notes

- This is a **2D fake**: each copy is offset by `DX`/`DY`. Change `DEPTH`, `DX`, `DY` for a deeper or tighter block.
- For true 3D geometry, lighting and bevels, use Three.js; this version is deliberately fast and deterministic.
- The effect accepts `--text`; longer words auto-shrink via `SIZE`.
- The gold edge is a stroke on the front face; remove it for a cleaner slab.
