"use client";

import dynamic from "next/dynamic";

const TerrainHero = dynamic(() => import("./TerrainHero"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-[radial-gradient(ellipse_at_60%_45%,rgba(224,122,95,0.12),rgba(216,180,154,0.06)_38%,#131826_78%)]" />
  ),
});

export function TerrainHeroClient() {
  return <TerrainHero />;
}
