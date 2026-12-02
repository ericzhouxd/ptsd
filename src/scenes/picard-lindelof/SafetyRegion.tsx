/**
 * SafetyRegion — the geometry the proof lives in, drawn in the z = 0 plane.
 *
 *   • Rectangle R = [t₀−a, t₀+a] × [y₀−b, y₀+b] (outline)
 *   • The cone |y − y₀| ≤ M|t − t₀| over I = [t₀−h, t₀+h] (faint fill). Every
 *     Picard iterate stays inside it, which is why T maps X into X.
 *   • Dashed verticals at t = t₀ ± h marking the guaranteed interval I.
 */
"use client";

import { useEffect, useMemo } from "react";
import { Line } from "@react-three/drei";
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from "three";
import { palette, lineWidths } from "@/lib/theme";
import { Html2DOverlay } from "@/scenes/primitives/Html2DOverlay";

type Vec3 = [number, number, number];

export function SafetyRegion({
  t0,
  y0,
  a,
  b,
  M,
  h,
  showCone,
}: {
  t0: number;
  y0: number;
  a: number;
  b: number;
  M: number;
  h: number;
  showCone: boolean;
}) {
  const rect: Vec3[] = [
    [t0 - a, y0 - b, 0],
    [t0 + a, y0 - b, 0],
    [t0 + a, y0 + b, 0],
    [t0 - a, y0 + b, 0],
    [t0 - a, y0 - b, 0],
  ];

  const cone = useMemo(() => {
    const r = M * h;
    // Two triangles meeting at (t₀, y₀). z slightly behind 0 so lines win.
    const z = -0.001;
    const verts = [
      t0, y0, z, t0 + h, y0 - r, z, t0 + h, y0 + r, z,
      t0, y0, z, t0 - h, y0 + r, z, t0 - h, y0 - r, z,
    ];
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(verts, 3));
    return g;
  }, [t0, y0, M, h]);
  useEffect(() => () => cone.dispose(), [cone]);

  return (
    <group>
      <Line points={rect} color={palette.region} lineWidth={lineWidths.thin} transparent opacity={0.55} />
      <Html2DOverlay position={[t0 + a, y0 + b, 0]} className="text-xs text-fg-muted select-none" offset={[6, -18]}>
        R
      </Html2DOverlay>

      {showCone && h > 0 && (
        <>
          <mesh geometry={cone}>
            <meshBasicMaterial color={palette.region} transparent opacity={0.07} side={DoubleSide} depthWrite={false} />
          </mesh>
          {[-1, 1].map((s) => (
            <Line
              key={s}
              points={[
                [t0 + s * h, y0 - b, 0],
                [t0 + s * h, y0 + b, 0],
              ]}
              color={palette.region}
              lineWidth={lineWidths.thin}
              dashed
              dashSize={0.12}
              gapSize={0.1}
              transparent
              opacity={0.5}
            />
          ))}
          <Html2DOverlay
            position={[t0 + h, y0 - b, 0]}
            className="text-xs text-fg-muted whitespace-nowrap select-none"
            offset={[-14, 4]}
          >
            t₀+h
          </Html2DOverlay>
        </>
      )}
    </group>
  );
}
