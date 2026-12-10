// node render.mjs [video|portada|test|still:<seg>]
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const what = process.argv[2] ?? 'video';
const browserExecutable = process.env.REMOTION_CHROME ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public') });
const out = (f) => path.join(root, 'entregables', f);
async function still(id, file, frame = 0) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  await renderStill({ composition, serveUrl, frame, output: file, imageFormat: 'jpeg', jpegQuality: 92, browserExecutable });
  console.log('→', file);
}
if (what === 'test') await still('Test', path.join(root, 'previa', 'test.jpg'));
if (what.startsWith('still:')) {
  for (const s of what.slice(6).split(',')) await still('WodifyReel', path.join(root, 'previa', `t${s}.jpg`), Math.round(Number(s) * 30));
}
if (what === 'portada' || what === 'todo') await still('Portada', out('SevenLab_Wodify_portada.jpg'));
if (what === 'video' || what === 'todo') {
  const composition = await selectComposition({ serveUrl, id: 'WodifyReel', browserExecutable });
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: 'h264', crf: 18, x264Preset: 'medium', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 94,
    audioCodec: 'aac', audioBitrate: '192k', browserExecutable, concurrency: Number(process.env.CONC ?? 4),
    outputLocation: out('SevenLab_Wodify_Reel.mp4'), timeoutInMilliseconds: 120000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(Math.round(progress * 100) + '%'); } },
  });
  console.log('→ video');
}
