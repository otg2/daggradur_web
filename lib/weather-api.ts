/**
 * Weather API client for fetching hourly temperature data from Open-Meteo
 */

import { HourlyData } from './daggradur';
import { chunkDates } from './daggradur';

const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/era5';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TZ = 'Atlantic/Reykjavik';

/**
 * Fetch hourly temperature data for a date range and location
 */
export async function fetchHourly(
  fromDate: Date,
  toDate: Date,
  latitude: number,
  longitude: number
): Promise<HourlyData[]> {
  const series: HourlyData[] = [];
  
  // Get today's date in Reykjavik timezone (UTC-0, but we'll use local date)
  const todayLocal = new Date();
  todayLocal.setUTCHours(0, 0, 0, 0);
  
  // Normalize input dates to start of day
  const fromDateNorm = new Date(fromDate);
  fromDateNorm.setUTCHours(0, 0, 0, 0);
  const toDateNorm = new Date(toDate);
  toDateNorm.setUTCHours(0, 0, 0, 0);

  // Historical part (up to yesterday)
  const yesterday = new Date(todayLocal);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const histEnd = toDateNorm > yesterday ? yesterday : toDateNorm;

  if (fromDateNorm <= histEnd) {
    const chunks = chunkDates(fromDateNorm, histEnd, 31);
    
    for (const [start, end] of chunks) {
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        start_date: start.toISOString().split('T')[0],
        end_date: end.toISOString().split('T')[0],
        hourly: 'temperature_2m',
        timezone: TZ,
      });

      const response = await fetch(`${ARCHIVE_URL}?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch historical data: ${response.statusText}`);
      }

      const data = await response.json();
      const times = data.hourly?.time || [];
      const temps = data.hourly?.temperature_2m || [];

      for (let i = 0; i < times.length; i++) {
        const timestamp = new Date(times[i]);
        // Ensure timezone is set correctly
        const temp = parseFloat(temps[i]);
        if (!isNaN(temp)) {
          series.push({ timestamp, temperature: temp });
        }
      }

      // Be nice to the API
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  // Today part (if needed)
  if (toDateNorm >= todayLocal) {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      hourly: 'temperature_2m',
      timezone: TZ,
    });

    const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch forecast data: ${response.statusText}`);
    }

    const data = await response.json();
    const times = data.hourly?.time || [];
    const temps = data.hourly?.temperature_2m || [];

    // Get current time (rounded to hour)
    const nowLocal = new Date();
    nowLocal.setUTCMinutes(0, 0);
    nowLocal.setUTCMilliseconds(0);
    const startCut = fromDateNorm > todayLocal ? fromDateNorm : todayLocal;

    for (let i = 0; i < times.length; i++) {
      const timestamp = new Date(times[i]);
      const dateOnlyNorm = new Date(timestamp);
      dateOnlyNorm.setUTCHours(0, 0, 0, 0);
      
      if (
        dateOnlyNorm >= startCut &&
        dateOnlyNorm <= toDateNorm &&
        timestamp <= nowLocal
      ) {
        const temp = parseFloat(temps[i]);
        if (!isNaN(temp)) {
          series.push({ timestamp, temperature: temp });
        }
      }
    }
  }

  // Sort by timestamp
  series.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  return series;
}

