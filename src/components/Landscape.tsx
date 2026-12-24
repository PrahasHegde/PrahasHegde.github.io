import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/ui';
import { height, race, type Point, type Run } from '../lib/terrain';

const ROWS = 54;
const START: Point = [0.79, 0.64];
type RGB = number[];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

/** Mountains drawn as ridge lines, back to front. With `play`, clicking them races three optimizers downhill. */
export function Landscape({ play = false }: { play?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const start = useRef<(p: Point) => void>(() => {});
  const [runs, setRuns] = useState<Run[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0, step = 0, began = 0, current: Run[] = [];
    let far: RGB = [], near: RGB = [], snow = '', ball: string[] = [], rows: Float32Array[] = [], cols = 0;

    const colours = () => {
      const cs = getComputedStyle(canvas), v = (n: string) => cs.getPropertyValue(n).trim();
      far = rgb(v('--ridge-far')); near = rgb(v('--ridge-near')); snow = v('--ridge-snow');
      ball = ['--ball-1', '--ball-2', '--ball-3'].map(v);
    };
    // z of a row, and where a point of the landscape lands on screen
    const zOf = (r: number) => 1 - r / (ROWS - 1);
    const spread = (z: number) => 1 + 0.55 * (1 - z);
    const project = (x: number, z: number, f = height(x, z)) =>
      [w / 2 + (x - 0.5) * w * spread(z), h * (0.5 + 0.56 * (1 - z) ** 1.35) - f * h * 0.46 * (0.8 + 0.4 * (1 - z))] as const;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let r = 0; r < ROWS; r++) {
        const z = zOf(r), t = r / (ROWS - 1), pts = rows[r];
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) { const [px, py] = project(c / cols, z, pts[c]); if (c) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.lineWidth = 1; ctx.strokeStyle = mix(far, near, Math.max(0, t - 0.16)); ctx.stroke();
        ctx.lineTo(w * 1.4, h + 2); ctx.lineTo(-w * 0.4, h + 2); ctx.closePath();
        ctx.fillStyle = mix(far, near, Math.min(1, t * 1.12)); ctx.fill();
        // snow on the high ground
        ctx.beginPath();
        let pen = false;
        for (let c = 0; c <= cols; c++) {
          if (pts[c] < 0.4) { pen = false; continue; }
          const [px, py] = project(c / cols, z, pts[c]);
          if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
          pen = true;
        }
        ctx.strokeStyle = snow; ctx.lineWidth = 1.6; ctx.stroke();
        // the parts of each run that lie on this row, so nearer hills can hide them
        const top = r ? (zOf(r - 1) + z) / 2 : 2, low = r < ROWS - 1 ? (z + zOf(r + 1)) / 2 : -1;
        current.forEach((run, i) => {
          ctx.strokeStyle = ctx.fillStyle = ball[i]; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          ctx.beginPath();
          const n = Math.min(step, run.path.length - 1);
          for (let k = 1; k <= n; k++) {
            const [x, pz] = run.path[k];
            if (pz > top || pz <= low) continue;
            const a = project(...run.path[k - 1]), b = project(x, pz);
            ctx.moveTo(...a); ctx.lineTo(...b);
          }
          ctx.stroke();
          const [bx, bz] = run.path[n];
          if (bz <= top && bz > low) {
            const [px, py] = project(bx, bz);
            ctx.beginPath(); ctx.arc(px, py - 5, 6, 0, 7); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
          }
        });
      }
    };
    const tick = (now: number) => {
      began ||= now;
      step = Math.round((now - began) / 10); draw(); // by the clock, so slow machines finish on time too
      if (current.length && step < current[0].path.length) raf = requestAnimationFrame(tick);
      else setDone(true);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.min(260, Math.round(w / 5));
      rows = Array.from({ length: ROWS }, (_, r) => Float32Array.from({ length: cols + 1 }, (_, c) => height(c / cols, zOf(r))));
      draw();
    };
    start.current = (p) => {
      cancelAnimationFrame(raf);
      current = race(p); step = 0; began = 0; setRuns(current); setDone(false);
      if (prefersReducedMotion()) { step = 1e4; draw(); setDone(true); } else raf = requestAnimationFrame(tick);
    };
    const onClick = (e: MouseEvent) => {
      const b = canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      // the nearest ridge at or above the pointer is the ground that was clicked
      for (let r = ROWS - 1; r >= 0; r--) {
        const z = zOf(r), x = (px - w / 2) / (w * spread(z)) + 0.5;
        if (project(x, z)[1] <= py) { start.current([Math.min(0.97, Math.max(0.03, x)), Math.min(0.97, Math.max(0.03, z))]); return; }
      }
    };

    colours(); resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const mo = new MutationObserver(() => { colours(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    let t = 0;
    if (play) { canvas.addEventListener('click', onClick); t = window.setTimeout(() => start.current(START), 1100); }
    return () => { cancelAnimationFrame(raf); clearTimeout(t); ro.disconnect(); mo.disconnect(); canvas.removeEventListener('click', onClick); };
  }, [play]);

  const again = useCallback(() => start.current([0.12 + Math.random() * 0.76, 0.45 + Math.random() * 0.45]), []);
  const best = done && runs.length ? runs.reduce((a, b) => (b.loss < a.loss ? b : a)).name : '';
  return (
    <>
      <canvas ref={ref} className="landscape" aria-hidden="true" />
      {play && (
        <div className="race">
          <p>These mountains are a loss landscape. <span>Click anywhere on them to race three optimizers to the valley.</span></p>
          <ul>
            {(['SGD', 'Momentum', 'Adam'] as const).map((n, i) => (
              <li key={n} className={best === n ? 'best' : ''}><i style={{ background: `var(--ball-${i + 1})` }} />{n}{best && <span>{runs[i].loss.toFixed(3)}</span>}</li>
            ))}
          </ul>
          <button type="button" onClick={again}>Race again</button>
        </div>
      )}
    </>
  );
}
