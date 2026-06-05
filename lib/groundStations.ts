import type { GroundStation } from "./types";

/**
 * NASA / partner ground-station network (migrated from the original
 * NasaFacilities.jsx). Coordinates in decimal degrees.
 */
export const GROUND_STATIONS: GroundStation[] = [
  { name: "Fairbanks, Alaska", lat: 64.8, lon: -147.5 },
  { name: "Wallops, Virginia", lat: 37.9, lon: -75.5 },
  { name: "Svalbard, Norway", lat: 78.229772, lon: 15.407786 },
  { name: "Kiruna, Sweden", lat: 67.857128, lon: 20.96 },
  { name: "Weilheim, Germany", lat: 49.54, lon: 8.66 },
  { name: "Singapore", lat: 1.35, lon: 103.82 },
  { name: "South Point, Hawaii", lat: 19.43, lon: -155.28 },
  { name: "White Sands, New Mexico", lat: 32.5056, lon: -106.6126 },
  { name: "Santiago, Chile", lat: -33.45, lon: -70.67 },
  { name: "Troll, Antarctica", lat: -72.016, lon: 2.53 },
  { name: "Hartebeesthoek, South Africa", lat: -25.7487, lon: 28.2678 },
  { name: "McMurdo, Antarctica", lat: -77.85, lon: 166.67 },
  { name: "Dongara, Australia", lat: -29.08, lon: 115.58 },
];
