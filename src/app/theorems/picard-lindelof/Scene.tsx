/**
 * Scene — client wrapper around PicardScene that disables SSR.
 *
 * Same reasoning as rank-nullity/Scene.tsx: Three.js can't render on the
 * server, and `dynamic(..., { ssr: false })` must live in a client component.
 *
 * See LEARNING.md §"Next.js App Router".
 */
"use client";

import dynamic from "next/dynamic";

const PicardScene = dynamic(
  () => import("@/scenes/picard-lindelof/PicardScene").then((m) => m.PicardScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-full grid place-items-center text-fg-muted text-sm">
        Loading scene…
      </div>
    ),
  }
);

export default function Scene() {
  return <PicardScene />;
}
