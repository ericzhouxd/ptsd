/**
 * IterateStack — the Picard iterates φ₀, …, φ_k, lifted into depth.
 *
 * Iterate j is drawn at z = −j inside a group whose z-scale is a spring Δ:
 *   • stacked → Δ springs to DEPTH_SPACING, curves fan out into a stack you
 *     can orbit around; faint "rails" join φ_j(t) across j at a few fixed t,
 *     and you watch them straighten out as the sequence converges.
 *   • flat    → Δ springs to ~0 and everything collapses into the z = 0 plane
 *     on top of the slope field and the reference solution.
 *
 * Scaling one parent group means the spring touches exactly one number per
 * frame — no per-curve geometry rebuilds (same spring + useFrame idea as
 * primitives/VectorArrow.tsx).
 *
 * The part of each curve inside I = [t₀−h, t₀+h] is drawn bright; outside I
 * (where the theorem promises nothing) it's dimmed.
 */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useSpring } from "@react-spring/three";
import { Color, type Group } from "three";
import { curvePieces } from "@/lib/picard";
import { palette, lineWidths, motion } from "@/lib/theme";
import { Html2DOverlay } from "@/scenes/primitives/Html2DOverlay";
import { K_MAX } from "./sceneStore";

type Vec3 = [number, number, number];

const DEPTH_SPACING = 0.5;
/** Three.js dislikes a zero scale (singular normal matrix); this is visually flat. */
const FLAT = 1e-3;

const OLD = new Color(palette.iterateOld);
const NEW = new Color(palette.iterate);

function iterateStyle(j: number, k: number): { color: string; opacity: number } {
  if (j === k) return { color: palette.iterate, opacity: 1 };
  const s = k === 0 ? 1 : j / k;
  return { color: "#" + OLD.clone().lerp(NEW, s * 0.6).getHexString(), opacity: 0.35 + 0.4 * s };
}

export function IterateStack({
  ts,
  iterates,
  k,
  t0,
  h,
  stacked,
  window,
}: {
  ts: number[];
  iterates: number[][];
  k: number;
  t0: number;
  h: number;
  stacked: boolean;
  window: number;
}) {
  const groupRef = useRef<Group>(null);
  const [spring, api] = useSpring(() => ({
    depth: stacked ? DEPTH_SPACING : FLAT,
    config: motion.defaultSpring,
  }));

  useEffect(() => {
    api.start({ depth: stacked ? DEPTH_SPACING : FLAT });
  }, [stacked, api]);

  useFrame(() => {
    if (groupRef.current) groupRef.current.scale.z = spring.depth.get();
  });

  // Polylines for every iterate (computed for all K_MAX so moving k is free).
  const pieces = useMemo(
    () =>
      iterates.map((ys, j) =>
        curvePieces(ts, ys, t0, h, window).map((p) => ({
          inside: p.inside,
          points: p.points.map(([t, y]) => [t, y, -j] as Vec3),
        }))
      ),
    [ts, iterates, t0, h, window]
  );

  // Rails: at a few t ∈ I, connect (t, φ_j(t), −j) for j = 0…K_MAX.
  const rails = useMemo(() => {
    if (h <= 0) return [];
    const dt = ts[1] - ts[0];
    const mid = Math.round((t0 - ts[0]) / dt);
    return [-1, -0.5, 0.5, 1].map((frac) => {
      const i = mid + Math.round((frac * h) / dt);
      const pts: Vec3[] = [];
      for (let j = 0; j <= K_MAX; j++) {
        const y = iterates[j][i];
        if (!Number.isFinite(y) || Math.abs(y) > window) break;
        pts.push([ts[i], y, -j]);
      }
      return pts;
    });
  }, [ts, iterates, t0, h, window]);

  // Label anchor: right end of I on the newest iterate (fall back to t₀).
  const label = useMemo((): Vec3 => {
    const dt = ts[1] - ts[0];
    const mid = Math.round((t0 - ts[0]) / dt);
    const i = Math.min(ts.length - 1, mid + Math.floor(h / dt));
    const y = iterates[k][i];
    return Number.isFinite(y) && Math.abs(y) <= window ? [ts[i], y, -k] : [t0, iterates[k][mid], -k];
  }, [ts, iterates, k, t0, h, window]);

  return (
    <group ref={groupRef}>
      {pieces.slice(0, k + 1).map((ps, j) => {
        const { color, opacity } = iterateStyle(j, k);
        return ps.map((p, pi) => (
          <Line
            key={`${j}-${pi}`}
            points={p.points}
            color={color}
            lineWidth={j === k ? lineWidths.thick : lineWidths.normal}
            transparent
            opacity={p.inside ? opacity : opacity * 0.3}
          />
        ));
      })}

      {stacked &&
        k > 0 &&
        rails.map((pts, r) =>
          pts.length > k ? (
            <Line
              key={`rail-${r}`}
              points={pts.slice(0, k + 1)}
              color={palette.fgMuted}
              lineWidth={lineWidths.thin}
              transparent
              opacity={0.35}
            />
          ) : null
        )}

      <Html2DOverlay position={label} className="text-sm text-yellow whitespace-nowrap select-none font-latex">
        φ<sub>{k}</sub>
      </Html2DOverlay>
    </group>
  );
}
