import { parseArgs } from 'node:util';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './render.js';
import { composite } from './composite.js';
import { matte, behind, stack } from './layers.js';
import { roto } from './roto.js';
import { trackText } from './track.js';
import { audioEnvelope } from './audio.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

function help() {
  console.log(`
${pkg.name} ${pkg.version} — HTML canvas text effects → transparent video → ffmpeg

Usage:
  kt render <html> -o <out.mov> [--duration 5] [--text "STORY"] [--chrome <path>]
  kt composite <source> <overlay> -o <out.mp4> [--duration 5] [--start 0] [--audio <track.wav>] [--encoder <name>]
  kt matte <inside> <outside> <mask> -o <out.mp4> [--duration 6] [--audio <track>] [--fps 60] [--width 1280] [--height 720]
  kt behind <source> <text-overlay> <matte> -o <out.mp4> [--duration 5] [--audio <track>] [--fps 30]
  kt stack <source> <matte> -o <out.mp4> --back <text.mov> [--back ...] --front <text.mov> [--front ...] [--duration 5] [--fps 30]
  kt track <video> -o <text.mov> --text TRACK --x 400 --y 590 [--duration 5] [--fps 30] [--offset-x -150] [--offset-y -80]
  kt audio <audio> -o <envelope.js> [--duration 5] [--fps 30]
  kt roto <video> -o <matte.mp4> [--duration 5] [--start 0] [--fps 30] [--width 1280] [--height 720]
  kt init <name> [--dir <path>]
  kt list
  kt --version

render:
  .mov  ProRes 4444 with alpha (recommended for editing)
  .webm VP9 with alpha (web/OBS)
  .mp4  H.264, no alpha

composite:  one source + one transparent overlay.
matte:      video A inside an alpha text mask, video B outside.
behind:     background -> text -> subject cutout (text behind subject).
stack:      background -> back text -> subject -> front text (multi-plane).
track:      track a point and render a text tag that follows it.
audio:      analyse audio into a per-frame envelope for canvas effects.
roto:       MediaPipe person matte; needs python3 + mediapipe + opencv-python.

The page must expose window.draw(frame), window.FPS and window.FRAMES.
Pages that read ?text= accept --text.
`);
}

function status(done, total) {
  if (process.stderr.isTTY) process.stderr.write(`\r${done}/${total} frames`);
  if (done === total) process.stderr.write(process.stderr.isTTY ? '\n' : `${total} frames\n`);
}

async function cmdRender(values, positionals) {
  const html = positionals[0];
  const output = values.output;
  if (!html || !output) throw new Error('usage: kt render <html> -o <out.mov> [--duration 5]');
  const result = await render({
    html,
    output,
    duration: values.duration ? Number(values.duration) : undefined,
    text: values.text,
    chromePath: values.chrome,
    onProgress: status,
  });
  console.log(`Rendered ${result.frames} frames @ ${result.fps}fps → ${result.output}`);
}

async function cmdComposite(values, positionals) {
  const source = positionals[0];
  const overlay = positionals[1];
  const output = values.output;
  if (!source || !overlay || !output) {
    throw new Error('usage: kt composite <source> <overlay> -o <out.mp4> [--duration 5] [--start 0] [--audio track.wav]');
  }
  const result = await composite({
    source,
    overlay,
    output,
    duration: values.duration ? Number(values.duration) : 5,
    start: values.start ? Number(values.start) : 0,
    audio: values.audio,
    encoder: values.encoder,
  });
  console.log(`Wrote ${result.output}`);
}

async function cmdMatte(values, positionals) {
  const [inside, outside, mask] = positionals;
  const output = values.output;
  if (!inside || !outside || !mask || !output) {
    throw new Error('usage: kt matte <inside> <outside> <mask> -o <out.mp4> [--duration 6] [--audio track]');
  }
  const result = await matte({
    inside,
    outside,
    mask,
    output,
    duration: values.duration ? Number(values.duration) : 6,
    audio: values.audio,
    fps: values.fps ? Number(values.fps) : 60,
    width: values.width ? Number(values.width) : 1280,
    height: values.height ? Number(values.height) : 720,
    encoder: values.encoder,
  });
  console.log(`Wrote ${result.output}`);
}

async function cmdBehind(values, positionals) {
  const [source, text, mattePath] = positionals;
  const output = values.output;
  if (!source || !text || !mattePath || !output) {
    throw new Error('usage: kt behind <source> <text-overlay> <matte> -o <out.mp4> [--duration 5] [--audio track]');
  }
  const result = await behind({
    source,
    text,
    matte: mattePath,
    output,
    duration: values.duration ? Number(values.duration) : 5,
    audio: values.audio,
    fps: values.fps ? Number(values.fps) : 30,
    width: values.width ? Number(values.width) : 1280,
    height: values.height ? Number(values.height) : 720,
    encoder: values.encoder,
  });
  console.log(`Wrote ${result.output}`);
}

async function cmdStack(values, positionals) {
  const [source, mattePath] = positionals;
  const output = values.output;
  if (!source || !mattePath || !output) {
    throw new Error('usage: kt stack <source> <matte> -o <out.mp4> --back text.mov [--front text.mov]');
  }
  const result = await stack({
    source,
    matte: mattePath,
    back: values.back || [],
    front: values.front || [],
    output,
    duration: values.duration ? Number(values.duration) : 5,
    audio: values.audio,
    fps: values.fps ? Number(values.fps) : 30,
    width: values.width ? Number(values.width) : 1280,
    height: values.height ? Number(values.height) : 720,
    encoder: values.encoder,
  });
  console.log(`Wrote ${result.output} (${result.back} back, ${result.front} front)`);
}

async function cmdTrack(values, positionals) {
  const input = positionals[0];
  const output = values.output;
  if (!input || !output) {
    throw new Error('usage: kt track <video> -o <text.mov> --text TRACK --x 400 --y 590');
  }
  const result = await trackText({
    input,
    output,
    text: values.text || 'TRACK',
    x: Number(values.x),
    y: Number(values.y),
    width: values.width ? Number(values.width) : 1280,
    height: values.height ? Number(values.height) : 720,
    fps: values.fps ? Number(values.fps) : 30,
    start: values.start ? Number(values.start) : 0,
    duration: values.duration ? Number(values.duration) : 5,
    size: values.size ? Number(values.size) : 56,
    font: values.font,
    color: values.color || '#F2EFE4',
    offsetX: values['offset-x'] ? Number(values['offset-x']) : -150,
    offsetY: values['offset-y'] ? Number(values['offset-y']) : -80,
    smooth: values.smooth ? Number(values.smooth) : 0.55,
    leader: !values['no-leader'],
    preview: values.preview,
    json: values.json,
  });
  console.log(`Wrote ${result.output}`);
}

async function cmdAudio(values, positionals) {
  const input = positionals[0];
  const output = values.output;
  if (!input || !output) {
    throw new Error('usage: kt audio <audio> -o <envelope.js> [--duration 5] [--fps 30]');
  }
  const result = await audioEnvelope({
    input,
    output,
    fps: values.fps ? Number(values.fps) : 30,
    duration: values.duration ? Number(values.duration) : 5,
  });
  console.log(`Wrote ${result.frames} envelope frames -> ${result.output}`);
}

async function cmdRoto(values, positionals) {
  const input = positionals[0];
  const output = values.output;
  if (!input || !output) {
    throw new Error('usage: kt roto <video> -o <matte.mp4> [--duration 5] [--start 0] [--fps 30]');
  }
  const result = await roto({
    input,
    output,
    width: values.width ? Number(values.width) : 1280,
    height: values.height ? Number(values.height) : 720,
    fps: values.fps ? Number(values.fps) : 30,
    start: values.start ? Number(values.start) : 0,
    duration: values.duration ? Number(values.duration) : 5,
    model: values.model,
  });
  console.log(`Wrote ${result.output}`);
}

function cmdInit(values, positionals) {
  const name = positionals[0];
  if (!name) throw new Error('usage: kt init <name> [--dir <path>]');

  const safe = name.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  const dir = resolve(values.dir || safe);
  const template = join(root, 'templates', 'effect-template.html');
  const readmeTemplate = join(root, 'templates', 'EFFECT-README.md');
  const font = join(root, 'assets', 'Anton-Regular.ttf');
  const ofl = join(root, 'assets', 'OFL.txt');

  for (const sub of ['code', 'preview', 'output', 'out', 'assets']) {
    mkdirSync(join(dir, sub), { recursive: true });
  }

  const htmlPath = join(dir, 'code', `${safe}.html`);
  copyFileSync(template, htmlPath);
  copyFileSync(font, join(dir, 'assets', 'Anton-Regular.ttf'));
  copyFileSync(ofl, join(dir, 'assets', 'OFL.txt'));

  const readme = readFileSync(readmeTemplate, 'utf8').replaceAll('__NAME__', safe);
  writeFileSync(join(dir, 'README.md'), readme);

  console.log(`Created ${dir}
  code/${safe}.html
  assets/Anton-Regular.ttf
  README.md

Next:
  kt render code/${safe}.html out/${safe}.mov
  kt composite SOURCE out/${safe}.mov output/${safe}.mp4 --duration 5
`);
}

function cmdList() {
  const effectsDir = join(root, 'effects');
  if (!existsSync(effectsDir)) {
    console.log('No bundled effects.');
    return;
  }
  const rows = readdirSync(effectsDir)
    .filter(name => statSync(join(effectsDir, name)).isDirectory())
    .sort();
  for (const row of rows) {
    const readme = join(effectsDir, row, 'README.md');
    let title = row;
    if (existsSync(readme)) {
      const first = readFileSync(readme, 'utf8').split('\n').find(line => line.startsWith('# '));
      if (first) title = first.replace(/^#\s*/, '');
    }
    console.log(`${row.padEnd(22)} ${title}`);
  }
}

export async function main(argv) {
  // parseArgs treats "-150" as an option. Normalise the two signed options.
  const normalized = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === '--offset-x' || arg === '--offset-y') && argv[i + 1] && /^-?\d/.test(argv[i + 1])) {
      normalized.push(`${arg}=${argv[i + 1]}`);
      i++;
    } else {
      normalized.push(arg);
    }
  }

  const { values, positionals } = parseArgs({
    args: normalized,
    allowPositionals: true,
    options: {
      output: { type: 'string', short: 'o' },
      duration: { type: 'string', short: 'd' },
      start: { type: 'string' },
      audio: { type: 'string' },
      encoder: { type: 'string' },
      chrome: { type: 'string' },
      text: { type: 'string' },
      fps: { type: 'string' },
      width: { type: 'string' },
      height: { type: 'string' },
      model: { type: 'string' },
      back: { type: 'string', multiple: true },
      front: { type: 'string', multiple: true },
      x: { type: 'string' },
      y: { type: 'string' },
      size: { type: 'string' },
      font: { type: 'string' },
      color: { type: 'string' },
      'offset-x': { type: 'string' },
      'offset-y': { type: 'string' },
      smooth: { type: 'string' },
      'no-leader': { type: 'boolean' },
      preview: { type: 'string' },
      json: { type: 'string' },
      dir: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });

  if (values.version) {
    console.log(pkg.version);
    return;
  }
  const command = positionals.shift();
  if (!command || values.help) {
    help();
    return;
  }

  if (command === 'render') return cmdRender(values, positionals);
  if (command === 'composite') return cmdComposite(values, positionals);
  if (command === 'matte') return cmdMatte(values, positionals);
  if (command === 'behind') return cmdBehind(values, positionals);
  if (command === 'stack') return cmdStack(values, positionals);
  if (command === 'track') return cmdTrack(values, positionals);
  if (command === 'audio') return cmdAudio(values, positionals);
  if (command === 'roto') return cmdRoto(values, positionals);
  if (command === 'init') return cmdInit(values, positionals);
  if (command === 'list') return cmdList();

  help();
  process.exitCode = 1;
}

main(process.argv.slice(2)).catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
