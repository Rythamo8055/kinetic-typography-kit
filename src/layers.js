import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { FFMPEG, detectEncoder, ensureFfmpeg, run } from './utils.js';

/**
 * Dual-video text matte: video A inside an alpha mask, video B outside.
 * @param {{inside:string, outside:string, mask:string, output:string, duration?:number, audio?:string, fps?:number, width?:number, height?:number, encoder?:string}} options
 */
export async function matte({
  inside,
  outside,
  mask,
  output,
  duration = 6,
  audio,
  fps = 60,
  width = 1280,
  height = 720,
  encoder,
} = {}) {
  if (!inside || !outside || !mask) throw new Error('matte requires inside, outside and mask paths');
  const outPath = resolve(output);
  const insidePath = resolve(inside);
  const outsidePath = resolve(outside);
  const maskPath = resolve(mask);
  if (!existsSync(insidePath)) throw new Error(`inside video not found: ${insidePath}`);
  if (!existsSync(outsidePath)) throw new Error(`outside video not found: ${outsidePath}`);
  if (!existsSync(maskPath)) throw new Error(`mask not found: ${maskPath}`);
  if (audio && !existsSync(resolve(audio))) throw new Error(`audio not found: ${resolve(audio)}`);

  const dur = Number(duration);
  const f = Number(fps);
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(dur) || dur <= 0) throw new Error('duration must be a positive number of seconds');
  if (!Number.isFinite(f) || f <= 0) throw new Error('fps must be positive');
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) throw new Error('width and height must be positive');

  mkdirSync(dirname(outPath), { recursive: true });
  ensureFfmpeg();

  const trim = `fps=${f},trim=duration=${dur},setpts=PTS-STARTPTS`;
  const scale = `scale=${w}:${h}:flags=bicubic`;
  const parts = [
    `[2:v]${scale},${trim},format=rgba,alphaextract[m]`,
    `[0:v]${scale},${trim}[inside]`,
    `[1:v]${scale},${trim}[outside]`,
    `[inside][m]alphamerge[fg]`,
    `[outside][fg]overlay=0:0:format=auto,format=yuv420p[v]`,
  ];
  if (audio) {
    const fadeStart = Math.max(0, dur - 0.5);
    parts.push(`[3:a]atrim=duration=${dur},asetpts=PTS-STARTPTS,afade=t=out:st=${fadeStart}:d=0.5[a]`);
  }

  const args = ['-y', '-loglevel', 'error', '-i', insidePath, '-i', outsidePath, '-i', maskPath];
  if (audio) args.push('-i', resolve(audio));
  args.push('-filter_complex', parts.join(';'), '-map', '[v]');
  if (audio) args.push('-map', '[a]');
  args.push('-c:v', encoder || detectEncoder(), '-b:v', '6M', '-pix_fmt', 'yuv420p');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  else args.push('-an');
  args.push('-movflags', '+faststart', outPath);

  await run(FFMPEG, args);
  return { output: outPath, duration: dur, fps: f, width: w, height: h };
}

/**
 * Text behind subject: background -> text -> subject cutout.
 * @param {{source:string, text:string, matte:string, output:string, duration?:number, audio?:string, fps?:number, width?:number, height?:number, encoder?:string}} options
 */
export async function behind({
  source,
  text,
  matte,
  output,
  duration = 5,
  audio,
  fps = 30,
  width = 1280,
  height = 720,
  encoder,
} = {}) {
  if (!source || !text || !matte) throw new Error('behind requires source, text and matte paths');
  const src = resolve(source);
  const txt = resolve(text);
  const msk = resolve(matte);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`source not found: ${src}`);
  if (!existsSync(txt)) throw new Error(`text overlay not found: ${txt}`);
  if (!existsSync(msk)) throw new Error(`matte not found: ${msk}`);
  if (audio && !existsSync(resolve(audio))) throw new Error(`audio not found: ${resolve(audio)}`);

  const dur = Number(duration);
  const f = Number(fps);
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(dur) || dur <= 0) throw new Error('duration must be a positive number of seconds');
  if (!Number.isFinite(f) || f <= 0) throw new Error('fps must be positive');
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) throw new Error('width and height must be positive');

  mkdirSync(dirname(out), { recursive: true });
  ensureFfmpeg();

  const trim = `fps=${f},trim=duration=${dur},setpts=PTS-STARTPTS`;
  const scale = `scale=${w}:${h}:flags=bicubic`;
  const parts = [
    `[0:v]${scale},${trim},split=2[bg][fg]`,
    `[2:v]${scale},${trim},format=gray[m]`,
    `[fg][m]alphamerge[subject]`,
    `[1:v]${scale},${trim}[text]`,
    `[bg][text]overlay=0:0:format=auto[withtext]`,
    `[withtext][subject]overlay=0:0:format=auto,format=yuv420p[v]`,
  ];
  if (audio) {
    const fadeStart = Math.max(0, dur - 0.4);
    parts.push(`[3:a]atrim=duration=${dur},asetpts=PTS-STARTPTS,afade=t=out:st=${fadeStart}:d=0.4[a]`);
  }

  const args = ['-y', '-loglevel', 'error', '-i', src, '-i', txt, '-i', msk];
  if (audio) args.push('-i', resolve(audio));
  args.push('-filter_complex', parts.join(';'), '-map', '[v]');
  if (audio) args.push('-map', '[a]');
  args.push('-c:v', encoder || detectEncoder(), '-b:v', '6M', '-pix_fmt', 'yuv420p');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  else args.push('-an');
  args.push('-movflags', '+faststart', out);

  await run(FFMPEG, args);
  return { output: out, duration: dur, fps: f, width: w, height: h };
}

/**
 * Multi-plane text: background -> back text layers -> subject -> front text layers.
 * @param {{source:string, matte:string, back?:string[], front?:string[], output:string, duration?:number, audio?:string, fps?:number, width?:number, height?:number, encoder?:string}} options
 */
export async function stack({
  source,
  matte,
  back = [],
  front = [],
  output,
  duration = 5,
  audio,
  fps = 30,
  width = 1280,
  height = 720,
  encoder,
} = {}) {
  const backLayers = Array.isArray(back) ? back : back ? [back] : [];
  const frontLayers = Array.isArray(front) ? front : front ? [front] : [];
  const layers = [...backLayers, ...frontLayers];

  if (!source || !matte || !output) throw new Error('stack requires source, matte and output paths');
  if (layers.length === 0) throw new Error('stack requires at least one --back or --front layer');

  const src = resolve(source);
  const msk = resolve(matte);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`source not found: ${src}`);
  if (!existsSync(msk)) throw new Error(`matte not found: ${msk}`);
  for (const layer of layers) {
    if (!existsSync(resolve(layer))) throw new Error(`text layer not found: ${resolve(layer)}`);
  }
  if (audio && !existsSync(resolve(audio))) throw new Error(`audio not found: ${resolve(audio)}`);

  const dur = Number(duration);
  const f = Number(fps);
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(dur) || dur <= 0) throw new Error('duration must be a positive number of seconds');
  if (!Number.isFinite(f) || f <= 0) throw new Error('fps must be positive');
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) throw new Error('width and height must be positive');

  mkdirSync(dirname(out), { recursive: true });
  ensureFfmpeg();

  const trim = `fps=${f},trim=duration=${dur},setpts=PTS-STARTPTS`;
  const scale = `scale=${w}:${h}:flags=bicubic`;
  const parts = [
    `[0:v]${scale},${trim},split=2[bg][fg]`,
    `[1:v]${scale},${trim},format=gray[m]`,
    `[fg][m]alphamerge[subj]`,
  ];

  let step = 0;
  let inputIndex = 2;
  let base = 'bg';

  for (const _ of backLayers) {
    parts.push(`[${inputIndex}:v]${scale},${trim}[L${step}]`);
    parts.push(`[${base}][L${step}]overlay=0:0:format=auto[B${step}]`);
    base = `B${step}`;
    step++;
    inputIndex++;
  }

  parts.push(`[${base}][subj]overlay=0:0:format=auto[S]`);
  base = 'S';

  for (const _ of frontLayers) {
    parts.push(`[${inputIndex}:v]${scale},${trim}[L${step}]`);
    parts.push(`[${base}][L${step}]overlay=0:0:format=auto[F${step}]`);
    base = `F${step}`;
    step++;
    inputIndex++;
  }

  parts.push(`[${base}]format=yuv420p[v]`);

  const audioIndex = 2 + layers.length;
  if (audio) {
    const fadeStart = Math.max(0, dur - 0.4);
    parts.push(`[${audioIndex}:a]atrim=duration=${dur},asetpts=PTS-STARTPTS,afade=t=out:st=${fadeStart}:d=0.4[a]`);
  }

  const args = ['-y', '-loglevel', 'error', '-i', src, '-i', msk];
  for (const layer of layers) args.push('-i', resolve(layer));
  if (audio) args.push('-i', resolve(audio));
  args.push('-filter_complex', parts.join(';'), '-map', '[v]');
  if (audio) args.push('-map', '[a]');
  args.push('-c:v', encoder || detectEncoder(), '-b:v', '6M', '-pix_fmt', 'yuv420p');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  else args.push('-an');
  args.push('-movflags', '+faststart', out);

  await run(FFMPEG, args);
  return { output: out, duration: dur, fps: f, width: w, height: h, back: backLayers.length, front: frontLayers.length };
}

