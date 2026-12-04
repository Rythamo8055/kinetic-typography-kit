import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

export const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';

export function ensureFfmpeg() {
  const r = spawnSync(FFMPEG, ['-version'], { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error('ffmpeg was not found. Install ffmpeg or set FFMPEG_PATH.');
  }
}

export function detectEncoder() {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
  const text = `${r.stdout || ''}\n${r.stderr || ''}`;
  if (/\blibx264\b/.test(text)) return 'libx264';
  if (/\blibopenh264\b/.test(text)) return 'libopenh264';
  return 'mpeg4';
}

export function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: 'inherit', ...opts });
    p.on('error', reject);
    p.on('close', code => code === 0 ? resolve() : reject(new Error(`${cmd} exited with code ${code}`)));
  });
}

export function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}
