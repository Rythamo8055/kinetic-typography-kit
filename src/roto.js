import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./roto.py', import.meta.url));
const python = process.env.PYTHON || 'python3';

/**
 * Build a person matte with MediaPipe (optional Python dependency).
 * @param {{input:string, output:string, width?:number, height?:number, fps?:number, start?:number, duration?:number, model?:string}} options
 */
export async function roto({
  input,
  output,
  width = 1280,
  height = 720,
  fps = 30,
  start = 0,
  duration = 5,
  model,
} = {}) {
  if (!input || !output) throw new Error('roto requires an input video and an output matte');
  const src = resolve(input);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`input not found: ${src}`);
  mkdirSync(dirname(out), { recursive: true });

  const args = [
    script,
    '--input', src,
    '--output', out,
    '--width', String(width),
    '--height', String(height),
    '--fps', String(fps),
    '--start', String(start),
    '--duration', String(duration),
  ];
  if (model) args.push('--model', resolve(model));

  await new Promise((resolvePromise, reject) => {
    const child = spawn(python, args, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) resolvePromise();
      else reject(new Error(`roto exited with code ${code}`));
    });
  });

  return { output: out, width, height, fps, duration };
}
