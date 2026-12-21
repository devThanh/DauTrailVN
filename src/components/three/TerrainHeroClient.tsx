"use client";

import dynamic from "next/dynamic";

const TerrainHero = dynamic(() => import("./TerrainHero"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-[radial-gradient(ellipse_at_70%_50%,rgba(212,255,58,0.08),rgba(255,106,43,0.05)_35%,#0A0D0B_75%)]" />
  ),
});

export function TerrainHeroClient() {
  return <TerrainHero />;
}
