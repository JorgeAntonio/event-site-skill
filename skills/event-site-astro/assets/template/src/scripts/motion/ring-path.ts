/** Geometry of the reversed-S route: a Catmull-Rom curve measured by length */
import gsap from 'gsap';

type Point = [number, number];
export type PathSample = { x: number; y: number; l: number };

/* Fractions of the screen. The first and last points sit outside the viewport so cards can enter and leave. */
export const SHAPE: Record<'wide' | 'small', Point[]> = {
  wide: [[0.46, -0.55], [0.47, -0.2], [0.54, 0.2], [0.74, 0.18], [0.89, 0.32], [0.73, 0.5], [0.54, 0.65], [0.63, 0.83], [0.84, 0.83], [1.18, 0.78], [1.45, 0.74]],
  small: [[-0.55, 0.53], [-0.22, 0.55], [0.18, 0.57], [0.62, 0.56], [0.83, 0.64], [0.5, 0.73], [0.18, 0.82], [0.4, 0.91], [0.8, 0.91], [1.22, 0.89], [1.55, 0.88]],
};

const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Turns the control points into a dense polyline that also stores the distance walked so far (`l`) */
export function samplePath(shape: Point[], width: number, height: number): PathSample[] {
  const points = shape.map(([x, y]): Point => [x * width, y * height]);
  const out: PathSample[] = [];
  for (let i = 1; i < points.length - 2; i++) {
    const [a, b, c, d] = points.slice(i - 1, i + 3);
    for (let k = 0; k < 30; k++) {
      const x = spline(a[0], b[0], c[0], d[0], k / 30);
      const y = spline(a[1], b[1], c[1], d[1], k / 30);
      const prev = out.at(-1);
      out.push({ x, y, l: prev ? prev.l + Math.hypot(x - prev.x, y - prev.y) : 0 });
    }
  }
  return out;
}

/** Point at distance `l` from the start (binary search). `k` goes from 0 to 1 along the path. */
export function along(path: PathSample[], l: number) {
  const end = path.length - 1;
  let lo = 0;
  let hi = end;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (path[mid].l < l) lo = mid;
    else hi = mid;
  }
  const a = path[lo];
  const b = path[hi];
  const t = (l - a.l) / (b.l - a.l || 1);
  return {
    x: gsap.utils.interpolate(a.x, b.x, t),
    y: gsap.utils.interpolate(a.y, b.y, t),
    k: gsap.utils.clamp(0, 1, l / path[end].l),
  };
}
