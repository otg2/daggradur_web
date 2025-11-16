/**
 * Utilities for finding weather stations using vedur.is API
 */

export interface Station {
  station: number; // API uses 'station' not 'id'
  name: string;
  lat: number; // API uses 'lat' not 'latitude'
  lon: number; // API uses 'lon' not 'longitude'
  active?: boolean;
  // For convenience, we'll add these in the lookup function
  id?: number;
  latitude?: number;
  longitude?: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find the nearest weather station to given coordinates
 */
export async function findNearestStation(
  latitude: number,
  longitude: number
): Promise<Station | null> {
  try {
    // Fetch all active stations
    const response = await fetch(
      'https://api.vedur.is/weather/stations?active=true',
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch stations: ${response.statusText}`);
    }

    const stations: Station[] = await response.json();

    if (stations.length === 0) {
      return null;
    }

    // Find nearest station
    let nearest: Station | null = null;
    let minDistance = Infinity;

    for (const station of stations) {
      if (station.lat && station.lon) {
        const distance = haversineDistance(
          latitude,
          longitude,
          station.lat,
          station.lon
        );
        if (distance < minDistance) {
          minDistance = distance;
          // Add convenience properties
          nearest = {
            ...station,
            id: station.station,
            latitude: station.lat,
            longitude: station.lon,
          };
        }
      }
    }

    return nearest;
  } catch (error) {
    console.error('Error finding nearest station:', error);
    return null;
  }
}

/**
 * Get station by ID
 */
export async function getStationById(stationId: number): Promise<Station | null> {
  try {
    const response = await fetch(
      `https://api.vedur.is/weather/stations/${stationId}`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching station:', error);
    return null;
  }
}

