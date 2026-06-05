import { SceneStage } from "@/components/scene/SceneStage";

/**
 * Server Component shell. Renders crawler-friendly copy (visually hidden) and
 * mounts the client-only 3D island.
 */
export default function Home() {
  return (
    <main>
      <h1 className="sr-only">
        Live International Space Station (ISS) Tracker
      </h1>
      <p className="sr-only">
        Track the International Space Station in real time on an interactive 3D
        globe with accurate day/night lighting, live telemetry — latitude,
        longitude, altitude, and velocity — its predicted orbital path, and
        nearby ground stations.
      </p>
      <SceneStage />
    </main>
  );
}
