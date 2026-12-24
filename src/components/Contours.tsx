import { useEffect, useRef } from 'react';
import { height } from '../lib/terrain';

/** The hero landscape seen from above, as a contour map (marching squares). Drawn once per size. */
export function Contours() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!;
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || !h) return;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      const nx = Math.ceil(w / 7), ny = Math.ceil(h / 7), dx = w / nx, dy = h / ny;
      const f = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => height(i / nx, 1 - j / ny)));
      for (let l = 0; l < 17; l++) {
        const v = 0.04 + l * 0.055;
        ctx.lineWidth = l % 4 === 0 ? 1.5 : 0.8;
        ctx.beginPath();
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const a = f[j][i], b = f[j][i + 1], c = f[j + 1][i + 1], d = f[j + 1][i], cut: [number, number][] = [];
          if (a > v !== b > v) cut.push([i + (v - a) / (b - a), j]);
          if (b > v !== c > v) cut.push([i + 1, j + (v - b) / (c - b)]);
          if (d > v !== c > v) cut.push([i + (v - d) / (c - d), j + 1]);
          if (a > v !== d > v) cut.push([i, j + (v - a) / (d - a)]);
          for (let k = 0; k + 1 < cut.length; k += 2) { ctx.moveTo(cut[k][0] * dx, cut[k][1] * dy); ctx.lineTo(cut[k + 1][0] * dx, cut[k + 1][1] * dy); }
        }
        ctx.stroke();
      }
    };
    const ro = new ResizeObserver(draw); ro.observe(canvas);
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} className="contours" aria-hidden="true" />;
}
