# 01 — Static knockout

**Also called:** knockout text, knockout typography, text matte, see-through text, `background-clip: text`.

**What it does:** A full black card with a large **1MB** punched out of it. The source plays through the letters. The card holds, then fades away.

**Timeline (5s):**
- 0.0–2.8s: black card, transparent 1MB hole; slow 1.06→1.0 push-in.
- 2.8–3.35s: the black card fades out.
- 3.35–5.0s: full video.

**Prompt:**

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Full black card with “1MB” punched out as a transparent hole (destination-out), so the source video shows through the letters. Text 460px Anton, centered, with a slow 1.06→1.0 push-in. Hold 2.8s, then fade the black card away over 0.55s. No white fill. Render to ProRes 4444 alpha and composite over the first 5s of the source.
```

**Files:**

| Path | What |
|---|---|
| `code/static-knockout.html` | canvas source |
| `preview/frame.jpg` | the hold, full frame |
| `preview/contact.jpg` | 1s/2s/2.9s/3.2s/4s/4.8s |
| `output/static-knockout.mp4` | 5s sample, with intro audio |
| `out/` | rendered alpha `.mov` lands here |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4"
AUDIO="/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"

bash render/render.sh \
  effects/01-static-knockout/code/static-knockout.html \
  effects/01-static-knockout/out/static-knockout.mov

bash render/composite.sh \
  "$SOURCE" \
  effects/01-static-knockout/out/static-knockout.mov \
  effects/01-static-knockout/output/static-knockout.mp4 \
  5 "$AUDIO"
```

**Notes:**
- This is the first experiment; it fades the black out. For the no-fade push-out, use 05.
- The renderer’s alpha check may fail on this mostly-opaque card; `render.sh` accepts the output if the `.mov` exists.
