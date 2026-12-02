/**
 * picard — numerics for the Picard–Lindelöf scene. Pure functions, no React.
 *
 * Setup (matches statement.mdx):
 *   R = [t₀−a, t₀+a] × [y₀−b, y₀+b],   |f| ≤ M on R,   f is L-Lipschitz in y.
 *   h = min(a, b/M),   I = [t₀−h, t₀+h].
 *   Picard operator  (Tφ)(t) = y₀ + ∫_{t₀}^t f(s, φ(s)) ds.
 *
 * We sample functions on a uniform grid over the WHOLE of [t₀−a, t₀+a] (not
 * just I) so the scene can show what happens outside the guaranteed interval
 * too, dimmed. Convergence measurements only ever look at grid points in I.
 */

export type Rhs = (t: number, y: number) => number;
type Vec3 = [number, number, number];

/** Values whose magnitude exceeds this are treated as "blown up" (NaN). */
const BLOWUP = 1e6;

const clean = (v: number) => (Number.isFinite(v) && Math.abs(v) < BLOWUP ? v : NaN);

/**
 * Estimate M = sup_R |f| and L = sup_R |∂f/∂y| by sampling a grid on R.
 * Returns non-finite numbers if f is undefined/unbounded somewhere on the grid.
 * These are numerical estimates — good enough to draw R's geometry, not a proof.
 */
export function estimateBounds(
  f: Rhs,
  t0: number,
  y0: number,
  a: number,
  b: number,
  samples = 40
): { M: number; L: number } {
  let M = 0;
  let L = 0;
  const dy = (2 * b) / samples;
  for (let i = 0; i <= samples; i++) {
    const t = t0 - a + (2 * a * i) / samples;
    let prev = NaN;
    for (let j = 0; j <= samples; j++) {
      const y = y0 - b + j * dy;
      const v = f(t, y);
      if (!Number.isFinite(v)) return { M: Infinity, L: Infinity };
      M = Math.max(M, Math.abs(v));
      if (j > 0) L = Math.max(L, Math.abs(v - prev) / dy);
      prev = v;
    }
  }
  return { M, L };
}

/** h = min(a, b/M). With M = 0 the solution is constant, so h = a. */
export function existenceInterval(a: number, b: number, M: number): number {
  if (!Number.isFinite(M)) return 0;
  if (M === 0) return a;
  return Math.min(a, b / M);
}

/** Uniform grid on [t₀−a, t₀+a] with an odd number of points; t₀ sits at index `mid`. */
export function tGrid(t0: number, a: number, N = 401): { ts: number[]; mid: number; dt: number } {
  const n = N % 2 === 0 ? N + 1 : N;
  const mid = (n - 1) / 2;
  const dt = a / mid;
  const ts = Array.from({ length: n }, (_, i) => t0 + (i - mid) * dt);
  return { ts, mid, dt };
}

/**
 * Apply the Picard operator once on the grid: cumulative trapezoid integral of
 * f(s, φ(s)) outward from t₀ in both directions. Once a value blows up (NaN),
 * everything further from t₀ is NaN too.
 */
export function picardStep(f: Rhs, ts: number[], mid: number, dt: number, y0: number, phi: number[]): number[] {
  const g = ts.map((t, i) => clean(f(t, phi[i])));
  const out = new Array<number>(ts.length);
  out[mid] = y0;
  for (let i = mid + 1; i < ts.length; i++) out[i] = clean(out[i - 1] + (dt / 2) * (g[i - 1] + g[i]));
  for (let i = mid - 1; i >= 0; i--) out[i] = clean(out[i + 1] - (dt / 2) * (g[i] + g[i + 1]));
  return out;
}

/** φ₀ ≡ y₀, φ₁ = Tφ₀, …, φ_K. Returns K+1 arrays of y-values on `ts`. */
export function picardIterates(f: Rhs, ts: number[], mid: number, dt: number, y0: number, K: number): number[][] {
  const out: number[][] = [ts.map(() => y0)];
  for (let k = 0; k < K; k++) out.push(picardStep(f, ts, mid, dt, y0, out[k]));
  return out;
}

/** Classical RK4 on the grid, both directions from t₀ — the "true" solution for reference. */
export function rk4Solution(f: Rhs, ts: number[], mid: number, dt: number, y0: number): number[] {
  const out = new Array<number>(ts.length);
  out[mid] = y0;
  const step = (t: number, y: number, h: number) => {
    const k1 = f(t, y);
    const k2 = f(t + h / 2, y + (h / 2) * k1);
    const k3 = f(t + h / 2, y + (h / 2) * k2);
    const k4 = f(t + h, y + h * k3);
    return clean(y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
  };
  for (let i = mid + 1; i < ts.length; i++) out[i] = step(ts[i - 1], out[i - 1], dt);
  for (let i = mid - 1; i >= 0; i--) out[i] = step(ts[i + 1], out[i + 1], -dt);
  return out;
}

/**
 * Bielecki-weighted distance on I:  ‖u − v‖_λ = sup_{|t−t₀|≤h} e^{−λ|t−t₀|} |u(t) − v(t)|.
 * With λ = 2L the Picard operator is a ½-contraction in this norm (see proof.mdx).
 */
export function weightedDistance(
  u: number[],
  v: number[],
  ts: number[],
  t0: number,
  h: number,
  lambda: number
): number {
  let d = 0;
  for (let i = 0; i < ts.length; i++) {
    const s = Math.abs(ts[i] - t0);
    if (s > h + 1e-12) continue;
    const diff = Math.abs(u[i] - v[i]);
    if (!Number.isFinite(diff)) return NaN;
    d = Math.max(d, Math.exp(-lambda * s) * diff);
  }
  return d;
}

/**
 * Slope-field segments over the square [−extent, extent]²: at each lattice
 * point, a short segment in direction (1, f(t, y)), centered on the point.
 */
export function slopeField(f: Rhs, extent: number, spacing: number, length: number): Array<[Vec3, Vec3]> {
  const out: Array<[Vec3, Vec3]> = [];
  const n = Math.floor(extent / spacing);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const t = i * spacing;
      const y = j * spacing;
      const s = f(t, y);
      if (!Number.isFinite(s)) continue;
      const norm = Math.hypot(1, s);
      const dx = (length / 2) / norm;
      const dy = (length / 2) * (s / norm);
      out.push([[t - dx, y - dy, 0], [t + dx, y + dy, 0]]);
    }
  }
  return out;
}

/**
 * Split a sampled curve into drawable polylines. A new piece starts whenever
 * the curve crosses |t − t₀| = h (so the inside-I part can be drawn brighter),
 * leaves the visible square [−window, window]², or hits a NaN.
 */
export function curvePieces(
  ts: number[],
  ys: number[],
  t0: number,
  h: number,
  window: number
): Array<{ points: Vec3[]; inside: boolean }> {
  const pieces: Array<{ points: Vec3[]; inside: boolean }> = [];
  let cur = null as { points: Vec3[]; inside: boolean } | null;
  for (let i = 0; i < ts.length; i++) {
    const y = ys[i];
    if (!Number.isFinite(y) || Math.abs(y) > window || Math.abs(ts[i]) > window) {
      if (cur && cur.points.length >= 2) pieces.push(cur);
      cur = null;
      continue;
    }
    const inside = Math.abs(ts[i] - t0) <= h + 1e-12;
    const p: Vec3 = [ts[i], y, 0];
    if (!cur) {
      cur = { points: [p], inside };
    } else if (cur.inside !== inside) {
      // Share the boundary point so the two pieces join without a gap.
      const last: Vec3 = cur.points[cur.points.length - 1];
      if (cur.points.length >= 2) pieces.push(cur);
      cur = { points: [last, p], inside };
    } else {
      cur.points.push(p);
    }
  }
  if (cur && cur.points.length >= 2) pieces.push(cur);
  return pieces;
}
