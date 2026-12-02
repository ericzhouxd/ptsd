/**
 * odeExpr — turn a user-typed right-hand side "f(t, y)" into a JS function.
 *
 * Uses mathjs's expression parser (NOT `eval`): the string is parsed into an
 * AST once, then evaluated with a scope containing only `t` and `y`. Anything
 * that isn't a real number (complex results, matrices, thrown errors) becomes
 * NaN, which the numerics in lib/picard.ts treat as "undefined here".
 */
import { compile, type EvalFunction } from "mathjs";
import type { Rhs } from "./picard";

export type CompileResult = { ok: true; f: Rhs } | { ok: false; error: string };

const PROBES: Array<[number, number]> = [
  [0, 0],
  [0.5, 1],
  [-1, -0.5],
  [1.3, 2.1],
];

export function compileRhs(src: string): CompileResult {
  const trimmed = src.trim();
  if (!trimmed) return { ok: false, error: "Enter an expression in t and y." };

  let code: EvalFunction;
  try {
    code = compile(trimmed);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }

  // Probe a few points. Undefined symbols (e.g. typing `x`) throw here; a
  // function that is undefined at *some* probes (log(y), 1/t) is still fine.
  let firstError: string | null = null;
  let anyFinite = false;
  for (const [t, y] of PROBES) {
    try {
      const v = code.evaluate({ t, y });
      if (typeof v === "number" && Number.isFinite(v)) anyFinite = true;
    } catch (e) {
      firstError ??= (e as Error).message;
    }
  }
  if (firstError && !anyFinite) return { ok: false, error: firstError };
  if (!anyFinite) return { ok: false, error: "f(t, y) must evaluate to a real number." };

  const f: Rhs = (t, y) => {
    try {
      const v = code.evaluate({ t, y });
      return typeof v === "number" ? v : NaN;
    } catch {
      return NaN;
    }
  };
  return { ok: true, f };
}
