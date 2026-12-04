import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FFMPEG, detectEncoder, ensureFfmpeg } from './utils.js';

async function launchBrowser(chromePath) {
  const tries = [];
  if (chromePath) tries.push({ executablePath: chromePath });
  if (process.env.CHROME_PATH) tries.push({ executablePath: process.env.CHROME_PATH });
  tries.push({ channel: 'chrome' });
  tries.push({});

  const failures = [];
  for (const opts of tries) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      failures.push(err.message);
    }
  }
  throw new Error(
    'Could not launch Chromium. Install Chrome, or run `npx playwright install chromium`, ' +
    'or set CHROME_PATH / pass --chrome.\n' + failures.join('\n')
  );
}

function codecArgs(ext) {
  if (ext === '.mov') {
    return ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'];
  }
  if (ext === '.webm') {
    return ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-auto-alt-ref', '0', '-crf', '20', '-b:v', '0', '-row-mt', '1'];
  }
  return ['-c:v', detectEncoder(), '-pix_fmt', 'yuv420p'];
}

/**
 * Render an HTML canvas animation to a video.
 * The page must expose window.draw(frame), window.FPS and window.FRAMES.
 * @param {{html:string, output:string, duration?:number, text?:string, chromePath?:string, onProgress?:Function}} options
 */
export async function render({ html, output, duration, text, chromePath, onProgress } = {}) {
  if (!html || !output) throw new Error('render requires an HTML file and an output path');

  const htmlPath = resolve(html);
  if (!existsSync(htmlPath)) throw new Error(`HTML not found: ${htmlPath}`);

  const outPath = resolve(output);
  const ext = extname(outPath).toLowerCase();
  if (!['.mov', '.webm', '.mp4'].includes(ext)) {
    throw new Error('output must end in .mov (alpha), .webm (alpha) or .mp4 (no alpha)');
  }
  mkdirSync(dirname(outPath), { recursive: true });
  ensureFfmpeg();

  const browser = await launchBrowser(chromePath);
  try {
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    const query = new URLSearchParams({ render: '1' });
    if (text) query.set('text', String(text));
    await page.goto(pathToFileURL(htmlPath).href + '?' + query.toString(), { waitUntil: 'load' });
    await page.evaluate(() => Promise.resolve(window.ready));

    const meta = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      return {
        fps: Number(window.FPS),
        frames: Number(window.FRAMES),
        width: canvas ? canvas.width : 0,
        height: canvas ? canvas.height : 0,
        hasDraw: typeof window.draw === 'function',
        hasCanvas: !!canvas,
      };
    });

    if (!meta.hasCanvas) throw new Error('page must contain a <canvas>');
    if (!meta.hasDraw) throw new Error(`page must define window.draw(frame)${pageErrors.length ? '\n' + pageErrors.join('\n') : ''}`);
    if (!Number.isFinite(meta.fps) || meta.fps <= 0) throw new Error('page must define a positive window.FPS');
    if (!Number.isFinite(meta.frames) || meta.frames <= 0) throw new Error('page must define a positive window.FRAMES');

    const fps = meta.fps;
    let frames = meta.frames;
    if (duration != null) {
      frames = Math.round(Number(duration) * fps);
      if (!Number.isFinite(frames) || frames <= 0) throw new Error('duration must be a positive number of seconds');
      await page.evaluate(f => { window.FRAMES = f; }, frames);
    }

    const args = [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      ...codecArgs(ext),
      '-an', outPath,
    ];

    const ff = spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
    let closed = false;
    let exitCode = null;
    const ffClosed = new Promise((resolve, reject) => {
      ff.on('close', code => { closed = true; exitCode = code; resolve(); });
      ff.on('error', reject);
    });
    ff.stdin.on('error', () => {});

    for (let frame = 0; frame < frames && !closed; frame++) {
      const dataUrl = await page.evaluate(f => {
        window.draw(f);
        const canvas = document.querySelector('canvas');
        return canvas.toDataURL('image/png').split(',')[1];
      }, frame);
      const buf = Buffer.from(dataUrl, 'base64');
      if (!ff.stdin.write(buf)) {
        await Promise.race([
          new Promise(resolve => ff.stdin.once('drain', resolve)),
          ffClosed,
        ]);
      }
      if (onProgress && (frame % 30 === 0 || frame === frames - 1)) onProgress(frame + 1, frames);
    }

    ff.stdin.end();
    await ffClosed;
    if (exitCode !== 0) throw new Error(`ffmpeg exited with code ${exitCode}`);
    if (!existsSync(outPath) || statSync(outPath).size === 0) throw new Error('ffmpeg wrote no output');

    return { output: outPath, frames, fps, width: meta.width, height: meta.height };
  } finally {
    await browser.close().catch(() => {});
  }
}
