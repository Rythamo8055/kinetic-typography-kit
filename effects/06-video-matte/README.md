# 06 — Video matte (dual video)

**Also called:** dual-video text matte, video matte composite, video-in-text, two-source text portal, track-matte composite.

**What it does:** The black plate is replaced by a **second video**. A white word mask decides what shows where: **video A plays inside the letters**, **video B fills the rest**. The mask grows and zooms through the target letter; A takes over the frame. No black, no fade.

The sample uses:
- **A** — the first 6s of the 100-game montage (Paddle Duel / Nibble / Brick Buster)
- **B** — the project’s pixel-ocean loop, [`assets/nature-ocean.mp4`](../../assets/nature-ocean.mp4), rendered from `ocean_waves_loop.gif`

So the 2D games play inside the text window while the ocean fills the outside; at the end the 2D games fill the frame. Swap B for any forest / river / mountain clip.

**Timeline (6s):**
- 0.2–4.8s: white word mask grows 160px → 80×; pans into the target letter’s left stem.
- 4.8–6.0s: mask covers the frame; A is the full picture; B is gone.

**Prompt:**

```text
Create a 6s 1280x720 60fps white-on-transparent mask: “WORD” starts at 160px, scales exponentially to 80× over 0.2–4.8s, and pans so the target letter’s left stem lands at the frame center. No black card. Render to ProRes 4444 alpha.

Then composite two videos with ffmpeg: video A inside the mask, video B outside.
[2:v]format=rgba,alphaextract[m];
[0:v][m]alphamerge[fg];
[1:v][fg]overlay=0:0:format=auto,format=yuv420p[v]
No fade; A fills the frame at the end.
```

**Files:**

| Path | What |
|---|---|
| `code/mask-zoom.html` | white text mask (transparent background) |
| `out/mask-zoom.mov` | rendered alpha mask |
| `preview/contact.jpg` | 0.5s/1.5s/2.5s/3.5s/4.5s/5.5s |
| `output/video-matte-sample.mp4` | 6s sample, with intro audio |

**Recreate:**

```bash
cd /home/rythamo/data/kinetic-typography
INSIDE="INSIDE.mp4"
OUTSIDE="assets/nature-ocean.mp4"
AUDIO="AUDIO.wav"

# 1. white-on-alpha mask
node bin/kt.js render \
  effects/06-video-matte/code/mask-zoom.html \
  effects/06-video-matte/out/mask-zoom.mov

# 2. dual-video composite (A inside, B outside)
node bin/kt.js matte "$INSIDE" "$OUTSIDE" \
  effects/06-video-matte/out/mask-zoom.mov \
  -o effects/06-video-matte/output/video-matte-sample.mp4 \
  --duration 6 --audio "$AUDIO"
```

The CLI runs this graph:

```text
[2:v]scale=1280:720,fps=60,trim=duration=6,setpts=PTS-STARTPTS,format=rgba,alphaextract[m];
[0:v]scale=1280:720,fps=60,trim=duration=6,setpts=PTS-STARTPTS[inside];
[1:v]scale=1280:720,fps=60,trim=duration=6,setpts=PTS-STARTPTS[outside];
[inside][m]alphamerge[fg];
[outside][fg]overlay=0:0:format=auto,format=yuv420p[v]
```

**Notes:**
- **A** and **B** must match the mask dimensions (1280×720 here). `kt matte` rescales them.
- Swap A/B to reveal the outside nature clip at the end instead.
- If B is shorter than the mask, loop it with `-stream_loop -1` in a manual ffmpeg command.
- The ocean B is 6s and already 60fps; any nature clip can replace it.
- The black is gone entirely; the mask’s alpha decides between A and B.
- `kt matte` expects an **alpha mask** (white text on transparent), not a grayscale matte.
