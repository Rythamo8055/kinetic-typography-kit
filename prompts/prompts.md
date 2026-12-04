# Prompts

Copy-paste prompts for rebuilding each effect. The code files are the source of truth; these prompts describe the behaviour so an agent can recreate or vary them.

## Master template

```text
Create a [DURATION]s [WIDTH]x[HEIGHT] [FPS]fps HTML canvas overlay for [SOURCE].
Use `kt render` to output a transparent ProRes 4444 .mov, then composite with `kt composite`, `kt matte`, `kt behind`, or `kt stack`.

Effect: [EFFECT NAME / ALIASES]
Text: [WORD] in Anton.
Look: [BLACK CARD / KNOCKOUT / WHITE / TEXTURE / ...]
Timeline: [START → END / SCALE / PAN / FADE]
Constraints: [NO WHITE FILL / NO FADE / VIDEO CONTINUES / ...]
Output: [PATH]
```

Replace `WORD` with your title. The 05/06 demos use a three-letter word; retune `BASE` and `PAN` for a different word.

## 01 — Static knockout

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Full black card with “WORD” punched out of it as a transparent hole (destination-out), so the source video shows through the letters. The text is 460px Anton, centered, with a slow 1.06→1.0 push-in. Hold the card for 2.8s, then fade the black card away over 0.55s; the video is fully revealed. No white fill. Render to ProRes 4444 alpha and composite over the first 5s of the source.
```

## 02 — Growing white

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Black screen with cream “WORD” in Anton. Start at 160px centered, ease it up to 900px over 0.2–2.6s, then fade both the black and the cream text out over 2.2–3.0s so the video is revealed. The video continues underneath. This is the “text zoom reveal” variant.
```

## 03 — Growing knockout

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Full black card with “WORD” punched out as a transparent hole. Start the hole at 160px centered and grow it to 900px over 0.2–2.6s, then fade the black card over 2.2–3.0s. No white fill; the footage shows through the growing letters, then the black fades.
```

## 04 — Fill-to-matte reveal

```text
Create a 5s 1280x720 60fps HTML canvas overlay. Black card with a transparent “WORD” hole. Draw a cream “WORD” over the hole at the same size, starting at 160px and growing to 900px. Fade the cream fill out over 0.9–1.8s so the footage appears through the letters, then fade the black card over 2.2–3.0s. The source plays continuously behind.
```

## 05 — Zoom-through

```text
Create a 6s 1280x720 60fps HTML canvas overlay. Full black card with “WORD” punched out as a transparent hole. Start at 160px centered. Keep scaling exponentially to 80× over 0.2–4.8s, and pan the text so the left stem of the target letter lands on the frame center. At the end the whole frame is inside that stroke, so the footage fills the screen. NO white fill, NO fade of the black card; the black is pushed outside the frame by the growing letter. The video continues underneath the whole time. Hold the final full-video state for the last 1.2s. Render to ProRes 4444 alpha and composite over the first 6s of the source.
```

## 06 — Video matte (dual video)

```text
Create a 6s 1280x720 60fps white-on-transparent mask: “WORD” starts at 160px, scales exponentially to 80× over 0.2–4.8s, and pans so the target letter’s left stem lands at the frame center. No black card. Render to ProRes 4444 alpha.

Then composite two videos with ffmpeg: video A inside the mask, video B (a nature clip) outside.
[2:v]format=rgba,alphaextract[m];
[0:v][m]alphamerge[fg];
[1:v][fg]overlay=0:0:format=auto,format=yuv420p[v]
No fade; A fills the frame at the end. Swap A/B to reveal the outside video instead.
```

Or with the CLI:

```bash
kt matte INSIDE.mp4 OUTSIDE.mp4 MASK.mov -o output/portal.mp4 --duration 6
```

## 07 — Text behind subject

```text
Create a 5s 1280x720 30fps HTML canvas overlay: the word “STORY” in Anton (cream #F2EFE4), sized to fill most of the frame, enters from the right over 0.15–1.65s, holds centered behind the subject until 2.95s, then exits left over 2.95–4.70s. Transparent background. Render to ProRes 4444 alpha.

Make a person matte from the source with MediaPipe Selfie Multiclass (white = person, black = background). Then composite:
background → text overlay → subject cutout (source + matte), so the text is occluded by the person. Keep the source audio optional. No fades.
```

Or with the CLI:

```bash
kt roto SOURCE.mp4 -o out/matte.mp4 --duration 5
kt behind SOURCE.mp4 out/text.mov out/matte.mp4 -o output/behind.mp4 --duration 5
```

## 08 — Multi-plane + tracked tag

```text
Create three 5s 1280x720 30fps overlays for one 5s talking-head clip:
1. Back: “STORY” in cream Anton, 380px, enters from the right 0.2–2.3s, holds 2.3–3.4s, exits left 3.4–5.0s.
2. Front: “IN MOTION” in gold (#E8B04B), 86px, wide tracking, crosses left-to-right 0.35–4.4s near the bottom.
3. Tracked tag: “TRACK” in cream, following a point on the left forearm starting at (400, 590), offset (−150, −80), with a dot and a thin leader line.

Make a person matte. Composite in this order:
background → back text → subject cutout → front text → tracked tag.
No fades. The tracked tag is a front layer.
```

Or with the CLI:

```bash
kt render back-word.html  -o out/back.mov  --text STORY
kt render front-word.html -o out/front.mov --text "IN MOTION"
kt track SOURCE.mp4 -o out/track.mov --text TRACK --x 400 --y 590 \
  --offset-x -150 --offset-y -80 --duration 5
kt stack SOURCE.mp4 out/matte.mp4 \
  --back out/back.mov --front out/front.mov --front out/track.mov \
  -o output/multi-plane.mp4 --duration 5
```

## 09 — Variable-font pulse

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “PULSE” in Archivo Variable (cream #F2EFE4). Animate the weight axis continuously from 120 to 900 and back twice over 5s, with a subtle horizontal scale from 0.94 to 1.07. No cuts, no fills, no background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## 10 — 3D extrude

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “DEPTH” in Anton, cream face, 28 dark offset copies stepping down-right to fake a 3D extrusion, a thin gold edge, and a slow yaw/scale. No background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## 11 — Grain / texture

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “GRAIN” in Anton. Fill the letters with a cream paper texture (seeded noise + fibers), add a soft paper shadow and a subtle red/cyan misregistration, and animate the texture drifting inside the glyphs. No background. Render to ProRes 4444 alpha and composite over a dark warm stage.
```

## 12 — Audio-reactive

```text
Create a 5s 1280x720 30fps transparent canvas overlay with “BASS” in Archivo Variable. Analyse a 120 BPM track into a per-frame RMS envelope, and drive weight (150–900), scale, gold glow and a level line from it. No background. Render to ProRes 4444 alpha and composite over a dark warm stage with the beat.
```

Or with the CLI:

```bash
kt audio assets/beat.wav -o code/envelope.js --duration 5 --fps 30
kt render code/audio-pulse.html -o out/audio-pulse.mov --duration 5
kt composite assets/stage.mp4 out/audio-pulse.mov -o output/audio-pulse.mp4 \
  --duration 5 --audio assets/beat.wav
```

## One-line briefs (for a human editor)

```text
Knockout-text zoom-through: the word is punched out of black so the footage shows through the letters; it keeps growing, we zoom through the letter stroke, and the video fills the frame. No fade, no white fill.
```

```text
Dual-video text matte: a second video replaces the black plate, video A plays inside the growing word mask, and A takes over the frame. No fade.
```

```text
Text behind subject: the person is cut out with a subject matte, the word passes behind them, and the head and body occlude the type. No green screen.
```

```text
Multi-plane text: a big slow word sits behind the subject, a small fast word sits in front, and a tracked tag follows the hand. The speed difference sells the depth.
```

```text
Variable-font pulse: one word breathes from hairline to black, twice. No movement, just the letterforms changing weight.
```

```text
3D extrude: the word is a chunky slab of offset copies, slowly yawing like a physical object.
```

```text
Grain/texture type: the letters are printed on paper — grain, fibers, a soft shadow and a faint RGB misregistration.
```

```text
Audio-reactive type: every kick pushes the word heavier, larger and brighter, with a level line underneath.
```

## Search terms for tutorials

- `knockout text reveal After Effects`
- `text matte transition Premiere Pro`
- `zoom through text transition`
- `text portal effect CapCut`
- `background-clip text video CSS`
- `clipping mask text video`
- `through the letter transition`
- `video matte transition After Effects`
- `video in text after effects`
- `two video text mask`
- `dual video text matte`
- `text behind subject after effects`
- `text behind person roto`
- `subject matte text`
- `roto text effect`
- `mediapipe selfie segmentation`
- `RobustVideoMatting`
- `Cutie video object segmentation`
- `multi-plane text after effects`
- `parallax typography`
- `tracked text after effects`
- `motion tracking text tag`
- `text attached to subject`
- `variable font animation after effects`
- `3d extruded text after effects`
- `paper texture text effect`
- `audio reactive text after effects`
- `text to the beat tutorial`
