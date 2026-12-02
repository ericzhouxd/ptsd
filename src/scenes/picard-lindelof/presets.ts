/**
 * Curated right-hand sides for the Picard–Lindelöf scene.
 *
 * Each preset carries its own rectangle R (center t₀, y₀; half-widths a, b)
 * chosen so the interesting behaviour fits inside the [−4, 4]² window.
 * `expr` is mathjs syntax and is what appears in the text field.
 */
export type Preset = {
  id: string;
  /** Short chip label (plain text, no LaTeX). */
  label: string;
  expr: string;
  t0: number;
  y0: number;
  a: number;
  b: number;
};

export const PRESETS: Preset[] = [
  { id: "exp", label: "y′ = y", expr: "y", t0: 0, y0: 1, a: 2, b: 2 },
  { id: "esin", label: "y′ = cos(t)·y", expr: "cos(t) * y", t0: 0, y0: 1, a: 3, b: 2 },
  { id: "gauss", label: "y′ = −t·y", expr: "-t * y", t0: 0, y0: 1.5, a: 2, b: 1.5 },
  { id: "linear", label: "y′ = sin(t) − y", expr: "sin(t) - y", t0: 0, y0: 0, a: 3, b: 1.5 },
  { id: "riccati", label: "y′ = t − y²", expr: "t - y^2", t0: 0, y0: 0, a: 2, b: 1.5 },
  { id: "blowup", label: "y′ = y²", expr: "y^2", t0: 0, y0: 1, a: 1.5, b: 1 },
];

export const DEFAULT_PRESET = PRESETS[0];
