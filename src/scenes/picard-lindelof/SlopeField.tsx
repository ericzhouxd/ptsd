/**
 * SlopeField — short segments of slope f(t, y) on a lattice in the (t, y) plane.
 *
 * One batched drei <Segments> mesh, same pattern as primitives/Grid.tsx. The
 * `limit` is sized for the full lattice so points where f is undefined can be
 * skipped without remounting the mesh.
 */
"use client";

import { useMemo } from "react";
import { Segments, Segment } from "@react-three/drei";
import { slopeField, type Rhs } from "@/lib/picard";
import { palette, lineWidths } from "@/lib/theme";

export function SlopeField({
  f,
  extent,
  spacing = 0.5,
  length = 0.3,
}: {
  f: Rhs;
  extent: number;
  spacing?: number;
  length?: number;
}) {
  const segments = useMemo(() => slopeField(f, extent, spacing, length), [f, extent, spacing, length]);
  const n = Math.floor(extent / spacing);
  const limit = (2 * n + 1) ** 2;

  return (
    <Segments limit={limit} lineWidth={lineWidths.thin}>
      {segments.map((seg, i) => (
        <Segment key={i} start={seg[0]} end={seg[1]} color={palette.slopeField} />
      ))}
    </Segments>
  );
}
