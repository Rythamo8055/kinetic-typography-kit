import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./track_text.py', import.meta.url));
const python = process.env.PYTHON || 'python3';

/**
 * Track a point and render a text tag that follows it.
 * @param {{input:string, output:string, text?:string, x:number, y:number, width?:number, height?:number, fps?:number, start?:number, duration?:number, size?:number, font?:string, color?:string, offsetX?:number, offsetY?:number, smooth?:number, leader?:boolean, preview?:string, json?:string}} options
 */
export async function trackText({
  input,
  output,
  text = 'TRACK',
  x,
  y,
  width = 1280,
  height = 720,
  fps = 30,
  start = 0,
  duration = 5,
  size = 56,
  font,
  color = '#F2EFE4',
  offsetX = -150,
  offsetY = -80,
  smooth = 0.55,
  leader = true,
  preview,
  json,
} = {}) {
  if (!input || !output) throw new Error('track requires an input video and an output .mov');
  if (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) {
    throw new Error('track requires a start point: --x and --y');
  }
  const src = resolve(input);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`input not found: ${src}`);
  mkdirSync(dirname(out), { recursive: true });

  const args = [
    script,
    '--input', src,
    '--output', out,
    '--text', String(text),
    '--x', String(x),
    '--y', String(y),
    '--width', String(width),
    '--height', String(height),
    '--fps', String(fps),
    '--start', String(start),
    '--duration', String(duration),
    '--size', String(size),
    '--color', String(color),
    '--offset-x', String(offsetX),
    '--offset-y', String(offsetY),
    '--smooth', String(smooth),
  ];
  if (font) args.push('--font', resolve(font));
  if (!leader) args.push('--no-leader');
  if (preview) args.push('--preview', resolve(preview));
  if (json) args.push('--json', resolve(json));

  await new Promise((resolvePromise, reject) => {
    const child = spawn(python, args, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) resolvePromise();
      else reject(new Error(`track exited with code ${code}`));
    });
  });

  return { output: out, width, height, fps, duration };
}
