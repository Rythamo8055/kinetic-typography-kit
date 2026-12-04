# 04 — Fill-to-matte reveal

**Also called:** text-fill dissolve, knockout reveal, text matte reveal.

**What it does:** Black card with a transparent **1MB** hole. A cream **1MB** sits over the hole; as it grows, the cream fill dissolves so the gameplay appears through the letters, then the black fades.

**Timeline (5s):**
- 0–0.15s: cream text fades in, 160px.
- 0.2–2.6s: text grows 160px → 900px.
- 0.9–1.8s: cream fill dissolves; the game shows through the letters.
- 2.2–3.0s: black card fades out.
- 3.0–5.0s: full video.

**Prompt:**

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Black card with a transparent “1MB” hole. Draw a cream “1MB” over the hole at the same size, starting at 160px and growing to 900px. Fade the cream fill out over 0.9–1.8s so the gameplay appears through the letters, then fade the black card over 2.2–3.0s. The source plays continuously behind.
```

**Files:**

| Path | What |
|---|---|
| `code/grow-reveal.html` | canvas source |
| `preview/contact.jpg` | 0.4s/1.2s/1.8s/2.4s/3.1s/4.2s |
| `preview/frame-1.25.jpg` | the fill starting to dissolve |
| `preview/frame-1.8.jpg` | the letters as transparent windows |
| `output/grow-reveal.mp4` | 5s sample, with intro audio |
| `out/` | rendered alpha `.mov` lands here |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4"
AUDIO="/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"

bash render/render.sh \
  effects/04-grow-reveal/code/grow-reveal.html \
  effects/04-grow-reveal/out/grow-reveal.mov

bash render/composite.sh \
  "$SOURCE" \
  effects/04-grow-reveal/out/grow-reveal.mov \
  effects/04-grow-reveal/output/grow-reveal.mp4 \
  5 "$AUDIO"
```

**Notes:**
- This is the bridge between the white version (02) and the transparent version (05).
- It still fades the black. For no fade, use 05.
