/**
 * Cookie utilities for persisting date and location
 */

import Cookies from 'js-cookie';

const COOKIE_DATE_KEY = 'daggradur_date';
const COOKIE_LAT_KEY = 'daggradur_lat';
const COOKIE_LON_KEY = 'daggradur_lon';
const COOKIE_EXPIRY_DAYS = 30;

export interface StoredLocation {
  latitude: number;
  longitude: number;
}

/**
 * Save date to cookie
 */
export function saveDate(date: string): void {
  Cookies.set(COOKIE_DATE_KEY, date, { expires: COOKIE_EXPIRY_DAYS });
}

/**
 * Get date from cookie
 */
export function getDate(): string | null {
  return Cookies.get(COOKIE_DATE_KEY) || null;
}

/**
 * Save location coordinates to cookies
 */
export function saveLocation(location: StoredLocation): void {
  Cookies.set(COOKIE_LAT_KEY, location.latitude.toString(), { expires: COOKIE_EXPIRY_DAYS });
  Cookies.set(COOKIE_LON_KEY, location.longitude.toString(), { expires: COOKIE_EXPIRY_DAYS });
}

/**
 * Get location from cookies
 */
export function getLocation(): StoredLocation | null {
  const lat = Cookies.get(COOKIE_LAT_KEY);
  const lon = Cookies.get(COOKIE_LON_KEY);

  if (lat && lon) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (!isNaN(latitude) && !isNaN(longitude)) {
      return { latitude, longitude };
    }
  }

  return null;
}

/**
 * Clear all daggráður cookies
 */
export function clearCookies(): void {
  Cookies.remove(COOKIE_DATE_KEY);
  Cookies.remove(COOKIE_LAT_KEY);
  Cookies.remove(COOKIE_LON_KEY);
}

