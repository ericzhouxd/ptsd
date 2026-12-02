/**
 * RegionInput — sliders for the initial point (t₀, y₀) and R's half-widths a, b.
 *
 * Sliders rather than number fields: the store clamps these to keep R on
 * screen, and clamping a half-typed number ("0." → 0.1) fights the user.
 */
"use client";

import { usePicardStore } from "./sceneStore";

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-fg-muted text-xs w-5 font-latex">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-yellow"
      />
      <span className="text-fg text-xs font-mono w-9 text-right tabular-nums">{value.toFixed(1)}</span>
    </label>
  );
}

export function RegionInput() {
  const t0 = usePicardStore((s) => s.t0);
  const y0 = usePicardStore((s) => s.y0);
  const a = usePicardStore((s) => s.a);
  const b = usePicardStore((s) => s.b);
  const setT0 = usePicardStore((s) => s.setT0);
  const setY0 = usePicardStore((s) => s.setY0);
  const setA = usePicardStore((s) => s.setA);
  const setB = usePicardStore((s) => s.setB);

  return (
    <div className="flex flex-col gap-1">
      <Slider label="t₀" value={t0} min={-3.5} max={3.5} onChange={setT0} />
      <Slider label="y₀" value={y0} min={-3.5} max={3.5} onChange={setY0} />
      <Slider label="a" value={a} min={0.1} max={4} onChange={setA} />
      <Slider label="b" value={b} min={0.1} max={4} onChange={setB} />
    </div>
  );
}
