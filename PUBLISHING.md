# Package & publishing

This folder is the npm package **`kinetic-typography-kit`**, CLI **`kt`**. Current local version: **0.3.0** (not published yet).

The unscoped name **`kinetic-typography` is already taken on npm**; `kinetic-typography-kit` is the published package. A scoped name such as `@rythamo/kinetic-typography` is also an option if you create the npm scope.

## What changed in 0.3.0

- Added **08 — Multi-plane + tracking**: `kt stack` (back text → subject → front text) and `kt track` (optical-flow tracked text tag).
- Added `--back`/`--front` repeated layers to `kt stack`.
- Added MediaPipe roto (`kt roto`) and the `kt behind` composite.
- Added **06 — Video matte** (dual-video text matte) and `kt matte`.
- Added `--text` to `kt render` for pages that read `?text=`.
- Rebranded the docs as a general editing-effects kit, independent of any one video project.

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
```

## Install in another project

```bash
npm i -D kinetic-typography-kit
npx kt init my-effect
npx kt render code/my-effect.html out/my-effect.mov
```

## Publish to npm

```bash
cd /home/rythamo/data/kinetic-typography
npm login
npm pack --dry-run     # inspect exactly what will be uploaded
npm publish --access public
```

- For a scoped package, change `"name"` to `@yourname/kinetic-typography`; npm requires `--access public` for a public scoped package.
- Bump with `npm version patch` (or `minor` / `major`), then `npm publish`.
- If you do **not** want it public, use `npm publish --access restricted` (scoped) or a private registry.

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

Included: `bin/`, `src/` (including `roto.py` and `track_text.py`), `templates/`, `assets/`, `prompts/`, `glossary.md`, the effect `code/`, `README.md`, `preview/` and sample `output/` files, and the docs.

Excluded: `node_modules/`, the rendered `effects/*/out/*.mov`, `package-lock.json`, and source footage that is not part of the package.

Check with:

```bash
npm pack --dry-run
```
