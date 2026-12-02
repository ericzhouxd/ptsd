/**
 * IterationControls — choose how many Picard iterates to show, autoplay them,
 * and toggle the depth stack.
 *
 * Play advances k every PLAY_MS until K_MAX, then stops. Pressing play at
 * K_MAX restarts from φ₀.
 */
"use client";

import { useEffect } from "react";
import { K_MAX, usePicardStore } from "./sceneStore";

const PLAY_MS = 750;

export function IterationControls() {
  const k = usePicardStore((s) => s.k);
  const playing = usePicardStore((s) => s.playing);
  const stacked = usePicardStore((s) => s.stacked);
  const setK = usePicardStore((s) => s.setK);
  const step = usePicardStore((s) => s.step);
  const setPlaying = usePicardStore((s) => s.setPlaying);
  const toggleStacked = usePicardStore((s) => s.toggleStacked);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(step, PLAY_MS);
    return () => clearInterval(id);
  }, [playing, step]);

  const onPlay = () => {
    if (playing) return setPlaying(false);
    if (k >= K_MAX) setK(0);
    setPlaying(true);
  };

  const buttonCls =
    "rounded-md border border-glass-border text-fg-muted hover:text-fg px-2.5 py-1 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2">
        <span className="text-fg-muted text-xs w-5 font-latex">k</span>
        <input
          type="range"
          min={0}
          max={K_MAX}
          step={1}
          value={k}
          onChange={(e) => {
            setPlaying(false);
            setK(parseInt(e.target.value, 10));
          }}
          className="flex-1 accent-yellow"
        />
        <span className="text-yellow text-xs font-mono w-9 text-right tabular-nums">{k}</span>
      </label>
      <div className="flex gap-1.5">
        <button type="button" onClick={onPlay} className={buttonCls}>
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            step();
          }}
          disabled={k >= K_MAX}
          className={`${buttonCls} disabled:opacity-40`}
        >
          Apply T
        </button>
        <button
          type="button"
          onClick={toggleStacked}
          className={
            stacked
              ? "rounded-md border border-yellow/40 bg-yellow/15 text-yellow px-2.5 py-1 text-xs"
              : buttonCls
          }
        >
          Stack in depth
        </button>
      </div>
    </div>
  );
}
