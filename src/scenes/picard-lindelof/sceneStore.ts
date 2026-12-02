/**
 * sceneStore — zustand store holding the Picard–Lindelöf scene's state.
 *
 * Same reason for zustand as the Rank-Nullity scene: the 3D canvas and the
 * floating ControlPanel are siblings, and both need to read/write this state.
 *
 * State shape:
 *   presetId:  which preset chip is active, or "custom" once the user types
 *   exprText:  the raw text in the f(t, y) field (may be mid-typo)
 *   f:         the last expression that compiled — the scene always draws
 *              this, so a typo never blanks the picture
 *   exprError: mathjs's error for `exprText`, or null if it compiled
 *   t0, y0, a, b: the rectangle R = [t₀−a, t₀+a] × [y₀−b, y₀+b]
 *   k:         how many Picard iterates are shown (φ₀ … φ_k)
 *   stacked:   lift iterate j to depth z = −j·Δ (true) or flatten into z = 0
 *   playing:   auto-advance k
 *
 * See LEARNING.md §"zustand".
 */
import { create } from "zustand";
import type { Rhs } from "@/lib/picard";
import { compileRhs } from "@/lib/odeExpr";
import { DEFAULT_PRESET, PRESETS } from "./presets";

export const K_MAX = 10;

/** Keep R inside the visible [−4, 4]² window (roughly). */
const CENTER_LIMIT = 3.5;
const HALF_WIDTH_MIN = 0.1;
const HALF_WIDTH_MAX = 4;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function compileOrThrow(expr: string): Rhs {
  const r = compileRhs(expr);
  if (!r.ok) throw new Error(`Preset failed to compile: ${expr}`);
  return r.f;
}

type State = {
  presetId: string;
  exprText: string;
  f: Rhs;
  exprError: string | null;
  t0: number;
  y0: number;
  a: number;
  b: number;
  k: number;
  stacked: boolean;
  playing: boolean;
};

type Actions = {
  setPreset: (id: string) => void;
  setExpr: (text: string) => void;
  setT0: (v: number) => void;
  setY0: (v: number) => void;
  setA: (v: number) => void;
  setB: (v: number) => void;
  setK: (k: number) => void;
  step: () => void;
  toggleStacked: () => void;
  setPlaying: (p: boolean) => void;
};

export const usePicardStore = create<State & Actions>((set, get) => ({
  presetId: DEFAULT_PRESET.id,
  exprText: DEFAULT_PRESET.expr,
  f: compileOrThrow(DEFAULT_PRESET.expr),
  exprError: null,
  t0: DEFAULT_PRESET.t0,
  y0: DEFAULT_PRESET.y0,
  a: DEFAULT_PRESET.a,
  b: DEFAULT_PRESET.b,
  k: 3,
  stacked: true,
  playing: false,

  setPreset: (id) => {
    const p = PRESETS.find((q) => q.id === id);
    if (!p) return;
    set({
      presetId: p.id,
      exprText: p.expr,
      f: compileOrThrow(p.expr),
      exprError: null,
      t0: p.t0,
      y0: p.y0,
      a: p.a,
      b: p.b,
    });
  },
  setExpr: (text) => {
    const r = compileRhs(text);
    if (r.ok) set({ exprText: text, f: r.f, exprError: null, presetId: "custom" });
    else set({ exprText: text, exprError: r.error, presetId: "custom" });
  },
  setT0: (v) => set({ t0: clamp(v, -CENTER_LIMIT, CENTER_LIMIT) }),
  setY0: (v) => set({ y0: clamp(v, -CENTER_LIMIT, CENTER_LIMIT) }),
  setA: (v) => set({ a: clamp(v, HALF_WIDTH_MIN, HALF_WIDTH_MAX) }),
  setB: (v) => set({ b: clamp(v, HALF_WIDTH_MIN, HALF_WIDTH_MAX) }),
  setK: (k) => set({ k: clamp(Math.round(k), 0, K_MAX) }),
  step: () => {
    const { k } = get();
    if (k >= K_MAX) set({ playing: false });
    else set({ k: k + 1 });
  },
  toggleStacked: () => set((s) => ({ stacked: !s.stacked })),
  setPlaying: (playing) => set({ playing }),
}));
