/**
 * usePicardData — everything derived from (f, t₀, y₀, a, b), memoized.
 *
 * Both the 3D scene and the ConvergenceReadout call this. Each memoizes on
 * its own; the work (~11 Picard sweeps over 401 points + an RK4 pass + a
 * 41×41 bounds sample) is a few milliseconds, so sharing a cache isn't worth
 * the plumbing.
 *
 * Note: iterates are always computed up to K_MAX, independent of the slider,
 * so dragging k never recomputes anything — it only changes what's drawn.
 */
import { useMemo } from "react";
import {
  estimateBounds,
  existenceInterval,
  picardIterates,
  rk4Solution,
  tGrid,
  weightedDistance,
} from "@/lib/picard";
import { K_MAX, usePicardStore } from "./sceneStore";

export type PicardData = ReturnType<typeof computePicardData>;

function computePicardData(
  f: (t: number, y: number) => number,
  t0: number,
  y0: number,
  a: number,
  b: number
) {
  const { M, L } = estimateBounds(f, t0, y0, a, b);
  const boundsOk = Number.isFinite(M) && Number.isFinite(L);
  const h = existenceInterval(a, b, M);
  const lambda = 2 * (boundsOk ? L : 0);

  const { ts, mid, dt } = tGrid(t0, a);
  const iterates = picardIterates(f, ts, mid, dt, y0, K_MAX);
  const solution = rk4Solution(f, ts, mid, dt, y0);

  // distances[k] = ‖φ_k − φ_{k−1}‖_λ on I  (distances[0] is unused → NaN)
  const distances = iterates.map((phi, k) =>
    k === 0 ? NaN : weightedDistance(phi, iterates[k - 1], ts, t0, h, lambda)
  );

  return { M, L, h, lambda, boundsOk, ts, iterates, solution, distances };
}

export function usePicardData(): PicardData {
  const f = usePicardStore((s) => s.f);
  const t0 = usePicardStore((s) => s.t0);
  const y0 = usePicardStore((s) => s.y0);
  const a = usePicardStore((s) => s.a);
  const b = usePicardStore((s) => s.b);
  return useMemo(() => computePicardData(f, t0, y0, a, b), [f, t0, y0, a, b]);
}
