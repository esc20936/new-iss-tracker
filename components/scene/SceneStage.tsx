"use client";

import dynamic from "next/dynamic";

// WebGL can't render on the server, so load the Canvas island client-side only.
const SceneClient = dynamic(() => import("./SceneClient"), { ssr: false });

export function SceneStage() {
  return <SceneClient />;
}
