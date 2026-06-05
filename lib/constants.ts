/**
 * App constants. The globe + 2D map share a geographic (lat/lon) frame.
 */

/** Proximity threshold (great-circle degrees) for ISS -> ground-station links. */
export const PROXIMITY_DEG = 24;

/** Orbit ground-track sampling: minutes before/after "now", and step in seconds. */
export const ORBIT_PAST_MIN = 45;
export const ORBIT_FUTURE_MIN = 45;
export const ORBIT_STEP_SEC = 30;

/** Client poll intervals (ms). */
export const ISS_POLL_MS = 4000;
export const GEO_POLL_MS = 15000;

/** NORAD catalog id for the ISS (ZARYA). */
export const ISS_NORAD_ID = 25544;

/** Asset paths (served from /public). */
export const ASSETS = {
  earthDay: "/assets/textures/earthDay.webp",
  stars: "/assets/textures/starsBackground.webp",
} as const;

/** Contact used in the Nominatim User-Agent (their usage policy requires one). */
export const NOMINATIM_CONTACT = "pablo.pees@gmail.com";

export const REPO_URL = "https://github.com/esc20936/UVG-ISS";
export const LINKEDIN_URL = "https://www.linkedin.com/in/pabloescobar/";
