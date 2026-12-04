# Package & publishing

This folder is the npm package **`kinetic-typography-kit`**, CLI **`kt`**. Current version: **0.4.0** (pending publish).

The unscoped name **`kinetic-typography` is already taken on npm**; `kinetic-typography-kit` is the published package. A scoped name such as `@rythamo/kinetic-typography` is also an option if you create the npm scope.

## What changed in 0.4.0

- Added **09 — Variable-font pulse**, **10 — 3D extrude**, **11 — Grain / texture** and **12 — Audio-reactive**.
- Added `kt audio` — per-frame RMS envelope from any audio file, for canvas effects.
- Added a **review gallery** at `review/index.html` with all 12 final clips, filters and search.
- Added Archivo Variable, a dark typography stage and a synthetic 120 BPM beat.

Earlier 0.3.0 added **06 — Video matte** (`kt matte`), **07 — Text behind subject** (`kt roto`, `kt behind`), **08 — Multi-plane + tracking** (`kt stack`, `kt track`) and `--text` on `kt render`.

## Try it locally

```bash
cd /home/rythamo/data/kinetic-typography
npm install
npm link          # optional: makes `kt` available globally
kt --help
```

Or run the CLI directly:

```bash
node bin/kt.js list
node bin/kt.js render effects/07-text-behind-subject/code/text-behind.html -o /tmp/story.mov --text STORY
node bin/kt.js roto SOURCE.mp4 -o /tmp/matte.mp4 --duration 5
node bin/kt.js behind SOURCE.mp4 /tmp/story.mov /tmp/matte.mp4 -o /tmp/behind.mp4 --duration 5
node bin/kt.js track SOURCE.mp4 -o /tmp/tag.mov --text TRACK --x 400 --y 590 --duration 5
node bin/kt.js stack SOURCE.mp4 /tmp/matte.mp4 --back /tmp/story.mov --front /tmp/tag.mov -o /tmp/stack.mp4 --duration 5
node bin/kt.js audio assets/beat.wav -o /tmp/envelope.js --duration 5
node bin/kt.js render effects/12-audio-reactive/code/audio-pulse.html -o /tmp/bass.mov --duration 5 --text BASS
```

Review everything in one gallery:

```bash
xdg-open review/index.html
bash review/link-videos.sh   # local copies in review/videos/
```

## Install in another project

```bash
npm i -D kinetic-typography-kit
npx kt init my-effect
npx kt render code/my-effect.html out/my-effect.mov
```

## Publish to npm

The npm account requires 2FA for write actions. A normal granular token can **stage** a release, but a maintainer must approve it with 2FA:

```bash
cd /home/rythamo/data/kinetic-typography
npm pack --dry-run          # inspect exactly what will be uploaded
npm stage publish --access public
npm stage list              # copy the stage id
npm stage approve <stage-id>
```

Direct publish works if you use a granular token with **Bypass 2FA** enabled (checked at token creation), or publish interactively:

```bash
npm publish --access public
```

- For a scoped package, change `"name"` to `@yourname/kinetic-typography`; npm requires `--access public` for a public scoped package.
- Bump with `npm version patch` (or `minor` / `major`), then publish/stage.
- If you do **not** want it public, use `npm publish --access restricted` (scoped) or a private registry.
- Do **not** approve an older staged version after a newer one exists; reject it with `npm stage reject <stage-id>`.

## Install from GitHub instead

```bash
npm i -D github:Rythamo8055/kinetic-typography-kit
```

The package root must be the repo root (the `package.json` here).

## Browser requirement

`playwright-core` is a dependency, but it does **not** bundle Chromium. On a new machine:

```bash
npx playwright install chromium
```

Or install Chrome and let the CLI find it. `CHROME_PATH=/path/to/chrome` and `--chrome /path/to/chrome` are supported.

## Python extras (optional)

`kt roto` shells out to `src/roto.py`:

```bash
python3 -m pip install mediapipe opencv-python numpy
```

`kt track` shells out to `src/track_text.py`:

```bash
python3 -m pip install opencv-python numpy pillow
```

The MediaPipe selfie model downloads automatically (~8 MB) to `~/.cache/kt/`. Set `KT_CACHE` to move the cache, or pass `--model` to use a local `.tflite`.

## What is in the npm package

Included: `bin/`, `src/` (including `roto.py`, `track_text.py` and `audio.js`), `templates/`, `assets/` (fonts, stage, beat, ocean), `prompts/`, `glossary.md`, the effect `code/`, `README.md`, `preview/` and sample `output/` files, `review/` (gallery HTML/README), and the docs.

Excluded: `node_modules/`, the rendered `effects/*/out/*.mov`, `review/videos/` local symlinks, `package-lock.json`, and source footage that is not part of the package.

Check with:

```bash
npm pack --dry-run
```
