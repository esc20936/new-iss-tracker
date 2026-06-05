const DEG = Math.PI / 180;

/**
 * Subsolar point (the geographic lat/lon where the Sun is directly overhead)
 * for a given UTC instant, using the NOAA low-precision solar position model.
 *
 * This replaces the original project's incorrect "sun orbits a fixed Greenwich
 * lat/lon by hour" approximation, which ignored the date entirely.
 *
 * Reference: NOAA Solar Calculator equations.
 */
export function subsolarPoint(date: Date): { lat: number; lon: number } {
  // Julian day and Julian centuries since J2000.0
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;

  // Geometric mean longitude and mean anomaly of the Sun (degrees)
  const L0 = mod360(280.46646 + T * (36000.76983 + T * 0.0003032));
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);

  // Sun's equation of center (degrees)
  const C =
    Math.sin(M * DEG) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * DEG) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * DEG) * 0.000289;

  const trueLong = L0 + C;

  // Apparent longitude (nutation + aberration correction)
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG);

  // Mean obliquity of the ecliptic + correction (degrees)
  const seconds = 21.448 - T * (46.815 + T * (0.00059 - T * 0.001813));
  const eps0 = 23 + (26 + seconds / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * DEG);

  // Solar declination = subsolar latitude (degrees)
  const decl = Math.asin(Math.sin(eps * DEG) * Math.sin(lambda * DEG)) / DEG;

  // Equation of time (minutes)
  const y = Math.tan((eps / 2) * DEG) ** 2;
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const eqTime =
    (4 *
      (y * Math.sin(2 * L0 * DEG) -
        2 * e * Math.sin(M * DEG) +
        4 * e * y * Math.sin(M * DEG) * Math.cos(2 * L0 * DEG) -
        0.5 * y * y * Math.sin(4 * L0 * DEG) -
        1.25 * e * e * Math.sin(2 * M * DEG))) /
    DEG;

  // Subsolar longitude: the meridian where apparent solar time = noon.
  const utcMinutes =
    date.getUTCHours() * 60 +
    date.getUTCMinutes() +
    date.getUTCSeconds() / 60;
  const lonRaw = -((utcMinutes + eqTime) / 4 - 180);
  const lon = ((lonRaw + 540) % 360) - 180;

  return { lat: decl, lon };
}

function mod360(x: number): number {
  return ((x % 360) + 360) % 360;
}
