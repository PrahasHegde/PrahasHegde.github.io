// One loss landscape, used everywhere: the hero mountains, the contour maps and the optimizer race.
// x runs left to right and z from the viewer (0) to the horizon (1). Height is the loss.
const peak = (x: number, z: number, cx: number, cz: number, sx: number, sz: number) => Math.exp(-((x - cx) ** 2) / sx - ((z - cz) ** 2) / sz);

export function height(x: number, z: number): number {
  const massif =
    0.98 * peak(x, z, 0.76, 0.8, 0.013, 0.035) + 0.62 * peak(x, z, 0.9, 0.62, 0.012, 0.03) + 0.66 * peak(x, z, 0.6, 0.93, 0.009, 0.03) +
    0.34 * peak(x, z, 0.42, 0.92, 0.01, 0.03) + 0.2 * peak(x, z, 0.2, 0.86, 0.014, 0.03) + 0.24 * peak(x, z, 0.02, 0.72, 0.012, 0.05);
  const rock = 0.5 * Math.abs(Math.sin(31 * x + 9 * z)) + 0.3 * Math.abs(Math.sin(67 * x - 23 * z + 1)) + 0.2 * Math.abs(Math.sin(139 * x + 41 * z));
  const bowl = 0.34 * (x - 0.56) ** 2 + 0.3 * (z - 0.44) ** 2;
  const hills = 0.016 * Math.sin(19 * x + 5 * z) * Math.sin(15 * z + 2);
  return massif * (0.78 + 0.32 * rock) + bowl + hills + 0.03;
}

export type Point = [x: number, z: number];
export type Run = { name: 'SGD' | 'Momentum' | 'Adam'; path: Point[]; loss: number };

const STEPS = 260;
const clamp = (v: number) => Math.min(0.985, Math.max(0.015, v));
const grad = (x: number, z: number): Point => {
  const h = 1e-3;
  return [(height(x + h, z) - height(x - h, z)) / (2 * h), (height(x, z + h) - height(x, z - h)) / (2 * h)];
};

/** Really runs the three optimizers from the same start. Any of them can get stuck in a local minimum. */
export function race(start: Point): Run[] {
  const run = (name: Run['name'], step: (g: Point, t: number, s: number[]) => Point): Run => {
    let [x, z] = start;
    const s = [0, 0, 0, 0], path: Point[] = [[x, z]];
    for (let t = 1; t <= STEPS; t++) {
      const [dx, dz] = step(grad(x, z), t, s);
      x = clamp(x - dx); z = clamp(z - dz);
      path.push([x, z]);
    }
    return { name, path, loss: height(x, z) };
  };
  return [
    run('SGD', (g) => [0.004 * g[0], 0.004 * g[1]]),
    run('Momentum', (g, _t, s) => { s[0] = 0.92 * s[0] + g[0]; s[1] = 0.92 * s[1] + g[1]; return [0.0016 * s[0], 0.0016 * s[1]]; }),
    run('Adam', (g, t, s) => {
      return [0, 1].map((i) => {
        s[i] = 0.9 * s[i] + 0.1 * g[i]; s[i + 2] = 0.99 * s[i + 2] + 0.01 * g[i] ** 2;
        return (0.007 * (s[i] / (1 - 0.9 ** t))) / (Math.sqrt(s[i + 2] / (1 - 0.99 ** t)) + 1e-8);
      }) as Point;
    }),
  ];
}
