/**
 * PicardScene — the (t, y) plane for y′ = f(t, y), with Picard iterates in depth.
 *
 * The XY plane of the world IS the (t, y) plane. In it (z = 0):
 *   • Faint reference grid + t/y axes
 *   • Slope field of f
 *   • Rectangle R, the cone |y − y₀| ≤ M|t − t₀|, and the interval I = [t₀ ± h]
 *   • The true solution (RK4), dashed — the fixed point the iterates chase
 *   • The initial point (t₀, y₀)
 * Behind it: the iterates φ₀ … φ_k, iterate j at depth −j·Δ (IterateStack).
 *
 * See LEARNING.md §"react-three-fiber" and §"zustand".
 */
"use client";

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { SceneCanvas } from "@/scenes/primitives/SceneCanvas";
import { Axes } from "@/scenes/primitives/Axes";
import { Grid } from "@/scenes/primitives/Grid";
import { Html2DOverlay } from "@/scenes/primitives/Html2DOverlay";
import { LabeledPoint } from "@/scenes/primitives/LabeledPoint";
import { curvePieces } from "@/lib/picard";
import { palette, lineWidths } from "@/lib/theme";
import { usePicardStore } from "./sceneStore";
import { usePicardData } from "./usePicardData";
import { SlopeField } from "./SlopeField";
import { SafetyRegion } from "./SafetyRegion";
import { IterateStack } from "./IterateStack";

const GRID_SIZE = 4;
const GRID_DIVISIONS = 8;
/** Curves are clipped to this square so blow-ups don't produce huge geometry. */
const WINDOW = 4.5;

export function PicardScene() {
  const f = usePicardStore((s) => s.f);
  const t0 = usePicardStore((s) => s.t0);
  const y0 = usePicardStore((s) => s.y0);
  const a = usePicardStore((s) => s.a);
  const b = usePicardStore((s) => s.b);
  const k = usePicardStore((s) => s.k);
  const stacked = usePicardStore((s) => s.stacked);
  const data = usePicardData();

  const solutionPieces = useMemo(
    () => curvePieces(data.ts, data.solution, t0, data.h, WINDOW),
    [data.ts, data.solution, t0, data.h]
  );

  return (
    <SceneCanvas cameraPosition={[4.5, 2.5, 11]} fov={40}>
      <Grid size={GRID_SIZE} divisions={GRID_DIVISIONS} color={palette.gridDim} lineWidth={lineWidths.thin} />
      <Axes length={GRID_SIZE * 0.95} dim={2} lineWidth={lineWidths.thin} />
      <Html2DOverlay position={[GRID_SIZE * 0.95, 0, 0]} className="text-sm text-fg-muted select-none font-latex">
        t
      </Html2DOverlay>
      <Html2DOverlay position={[0, GRID_SIZE * 0.95, 0]} className="text-sm text-fg-muted select-none font-latex">
        y
      </Html2DOverlay>

      <SlopeField f={f} extent={GRID_SIZE} />

      <SafetyRegion t0={t0} y0={y0} a={a} b={b} M={data.M} h={data.h} showCone={data.boundsOk} />

      {/* The fixed point φ* that the iterates converge to (on I). */}
      {solutionPieces.map((p, i) => (
        <Line
          key={i}
          points={p.points}
          color={palette.fg}
          lineWidth={lineWidths.normal}
          dashed
          dashSize={0.1}
          gapSize={0.08}
          transparent
          opacity={p.inside ? 0.8 : 0.25}
        />
      ))}

      <IterateStack
        ts={data.ts}
        iterates={data.iterates}
        k={k}
        t0={t0}
        h={data.h}
        stacked={stacked}
        window={WINDOW}
      />

      <LabeledPoint position={[t0, y0, 0]} color={palette.fg} size={0.07} label="(t₀, y₀)" />
    </SceneCanvas>
  );
}
