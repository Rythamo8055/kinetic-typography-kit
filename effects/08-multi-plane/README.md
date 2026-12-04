# 08 — Multi-plane text (parallax + tracking)

**Also called:** multi-layer text, parallax typography, foreground/background text, tracked text tag, motion-tracked label, depth-layered type.

**What it does:** Three text planes around one subject:

1. **Back word** — large “STORY” behind the person, moving slowly right-to-left.
2. **Subject** — the person cut out with the 07 matte.
3. **Front word** — smaller gold “IN MOTION” in front of the person, moving fast left-to-right.
4. **Tracked tag** — “TRACK” with a dot and leader line, following the left forearm/hand.

The different directions and speeds create **parallax**: the back word feels far away, the front word feels close, and the tracked tag feels attached to the subject.

**Timeline (5s, 30fps):**

- **Back “STORY”** — enters 0.2–2.3s, holds 2.3–3.4s, exits 3.4–5.0s.
- **Front “IN MOTION”** — crosses left-to-right 0.35–4.4s.
- **Tracked “TRACK”** — follows a point starting at `(400, 590)`, with a −150/−80 offset, for the full 5s.

## Layer order

```text
background
  → back text      (behind subject)
  → subject cutout
  → front text     (in front of subject)
  → tracked tag    (front, on top)
```

`kt stack` takes any number of `--back` and `--front` layers in the order you pass them.

## Files

| Path | What |
|---|---|
| `code/back-word.html` | slow “STORY” layer |
| `code/front-word.html` | fast gold “IN MOTION” layer |
| `out/back.mov` | rendered back layer |
| `out/front.mov` | rendered front layer |
| `out/track.mov` | tracked “TRACK” tag (ProRes 4444) |
| `out/track.json` | tracked point per frame |
| `preview/track.png` | first tracked-text frame (alpha on black) |
| `preview/frame.jpg` | hero frame at 2.5s |
| `preview/contact.jpg` | 0.5s / 1.5s / 2.5s / 3.5s / 4.5s |
| `output/multi-plane.mp4` | 5s sample, silent |

## Recreate

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/data/talking-head-edits/source.mp4"
MATTE="effects/07-text-behind-subject/out/matte.mp4"

# 1. slow back word
node bin/kt.js render effects/08-multi-plane/code/back-word.html \
  -o effects/08-multi-plane/out/back.mov --duration 5 --text STORY

# 2. fast front word
node bin/kt.js render effects/08-multi-plane/code/front-word.html \
  -o effects/08-multi-plane/out/front.mov --duration 5 --text "IN MOTION"

# 3. tracked tag (point on the left forearm, tag to the left)
node bin/kt.js track "$SOURCE" \
  -o effects/08-multi-plane/out/track.mov \
  --text TRACK --x 400 --y 590 \
  --offset-x -150 --offset-y -80 \
  --duration 5 --fps 30 \
  --preview effects/08-multi-plane/preview/track.png \
  --json effects/08-multi-plane/out/track.json

# 4. multi-plane composite
node bin/kt.js stack "$SOURCE" "$MATTE" \
  --back effects/08-multi-plane/out/back.mov \
  --front effects/08-multi-plane/out/front.mov \
  --front effects/08-multi-plane/out/track.mov \
  -o effects/08-multi-plane/output/multi-plane.mp4 \
  --duration 5 --fps 30
```

If the matte is missing:

```bash
node bin/kt.js roto "$SOURCE" -o "$MATTE" --duration 5 --fps 30
```

## How `kt stack` works

```text
[0:v]scale=1280:720,fps=30,trim=5,setpts=PTS-STARTPTS,split=2[bg][fg];
[1:v]scale=1280:720,fps=30,trim=5,setpts=PTS-STARTPTS,format=gray[m];
[fg][m]alphamerge[subject];
[2:v]...[back0]; [bg][back0]overlay...[b0];
[b0][subject]overlay...[s];
[3:v]...[front0]; [s][front0]overlay...[f0];
[4:v]...[front1]; [f0][front1]overlay...,format=yuv420p[v]
```

- `--back` layers are composited **before** the subject.
- `--front` layers are composited **after** the subject.
- Multiple layers are composited in the order given.
- The matte is grayscale (white = subject), same as `kt behind`.

## How `kt track` works

- Tracks one point with OpenCV Lucas–Kanade optical flow.
- Smooths with a 5-frame median + EMA (`--smooth`, default 0.55).
- Renders a text tag, a dot at the tracked point, and a leader line.
- Outputs a full-frame ProRes 4444 `.mov`, ready for `--front` in `kt stack`.
- `--x`/`--y` are in **output pixels** (1280×720 by default).
- `--preview` saves the first text frame; `--json` saves the per-frame point.

## Notes

- Pick a **textured** point (collar, hand, watch, logo). Plain black shirts give optical flow little to grab.
- If tracking drifts, try a different point, raise `--smooth`, or shorten the clip.
- If the point is occluded or leaves the frame, the tracker holds the last position.
- The tracked tag is a normal alpha layer; use it in `--front` for a UI-style label, or `--back` if the subject should hide it.
- For 60fps footage, render the text layers at 60fps and pass `--fps 60` to both `kt track` and `kt stack`.
