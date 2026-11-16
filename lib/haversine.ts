export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Kantor Pusat: Menara Sudirman, Jakarta
export const OFFICE_COORDINATES: Coordinates = {
  latitude: -6.2155,
  longitude: 106.8166,
};

export const MAX_ALLOWED_RADIUS_METERS = 100;

export function calculateHaversineDistance(coord1: Coordinates, coord2: Coordinates): number {
  const EARTH_RADIUS_METERS = 6371000;
  const toRadians = (deg: number) => deg * (Math.PI / 180);

  const lat1Rad = toRadians(coord1.latitude);
  const lat2Rad = toRadians(coord2.latitude);
  const deltaLatRad = toRadians(coord2.latitude - coord1.latitude);
  const deltaLonRad = toRadians(coord2.longitude - coord1.longitude);

  const a =
    Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}
