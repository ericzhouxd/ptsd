/**
 * ConvergenceReadout — the proof's constants and the contraction, measured.
 *
 * Shows the numerically estimated M and L on R, the resulting h = min(a, b/M),
 * and the Bielecki distances d_j = ‖φ_j − φ_{j−1}‖_λ (λ = 2L) on I as a
 * log-scale bar strip. The proof says each bar is at most half the previous
 * one; the current ratio d_k / d_{k−1} is printed so you can check.
 */
"use client";

import { Tex } from "@/components/math/Tex";
import { K_MAX, usePicardStore } from "./sceneStore";
import { usePicardData } from "./usePicardData";

const fmt = (v: number) =>
  !Number.isFinite(v) ? "—" : v === 0 ? "0" : Math.abs(v) < 1e-3 ? v.toExponential(1) : v.toFixed(3);

const BAR_H = 36;
/** Distances below this are "converged" — drawn at the floor. */
const FLOOR = 1e-12;

export function ConvergenceReadout() {
  const k = usePicardStore((s) => s.k);
  const { M, L, h, boundsOk, distances } = usePicardData();

  const ds = distances.slice(1); // d_1 … d_K
  const logs = ds.map((d) => Math.log10(Math.max(d, FLOOR)));
  const finiteLogs = logs.filter(Number.isFinite);
  const hi = finiteLogs.length ? Math.max(...finiteLogs) : 0;
  const lo = Math.min(hi - 1, finiteLogs.length ? Math.min(...finiteLogs) : -1);

  const dk = distances[k];
  const ratio = k >= 2 && distances[k - 1] > FLOOR ? dk / distances[k - 1] : NaN;

  return (
    <div className="flex flex-col gap-2 text-xs">
      <div className="grid grid-cols-3 gap-2 font-mono">
        <span className="text-fg-muted">
          M ≈ <span className="text-fg">{fmt(M)}</span>
        </span>
        <span className="text-fg-muted">
          L ≈ <span className="text-fg">{fmt(L)}</span>
        </span>
        <span className="text-fg-muted">
          h = <span className="text-fg">{fmt(h)}</span>
        </span>
      </div>

      {!boundsOk && (
        <p className="text-red leading-snug max-w-[280px]">
          f is undefined or unbounded somewhere on R — the hypotheses fail, so nothing is guaranteed.
        </p>
      )}
      {boundsOk && L > 50 && (
        <p className="text-red leading-snug max-w-[280px]">
          L is huge: f is probably not Lipschitz in y on R.
        </p>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-fg-muted">
          <Tex>{"d_j = \\|\\varphi_j - \\varphi_{j-1}\\|_\\lambda"}</Tex> on <Tex>{"I"}</Tex> (log scale)
        </span>
        <svg width="100%" height={BAR_H} viewBox={`0 0 ${K_MAX * 10} ${BAR_H}`} preserveAspectRatio="none">
          {logs.map((l, i) => {
            const j = i + 1;
            const frac = Number.isFinite(l) ? (l - lo) / (hi - lo) : 0;
            const height = Math.max(1.5, frac * (BAR_H - 2));
            return (
              <rect
                key={j}
                x={i * 10 + 1.5}
                y={BAR_H - height}
                width={7}
                height={height}
                rx={1}
                className={j === k ? "fill-yellow" : j < k ? "fill-blue" : "fill-grid"}
              />
            );
          })}
        </svg>
        <div className="flex justify-between font-mono text-fg-muted">
          <span>
            d<sub>{Math.max(k, 1)}</sub> = <span className="text-fg">{k >= 1 ? fmt(dk) : "—"}</span>
          </span>
          <span>
            ratio ={" "}
            <span className={Number.isFinite(ratio) && ratio <= 0.51 ? "text-green" : "text-fg"}>
              {Number.isFinite(ratio) ? ratio.toFixed(3) : "—"}
            </span>{" "}
            ≤ ½
          </span>
        </div>
      </div>
    </div>
  );
}
