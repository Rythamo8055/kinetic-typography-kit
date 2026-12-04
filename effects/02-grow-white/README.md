# 02 — Growing white

**Also called:** text zoom reveal, text scale reveal, type reveal.

**What it does:** Black screen, cream **1MB** starts small, grows toward the camera, then the black and text fade away.

**Timeline (5s):**
- 0–0.15s: text fades in at 160px.
- 0.2–2.6s: 160px → 900px, ease-in-out.
- 2.2–3.0s: black + cream text fade out.
- 3.0–5.0s: full video.

**Prompt:**

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Black screen with cream “1MB” in Anton. Start at 160px centered, ease it up to 900px over 0.2–2.6s, then fade both the black and the cream text out over 2.2–3.0s so the video is revealed. The video continues underneath.
```

**Files:**

| Path | What |
|---|---|
| `code/grow-white.html` | canvas source |
| `preview/contact.jpg` | 0.4s/1.2s/2.0s/2.6s/3.2s/4.2s |
| `output/grow-white.mp4` | 5s sample, with intro audio |
| `out/` | rendered alpha `.mov` lands here |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4"
AUDIO="/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"

bash render/render.sh \
  effects/02-grow-white/code/grow-white.html \
  effects/02-grow-white/out/grow-white.mov

bash render/composite.sh \
  "$SOURCE" \
  effects/02-grow-white/out/grow-white.mov \
  effects/02-grow-white/output/grow-white.mp4 \
  5 "$AUDIO"
```

**Notes:**
- The text is solid cream; this is the variant the later no-white experiments replaced.
- The alpha check will report 0% see-through for the black card; expected. `render.sh` accepts it.
