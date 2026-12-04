# 05 — Knockout-text zoom-through

**Status:** current chosen direction.
**Also called:** transparent text-matte zoom reveal, letter zoom, through-the-letter transition, text portal (short-form name).

**What it does:** Black card with a transparent **1MB** hole. The hole starts small and keeps growing; the text is panned so the frame ends inside the left stroke of the **M**. The black is never faded — it is pushed outside the frame by the growing letter. The source plays underneath the whole time.

**Timeline (6s):**
- 0.0–0.2s: small 160px “1MB” hole, centered.
- 0.2–4.8s: exponential scale 1× → 80×; pan `54 × (s − 1)` px so the M’s left stem lands on the frame center.
- ~4.5s: the frame is entirely inside the stroke; the whole picture is video.
- 4.8–6.0s: hold the full-video state.

**Prompt:**

```text
Create a 6s 1280x720 60fps HTML canvas overlay. Full black card with “1MB” punched out as a transparent hole. Start at 160px centered. Keep scaling exponentially to 80× over 0.2–4.8s, and pan the text so the left stem of the M lands on the frame center. At the end the whole frame is inside that stroke, so the gameplay fills the screen. NO white fill, NO fade of the black card; the black is pushed outside the frame by the growing letter. The video continues underneath the whole time. Hold the final full-video state for the last 1.2s.
```

**Parameters in the code:**

| Constant | Value | Meaning |
|---|---|---|
| `BASE` | 160 | starting font size |
| `MAXS` | 80 | final scale multiplier (160 × 80 = 12,800px equivalent) |
| `PAN` | 54 | base-px offset from text center to the M’s left stem; `dx = PAN × (s − 1)` |
| `DUR` | 6 | seconds |
| scale curve | `Math.pow(80, p)` | p = 0→1 over 0.2–4.8s; slow at first, fast at the end |

Why pan into the M stem: a full-frame **no-fade** reveal needs the frame to end inside a solid glyph stroke. If the text stays centered, the M’s V gap and the gaps between 1/M/B remain black. Panning into the stem lets the black leave the frame without an alpha fade.

**Files:**

| Path | What |
|---|---|
| `code/zoom-through.html` | canvas source |
| `preview/contact.jpg` | 0.5s/1.5s/2.5s/3.5s/4.5s/5.5s |
| `output/zoom-through.mp4` | 6s sample, with intro audio |
| `out/` | rendered alpha `.mov` lands here |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/1mb-arcade/classics/videos/all-100-games-60fps-2x.mp4"
AUDIO="/home/rythamo/1mb-arcade/classics/videos/youtube-edit/final_audio.wav"

bash render/render.sh \
  effects/05-zoom-through/code/zoom-through.html \
  effects/05-zoom-through/out/zoom-through.mov

bash render/composite.sh \
  "$SOURCE" \
  effects/05-zoom-through/out/zoom-through.mov \
  effects/05-zoom-through/output/zoom-through.mp4 \
  6 "$AUDIO"
```

**Notes:**
- No white fill, no fade. The black is opaque every frame; the hole grows until it covers the frame.
- The text becomes an abstract stroke near the end; that is the zoom-through, not a bug.
- If you want the **whole “1MB” to stay visible** with black gaps, use 03 or 04 (they fade the black). If you want a no-fade full-video end, 05 is the only variant here.
- The renderer’s alpha check may pass or fail depending on the frame; `render.sh` accepts the `.mov` if it exists.
