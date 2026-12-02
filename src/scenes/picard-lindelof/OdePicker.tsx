/**
 * OdePicker — preset chips plus a free-form f(t, y) field.
 *
 * Typing compiles on every keystroke (lib/odeExpr.ts). If the text doesn't
 * compile, the error shows under the field and the scene keeps drawing the
 * last valid f — so a half-typed expression never blanks the picture.
 */
"use client";

import { usePicardStore } from "./sceneStore";
import { PRESETS } from "./presets";

export function OdePicker() {
  const presetId = usePicardStore((s) => s.presetId);
  const exprText = usePicardStore((s) => s.exprText);
  const exprError = usePicardStore((s) => s.exprError);
  const setPreset = usePicardStore((s) => s.setPreset);
  const setExpr = usePicardStore((s) => s.setExpr);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5 max-w-[280px]">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p.id)}
            className={
              presetId === p.id
                ? "rounded-md border border-yellow/40 bg-yellow/15 text-yellow px-2 py-1 text-xs font-mono"
                : "rounded-md border border-glass-border text-fg-muted hover:text-fg px-2 py-1 text-xs font-mono transition-colors"
            }
          >
            {p.label}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2">
        <span className="text-fg-muted text-xs whitespace-nowrap font-mono">f(t, y) =</span>
        <input
          type="text"
          value={exprText}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setExpr(e.target.value)}
          className={`h-8 flex-1 min-w-0 rounded-md bg-glass-bg/60 border px-2 text-sm text-fg font-mono focus:outline-none transition-colors ${
            exprError ? "border-red/60" : "border-glass-border focus:border-yellow/60"
          }`}
        />
      </label>
      {exprError && <p className="text-red text-[11px] leading-snug max-w-[280px]">{exprError}</p>}
    </div>
  );
}
