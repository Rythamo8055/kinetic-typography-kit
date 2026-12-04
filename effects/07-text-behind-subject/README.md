# 07 — Text behind subject

**Also called:** text behind person, text behind object, roto text, subject matte, occlusion text, depth layering, holdout text.

**What it does:** A word slides **behind a person** (or object). The subject is cut out with a matte and composited on top of the text, so the word is hidden by the head, hair and body — no green screen and no manual frame-by-frame masking.

The sample uses 5s of the talking-head source, with **STORY** in Anton:

- **0.15–1.65s** — enters from the right.
- **1.65–2.95s** — holds behind the subject.
- **2.95–4.70s** — exits left.
- **4.70–5.00s** — clean plate.

This is a **sandwich composite**: background → text → subject cutout. The subject is duplicated from the source, so the background and the cutout are always in sync.

## Prompt

```text
Create a 5s 1280x720 30fps HTML canvas overlay: the word “STORY” in Anton (cream #F2EFE4), sized to fill most of the frame, enters from the right over 0.15–1.65s, holds centered behind the subject until 2.95s, then exits left over 2.95–4.70s. Transparent background. Render to ProRes 4444 alpha.

Make a person matte from the source with MediaPipe Selfie Multiclass (white = person, black = background). Then composite:
background → text overlay → subject cutout (source + matte), so the text is occluded by the person. Keep the source audio optional. No fades.
```

## Files

| Path | What |
|---|---|
| `code/text-behind.html` | sliding word overlay (transparent, `?text=` supported) |
| `../../src/roto.py` | standalone MediaPipe person-matte generator (`kt roto`) |
| `out/text-behind.mov` | rendered alpha overlay |
| `out/matte.mp4` | grayscale person matte |
| `preview/contact.jpg` | 0.5s / 1.5s / 2.5s / 3.5s / 4.5s |
| `preview/frame.jpg` | hero frame at 1.5s |
| `preview/matte.jpg` | matte at 1.5s |
| `output/text-behind-subject.mp4` | 5s sample, silent |

## Recreate

```bash
cd /home/rythamo/data/kinetic-typography
SOURCE="/home/rythamo/data/talking-head-edits/source.mp4"

# 1. text overlay (5s, 30fps)
node bin/kt.js render \
  effects/07-text-behind-subject/code/text-behind.html \
  effects/07-text-behind-subject/out/text-behind.mov \
  --duration 5 --text STORY

# 2. person matte (first run downloads ~8 MB to ~/.cache/kt)
node bin/kt.js roto "$SOURCE" \
  -o effects/07-text-behind-subject/out/matte.mp4 \
  --duration 5 --fps 30 --width 1280 --height 720

# 3. background -> text -> subject
node bin/kt.js behind "$SOURCE" \
  effects/07-text-behind-subject/out/text-behind.mov \
  effects/07-text-behind-subject/out/matte.mp4 \
  -o effects/07-text-behind-subject/output/text-behind-subject.mp4 \
  --duration 5 --fps 30
```

Add `--audio track.wav` to `kt behind` for a music bed or the original voice.

## Manual ffmpeg equivalent

`kt behind` runs this graph:

```text
[0:v]scale=1280:720,fps=30,trim=duration=5,setpts=PTS-STARTPTS,split=2[bg][fg];
[2:v]scale=1280:720,fps=30,trim=duration=5,setpts=PTS-STARTPTS,format=gray[m];
[fg][m]alphamerge[subject];
[1:v]scale=1280:720,fps=30,trim=duration=5,setpts=PTS-STARTPTS[text];
[bg][text]overlay=0:0:format=auto[withtext];
[withtext][subject]overlay=0:0:format=auto,format=yuv420p[v]
```

Map `[v]`, add audio if needed, encode H.264.

## Matte options

| Method | Quality | Cost | Use when |
|---|---|---|---|
| **MediaPipe Selfie Multiclass** (default) | Good hair/body edges, soft alpha | CPU, ~30s per 5s at 720p | Talking heads, fast drafts |
| **RobustVideoMatting (RVM)** | Better hair and fine edges, temporal | PyTorch + GPU recommended; GPL-3.0 | Production talking heads |
| **Cutie** | Promptable object/character segmentation | PyTorch; heavier setup | Game characters, products, non-human subjects |
| **Manual roto** | Best control | Slow | Tricky occlusion or props |

MediaPipe is the zero-install path: `python3 -m pip install mediapipe opencv-python numpy`. RVM and Cutie are documented at their repos if you need a cleaner edge.

## Notes

- **Source and matte must match** resolution, fps and duration. `kt behind` rescales both to `--width`/`--height` and trims to `--duration`, but mismatched timing will drift.
- The matte is **luma**, not alpha: white = subject, black = background. `kt behind` applies it with `alphamerge`.
- The text overlay can be any transparent `.mov`/`.webm` — not just this HTML.
- If the subject is partly transparent (hair, motion blur), the text shows through slightly. That is usually desirable.
- The demo is 30fps because the source is 29.97fps. For 60fps footage, render the text at 60fps and use `--fps 60`.
- Text behind a **game character** works the same way; use Cutie or a manual matte, since MediaPipe is trained on people.
