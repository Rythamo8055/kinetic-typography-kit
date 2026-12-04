# 03 — Growing knockout

**Also called:** knockout text zoom, transparent text zoom, text portal zoom (early version).

**What it does:** Black card with a transparent **1MB** hole. The hole starts small and grows; the black fades away.

**Timeline (5s):**
- 0.2–2.6s: hole grows 160px → 900px, ease-in-out.
- 2.2–3.0s: black card fades out.
- 3.0–5.0s: full video.

**Prompt:**

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Full black card with “1MB” punched out as a transparent hole. Start the hole at 160px centered and grow it to 900px over 0.2–2.6s, then fade the black card over 2.2–3.0s. No white fill; the game shows through the growing letters, then the black fades.
```

**Files:**

| Path | What |
|---|---|
| `code/grow-knockout.html` | canvas source |
| `preview/contact.jpg` | 0.4s/1.2s/2.0s/2.6s/3.2s/4.2s |
| `output/grow-knockout.mp4` | 5s sample, with intro audio |
| `out/` | rendered alpha `.mov` lands here |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4"
AUDIO="/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"

bash render/render.sh \
  effects/03-grow-knockout/code/grow-knockout.html \
  effects/03-grow-knockout/out/grow-knockout.mov

bash render/composite.sh \
  "$SOURCE" \
  effects/03-grow-knockout/out/grow-knockout.mov \
  effects/03-grow-knockout/output/grow-knockout.mp4 \
  5 "$AUDIO"
```

**Notes:**
- The text is transparent from frame one; there is no white/cream stage.
- It still fades the black at the end. For the no-fade push-out, use 05.
