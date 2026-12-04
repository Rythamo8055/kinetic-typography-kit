# 11 — Grain / texture type

**Also called:** paper texture type, print grain, analog type, risograph type, textured lettering.

**What it does:** **GRAIN** is filled with a generated paper/grain tile that slowly drifts inside the letters. A soft paper shadow and a subtle red/cyan misregistration make it feel printed rather than rendered.

This is the 2026 reaction against sterile, glossy type: grain, fibers, and a little imperfection.

**Timeline (5s, 30fps):**

- The paper texture drifts diagonally inside the glyphs.
- The word breathes by ~1%.
- The RGB fringe stays fixed at ±3px.

## Files

| Path | What |
|---|---|
| `code/grain-type.html` | canvas overlay (`?text=` supported) |
| `out/grain-type.mov` | rendered ProRes 4444 alpha |
| `preview/contact.jpg` | 0.5s / 1.5s / 2.5s / 3.5s / 4.5s |
| `preview/frame.jpg` | hero frame at 2.5s |
| `output/grain-type.mp4` | 5s sample over the dark stage |

## Recreate

```bash
cd /home/rythamo/data/kinetic-typography

node bin/kt.js render effects/11-grain-texture/code/grain-type.html \
  -o effects/11-grain-texture/out/grain-type.mov \
  --duration 5 --text GRAIN

node bin/kt.js composite assets/stage.mp4 \
  effects/11-grain-texture/out/grain-type.mov \
  -o effects/11-grain-texture/output/grain-type.mp4 \
  --duration 5
```

## Prompt

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “GRAIN” in Anton. Fill the letters with a cream paper texture (noise + fibers), add a soft paper shadow and a subtle red/cyan misregistration, and animate the texture drifting inside the glyphs. No background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## Notes

- The texture is a **seeded 256×256 tile** generated once in the browser; the render is deterministic.
- `pattern.setTransform()` moves the texture inside the text without moving the text itself.
- Increase the dark specks (`rnd() < 0.025`) or fiber opacity for a dirtier print; reduce them for a cleaner paper.
- The RGB fringe is optional; remove the `globalCompositeOperation = 'screen'` block for pure cream type.
