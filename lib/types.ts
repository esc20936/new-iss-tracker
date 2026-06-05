export type Visibility = "daylight" | "eclipsed" | "unknown";

/** Normalized ISS telemetry returned by /api/iss. */
export interface IssTelemetry {
  latitude: number;
  longitude: number;
  /** Altitude above mean sea level, km. */
  altitudeKm: number;
  /** Ground velocity, km/h. */
  velocityKmh: number;
  visibility: Visibility;
  /** Unix seconds when the upstream sampled the position. */
  timestamp: number;
}

/** Two-line element set for orbit propagation. */
export interface Tle {
  name: string;
  line1: string;
  line2: string;
}

/** Result of reverse geocoding the sub-satellite point. */
export interface GeoOver {
  /** Human label, e.g. "Bavaria, Germany" or "Pacific Ocean". */
  label: string;
  /** True when the point resolved to open water / no address. */
  ocean: boolean;
}

export interface GroundStation {
  name: string;
  lat: number;
  lon: number;
}
