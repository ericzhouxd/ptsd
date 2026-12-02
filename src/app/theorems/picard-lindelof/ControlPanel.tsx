/**
 * ControlPanel — the contents of the floating panel for the Picard–Lindelöf scene.
 *
 * Composes the ODE picker, region sliders, iteration controls and the
 * convergence readout. The glass container lives in <FloatingControls>.
 */
"use client";

import { OdePicker } from "@/scenes/picard-lindelof/OdePicker";
import { RegionInput } from "@/scenes/picard-lindelof/RegionInput";
import { IterationControls } from "@/scenes/picard-lindelof/IterationControls";
import { ConvergenceReadout } from "@/scenes/picard-lindelof/ConvergenceReadout";

export default function ControlPanel() {
  return (
    <div className="flex flex-col gap-4 w-[280px]">
      <OdePicker />
      <RegionInput />
      <IterationControls />
      <ConvergenceReadout />
    </div>
  );
}
