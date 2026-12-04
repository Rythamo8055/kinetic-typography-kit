# Kinetic Typography Kit

Type-led video effects built as **HTML canvas overlays** and composited with **ffmpeg**. Works with any footage — talking heads, gameplay, product shots, music videos.

Only the overlay goes through a browser. The source video is processed by ffmpeg, so renders stay fast and memory-low compared with a full HTML video framework.

**npm:** `kinetic-typography-kit` · **CLI:** `kt` · **Repo:** [Rythamo8055/kinetic-typography-kit](https://github.com/Rythamo8055/kinetic-typography-kit)

## Install

> **Version note:** the repo is at **0.3.0**; npm `latest` is **0.1.0** until the next publish.

```bash
# latest code from the repo (0.3.0)
npm i -D github:Rythamo8055/kinetic-typography-kit

# npm registry (0.1.0 until the next publish)
npm i -D kinetic-typography-kit

npx kt --help
```

Local development:

```bash
cd /home/rythamo/data/kinetic-typography
npm install
npm link          # optional: exposes `kt` globally
kt --help
```

Publishing and install-from-GitHub steps are in [`PUBLISHING.md`](PUBLISHING.md).

## Commands

| Command | What it does |
|---|---|
| `kt render <html> -o <out.mov>` | HTML canvas → ProRes 4444 alpha (or `.webm` alpha, or `.mp4`) |
| `kt composite <source> <overlay> -o <out.mp4>` | One source + one transparent overlay |
| `kt matte <inside> <outside> <mask> -o <out.mp4>` | **Dual-video text matte:** video A inside the alpha mask, video B outside |
| `kt behind <source> <text> <matte> -o <out.mp4>` | **Text behind subject:** background → text → subject cutout |
| `kt stack <source> <matte> -o <out.mp4> --back <text> [--back ...] --front <text> [--front ...]` | **Multi-plane text:** background → back text → subject → front text |
| `kt track <video> -o <text.mov> --x <px> --y <px>` | Track a point and render a text tag + leader line |
| `kt roto <video> -o <matte.mp4>` | Person matte with MediaPipe (optional Python dependency) |
| `kt init <name>` | Scaffold a new effect folder |
| `kt list` | List bundled effects |

### Quick start

```bash
# 1. Render a transparent overlay
npx kt render code/my-effect.html out/my-effect.mov --duration 5 --text "STORY"

# 2. Composite it over footage
npx kt composite SOURCE.mp4 out/my-effect.mov output/my-effect.mp4 --duration 5

# 3. Dual-video text matte (A inside, B outside)
npx kt matte INSIDE.mp4 OUTSIDE.mp4 MASK.mov -o output/portal.mp4 --duration 6

# 4. Text behind subject
npx kt roto SOURCE.mp4 -o out/matte.mp4 --duration 5
npx kt behind SOURCE.mp4 out/text.mov out/matte.mp4 -o output/behind.mp4 --duration 5

# 5. Multi-plane + tracked tag
npx kt track SOURCE.mp4 -o out/tag.mov --text TRACK --x 400 --y 590 --duration 5
npx kt stack SOURCE.mp4 out/matte.mp4 \
  --back out/back.mov --front out/front.mov --front out/tag.mov \
  -o output/stack.mp4 --duration 5
```

`kt render`, `kt behind`, `kt stack` and `kt track` accept `--text` for pages/tags that read it. `kt behind`, `kt stack` and `kt matte` accept `--audio track.wav` for a music bed or voiceover.

## Effects

| # | Effect | Also called | Code | Output | Preview |
|---|---|---|---|---|---|
| 01 | **Static knockout** — a large transparent hole that fades out | knockout text, text matte, `background-clip: text` | [`code/static-knockout.html`](effects/01-static-knockout/code/static-knockout.html) | [`output/static-knockout.mp4`](effects/01-static-knockout/output/static-knockout.mp4) | [`preview/contact.jpg`](effects/01-static-knockout/preview/contact.jpg) |
| 02 | **Growing white** — cream text starts small, grows, black + text fade | text zoom reveal | [`code/grow-white.html`](effects/02-grow-white/code/grow-white.html) | [`output/grow-white.mp4`](effects/02-grow-white/output/grow-white.mp4) | [`preview/contact.jpg`](effects/02-grow-white/preview/contact.jpg) |
| 03 | **Growing knockout** — transparent text starts small, grows, black fades | knockout text zoom | [`code/grow-knockout.html`](effects/03-grow-knockout/code/grow-knockout.html) | [`output/grow-knockout.mp4`](effects/03-grow-knockout/output/grow-knockout.mp4) | [`preview/contact.jpg`](effects/03-grow-knockout/preview/contact.jpg) |
| 04 | **Fill-to-matte reveal** — cream fill dissolves so footage appears through the letters, then black fades | fill dissolve, knockout reveal | [`code/grow-reveal.html`](effects/04-grow-reveal/code/grow-reveal.html) | [`output/grow-reveal.mp4`](effects/04-grow-reveal/output/grow-reveal.mp4) | [`preview/contact.jpg`](effects/04-grow-reveal/preview/contact.jpg) |
| 05 | **Zoom-through** — transparent text keeps growing and zooms through a stroke; the frame becomes full video. **No fade, no white.** | knockout-text zoom-through, text portal, through-the-letter transition | [`code/zoom-through.html`](effects/05-zoom-through/code/zoom-through.html) | [`output/zoom-through.mp4`](effects/05-zoom-through/output/zoom-through.mp4) | [`preview/contact.jpg`](effects/05-zoom-through/preview/contact.jpg) |
| 06 | **Video matte** — a second video replaces the black plate; video A plays inside the growing text mask, video B fills the rest; A takes over at the end. **No black, no fade.** | dual-video text matte, video matte composite, video-in-text, two-source text portal | [`code/mask-zoom.html`](effects/06-video-matte/code/mask-zoom.html) | [`output/video-matte-sample.mp4`](effects/06-video-matte/output/video-matte-sample.mp4) | [`preview/contact.jpg`](effects/06-video-matte/preview/contact.jpg) |
| 07 | **Text behind subject** — a word slides behind a person; the subject matte hides it behind the head, hair and body. | text behind person/object, roto text, subject matte, occlusion text, depth layering | [`code/text-behind.html`](effects/07-text-behind-subject/code/text-behind.html) | [`output/text-behind-subject.mp4`](effects/07-text-behind-subject/output/text-behind-subject.mp4) | [`preview/contact.jpg`](effects/07-text-behind-subject/preview/contact.jpg) |
| 08 | **Multi-plane + tracking** — a big slow word behind, a small fast word in front, and a tracked tag following the hand. | multi-layer text, parallax typography, tracked label, depth-layered type | [`back-word.html`](effects/08-multi-plane/code/back-word.html) · [`front-word.html`](effects/08-multi-plane/code/front-word.html) | [`output/multi-plane.mp4`](effects/08-multi-plane/output/multi-plane.mp4) | [`preview/contact.jpg`](effects/08-multi-plane/preview/contact.jpg) |

**05 is the no-fade push-out. 06 is the dual-video version. 07 is the subject-occlusion effect. 08 adds parallax and tracked text.** 01–04 are kept because they document the evolution and are useful in other cuts.

The 05/06 demos were tuned around a **three-letter word**; retune `BASE`/`PAN` when changing the word. 07 and 08 are parameterized with `--text`.

## The four composite types

1. **Single overlay** — `kt composite SOURCE OVERLAY`
   The overlay is alpha-blended over the source. Used by 01–05.

2. **Dual video** — `kt matte INSIDE OUTSIDE MASK`
   The mask’s alpha chooses between two videos: A inside the letters, B outside. Used by 06.

3. **Text behind subject** — `kt behind SOURCE TEXT MATTE`
   Background → text → subject cutout. The subject is duplicated from the source, so the text is occluded by the person. Used by 07.

4. **Multi-plane** — `kt stack SOURCE MATTE --back ... --front ...`
   Background → any number of back text layers → subject → any number of front text layers. Used by 08.

## Pipeline

```text
effects/<id>/code/<name>.html      canvas window.draw(frame)
        │
        ▼
kt render                          canvas.toDataURL per frame → ffmpeg ProRes 4444
        │
        ▼
effects/<id>/out/<name>.mov        transparent alpha overlay
        │
        ├── kt composite           source + overlay
        ├── kt matte               inside + outside + alpha mask
        ├── kt behind              source + overlay + subject matte
        └── kt stack               source + back layers + subject + front layers
        │
        ▼
effects/<id>/output/<name>.mp4     final clip
```

`kt track` generates an alpha text layer from a tracked point; feed it to `kt stack` as a `--front` or `--back` layer.

The `render/` scripts are legacy repo helpers that use the installed `lower-thirds` skill (`render/render.sh`, `render/composite.sh`). The npm CLI uses the bundled `src/render.js`, so package consumers do not need that skill.

## Requirements

- Node 18+
- `ffmpeg` with `libopenh264` or `libx264`; `libass` if you also burn ASS subtitles
- `playwright-core` (`npm install` here)
- Chromium: `npx playwright install chromium`, or install Chrome and let the CLI find it (`CHROME_PATH`, `--chrome`)
- **Optional for `kt roto`:** Python 3 + `mediapipe`, `opencv-python`, `numpy`
  ```bash
  python3 -m pip install mediapipe opencv-python numpy
  ```
  The selfie model auto-downloads (~8 MB) to `~/.cache/kt/`.
- **Optional for `kt track`:** Python 3 + `opencv-python`, `numpy`, `pillow`
  ```bash
  python3 -m pip install opencv-python numpy pillow
  ```
- Anton (SIL OFL 1.1) — `assets/Anton-Regular.ttf`; the HTMLs fall back to Google Fonts

## Gotchas

- **`kt matte` expects an alpha mask**, not a grayscale matte: white text on a transparent background (the output of `kt render`). `kt behind` expects the opposite: a **grayscale** matte where white = subject.
- **Source and matte must match** resolution, fps and duration. `kt behind` and `kt stack` rescale and trim both, but mismatched timing drifts.
- **`kt stack` order:** `--back` layers go behind the subject; `--front` layers go in front. Repeated flags are composited in the order given (first back = bottom-most, first front = behind later fronts).
- **`kt track` needs a textured point.** `--x`/`--y` are in output pixels. Use `--preview` and `--json` to check the point before a long render. If it drifts, raise `--smooth` or pick a different point.
- **`libx264` may be missing** in this ffmpeg build; the CLI detects `libopenh264` and falls back to it.
- **Font path:** effect HTMLs reference `../../../assets/Anton-Regular.ttf` from `effects/<id>/code/`. `kt init` puts the font at `assets/` next to `code/`, so its template uses `../assets/`.
- **Canvas size:** the bundled effects are 1280×720. Change `W`/`H` for other sources; the overlay must match the source size.
- **No fade ≠ no black** in 01–04: the black card is opaque until the letter hole covers the frame. 05 and 06 push the black outside the frame instead.
- **Alpha sanity check:** `lower-thirds/scripts/render.mjs` expects a mostly transparent lower-third. Full-frame black cards legitimately fail its check; the `.mov` is already written.
- **drawtext note:** ffmpeg `drawtext` positions `y` from the top of the text box, not the baseline.

## Folder map

```text
kinetic-typography/
├── README.md
├── glossary.md
├── package.json
├── assets/
│   ├── Anton-Regular.ttf
│   ├── nature-ocean.mp4
│   └── OFL.txt
├── bin/kt.js
├── src/
│   ├── cli.js
│   ├── render.js
│   ├── composite.js
│   ├── layers.js               # kt matte + kt behind + kt stack
│   ├── roto.js / roto.py       # MediaPipe person matte
│   ├── track.js / track_text.py # optical-flow tracked text tag
│   └── utils.js
├── templates/
│   └── effect-template.html
├── prompts/
│   └── prompts.md
├── render/                     # legacy lower-thirds helpers
└── effects/
    ├── 01-static-knockout/
    ├── 02-grow-white/
    ├── 03-grow-knockout/
    ├── 04-grow-reveal/
    ├── 05-zoom-through/
    ├── 06-video-matte/         # dual-video text matte
    ├── 07-text-behind-subject/ # roto + sandwich composite
    └── 08-multi-plane/         # parallax + tracked text tag
```

## Adding a new effect

1. `npx kt init my-effect` (or copy `templates/effect-template.html` into `effects/<NN-name>/code/`).
2. Set `W`, `H`, `FPS`, `DUR`; implement `draw(frame)`; keep the canvas transparent where the source should show. Read `?text=` if the effect needs a configurable word.
3. Add `effects/<NN-name>/README.md` with the prompt, timeline, code path, and rebuild commands.
4. Render: `npx kt render effects/<NN-name>/code/<name>.html effects/<NN-name>/out/<name>.mov`
5. Composite with the command that fits the effect (`composite`, `matte`, `behind`, or `stack`).
6. Copy a contact sheet and a hero frame into `preview/`.
7. Add it to the table above and to `prompts/prompts.md`.

## Credits & inspiration

- **Anton** — SIL Open Font License 1.1, Google Fonts (`assets/OFL.txt`).
- **Renderer** — `lower-thirds` skill’s `render.mjs` (canvas → ProRes 4444 alpha); the CLI bundles its own version.
- **Roto** — [MediaPipe Selfie Multiclass](https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter), [RobustVideoMatting](https://github.com/PeterL1n/RobustVideoMatting) (GPL-3.0) and [Cutie](https://github.com/hkchengrex/Cutie) for higher-quality mattes.
- **Tracking** — [OpenCV Lucas–Kanade optical flow](https://docs.opencv.org/4.x/d4/d1f/tutorial_py_lucas_kanade.html), with median + EMA smoothing.
- **Pipeline ideas** — [Remotion](https://github.com/remotion-dev/remotion) (compositions as code, props, batch rendering), [Motion Canvas](https://github.com/motion-canvas/motion-canvas) (generator-based timelines), [gl-transitions](https://github.com/gl-transitions/gl-transitions) (shader transition vocabulary).
- **Sample footage** — a talking-head clip for 07/08, a pixel-ocean loop for 06. Earlier demos use a gameplay montage; the kit is independent of any one project.
