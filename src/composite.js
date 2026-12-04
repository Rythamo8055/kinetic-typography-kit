import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { FFMPEG, detectEncoder, ensureFfmpeg, run } from './utils.js';

/**
 * Composite a transparent overlay (.mov/.webm) over a source video.
 * @param {{source:string, overlay:string, output:string, duration?:number, start?:number, audio?:string, encoder?:string, fadeOut?:number}} options
 */
export async function composite({
  source,
  overlay,
  output,
  duration = 5,
  start = 0,
  audio,
  encoder,
  fadeOut = 0.5,
} = {}) {
  if (!source || !overlay || !output) {
    throw new Error('composite requires source, overlay and output paths');
  }

  const src = resolve(source);
  const ovl = resolve(overlay);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`source not found: ${src}`);
  if (!existsSync(ovl)) throw new Error(`overlay not found: ${ovl}`);
  if (audio && !existsSync(resolve(audio))) throw new Error(`audio not found: ${resolve(audio)}`);

  const dur = Number(duration);
  const st = Number(start);
  if (!Number.isFinite(dur) || dur <= 0) throw new Error('duration must be a positive number of seconds');
  if (!Number.isFinite(st) || st < 0) throw new Error('start must be zero or positive');

  mkdirSync(dirname(out), { recursive: true });
  ensureFfmpeg();

  const parts = [
    '[1:v]format=yuva444p10le[ov]',
    '[0:v][ov]overlay=0:0:format=auto,format=yuv420p[v]',
  ];
  if (audio) {
    const fadeStart = Math.max(0, dur - Number(fadeOut));
    parts.push(`[2:a]afade=t=out:st=${fadeStart}:d=${Number(fadeOut)}[a]`);
  }

  const args = ['-y', '-loglevel', 'error'];
  if (st > 0) args.push('-ss', String(st));
  args.push('-t', String(dur), '-i', src, '-i', ovl);
  if (audio) args.push('-i', resolve(audio));
  args.push('-filter_complex', parts.join(';'), '-map', '[v]');
  if (audio) args.push('-map', '[a]');
  args.push('-c:v', encoder || detectEncoder(), '-b:v', '6M', '-pix_fmt', 'yuv420p');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  else args.push('-an');
  args.push('-movflags', '+faststart', out);

  await run(FFMPEG, args);
  return { output: out, duration: dur };
}
