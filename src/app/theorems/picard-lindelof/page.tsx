/**
 * Picard–Lindelöf theorem page.
 *
 * Same immersive layout as the Rank-Nullity page (see that file's header for
 * the z-stacking): live scene behind, Statement / Scene / Proof switched by
 * the side nav, floating controls in scene mode.
 *
 * This is a SERVER component. Statement and proof MDX render at build time;
 * the client-only pieces (Scene, ControlPanel) live behind their own files.
 *
 * See LEARNING.md §"The theorem-page layout".
 */
import Statement from "./statement.mdx";
import Proof from "./proof.mdx";
import Scene from "./Scene";
import ControlPanel from "./ControlPanel";
import { TheoremBackground } from "@/components/theorem/TheoremBackground";
import { StatementOverlay } from "@/components/theorem/StatementOverlay";
import { ProofOverlay } from "@/components/theorem/ProofOverlay";
import { FloatingControls } from "@/components/theorem/FloatingControls";
import { SectionNav } from "@/components/theorem/SectionNav";

const NAV_TARGETS = [
  { id: "statement" as const, label: "Statement" },
  { id: "scene" as const, label: "Scene" },
  { id: "proof" as const, label: "Proof" },
];

export default function Page() {
  return (
    <>
      <TheoremBackground>
        <Scene />
      </TheoremBackground>

      <FloatingControls>
        <ControlPanel />
      </FloatingControls>

      <SectionNav targets={NAV_TARGETS} />

      <StatementOverlay title="Picard–Lindelöf Theorem">
        <Statement />
      </StatementOverlay>

      <ProofOverlay title="Proof">
        <Proof />
      </ProofOverlay>
    </>
  );
}
