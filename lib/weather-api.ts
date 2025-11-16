/**
 * Weather API client for fetching hourly temperature data from vedur.is
 * Falls back to Open-Meteo for forecast data if needed
 */

import { HourlyData } from './daggradur';
import { chunkDates } from './daggradur';
import { Station } from './vedur-stations';

const VEDUR_API_BASE = 'https://api.vedur.is/weather';
const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TZ = 'Atlantic/Reykjavik';

/**
 * Fetch hourly temperature data from vedur.is API for historical data
 */
async function fetchVedurHistorical(
  stationId: number,
  dayFrom: string,
  dayTo: string
): Promise<HourlyData[]> {
  const series: HourlyData[] = [];

  const params = new URLSearchParams({
    station_id: stationId.toString(),
    day_from: dayFrom,
    day_to: dayTo,
    parameters: 'basic',
  });

  const response = await fetch(
    `${VEDUR_API_BASE}/observations/aws/hour?${params.toString()}`,
    {
      headers: {
        'Accept': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch vedur.is historical data: ${response.statusText}`);
  }

  const data = await response.json();

  for (const obs of data) {
    if (obs.time && obs.t !== null && obs.t !== undefined) {
      const timestamp = new Date(obs.time);
      const temp = parseFloat(obs.t);
      if (!isNaN(temp) && !isNaN(timestamp.getTime())) {
        series.push({ timestamp, temperature: temp });
      }
    }
  }

  return series;
}

/**
 * Fetch hourly temperature data for a date range and location
 * @param station - The weather station to use (should be found via findNearestStation)
 */
export async function fetchHourly(
  fromDate: Date,
  toDate: Date,
  latitude: number,
  longitude: number,
  station: Station
): Promise<HourlyData[]> {
  const series: HourlyData[] = [];

  // Get today's date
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
    // Chunk dates into smaller ranges (vedur.is may have limits)
    const chunks = chunkDates(fromDateNorm, histEnd, 31);

    for (const [start, end] of chunks) {
      const dayFrom = start.toISOString().split('T')[0];
      const dayTo = end.toISOString().split('T')[0];

      try {
        const historicalData = await fetchVedurHistorical(
          station.station,
          dayFrom,
          dayTo
        );
        series.push(...historicalData);

        // Be nice to the API
        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Error fetching vedur.is data for ${dayFrom} to ${dayTo}:`, error);
        // Continue with other chunks even if one fails
      }
    }
  }

  // Today part (if needed) - use Open-Meteo forecast for today's data
  if (toDateNorm >= todayLocal) {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      hourly: 'temperature_2m',
      timezone: TZ,
    });

    const response = await fetch(`${OPEN_METEO_FORECAST_URL}?${params.toString()}`);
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
