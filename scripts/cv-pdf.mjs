// Saves the print layout (src/components/Cv.tsx) as the PDF that "Save CV" downloads.
// Usage: npm run cv. Needs Chrome or Edge; set CHROME to its path if it isn't found.
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { build, preview } from 'vite';

const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.');

const out = resolve('public/Prahas-Hegde-CV.pdf');
const started = Date.now();
await build({ logLevel: 'warn' });
const server = await preview({ preview: { port: 4321 } });
const profile = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  // not spawnSync: this process also has to serve the page
  const code = await new Promise((done, fail) => {
    const p = spawn(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--virtual-time-budget=5000', '--no-pdf-header-footer', `--print-to-pdf=${out}`, server.resolvedUrls.local[0]], { stdio: 'ignore', timeout: 60000 });
    p.on('error', fail);
    p.on('exit', done);
  });
  if (code !== 0 || !existsSync(out) || statSync(out).mtimeMs < started) throw new Error(`Chrome did not write the PDF (exit ${code}).`);
  const pages = readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length;
  if (pages !== 2) console.warn(`The CV should fill 2 pages but has ${pages}: shorten the text or adjust src/cv.css.`);
  console.log(`Saved ${out}`);
} finally {
  await new Promise((done) => server.httpServer.close(done).closeAllConnections?.());
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
