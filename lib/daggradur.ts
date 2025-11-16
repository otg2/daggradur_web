/**
 * Core daggráður calculation logic ported from Python
 */

export interface HourlyData {
  timestamp: Date;
  temperature: number;
}

export interface DailyBreakdown {
  [date: string]: number;
}

/**
 * Split date range into chunks of max chunkDays days
 */
export function chunkDates(
  start: Date,
  end: Date,
  chunkDays: number = 31
): Array<[Date, Date]> {
  const chunks: Array<[Date, Date]> = [];
  let current = new Date(start);

  while (current <= end) {
    const chunkEnd = new Date(current);
    chunkEnd.setDate(chunkEnd.getDate() + chunkDays - 1);
    
    const last = chunkEnd > end ? new Date(end) : chunkEnd;
    chunks.push([new Date(current), last]);
    
    current = new Date(last);
    current.setDate(current.getDate() + 1);
  }

  return chunks;
}

/**
 * Compute daggráður from hourly temperature data
 * 
 * For each hour: add (temperature in °C) / 24 to the running total
 * By default, negative temperatures are clamped at 0
 */
export function computeDaggradur(
  hourly: HourlyData[],
  clampAtZero: boolean = true
): { total: number; daily: DailyBreakdown } {
  let total = 0.0;
  const byDay: DailyBreakdown = {};

  for (const { timestamp, temperature } of hourly) {
    // Match Python implementation: uses max(temp, 1.0) when clamping
    const t = clampAtZero ? Math.max(temperature, 1.0) : temperature;
    const increment = t / 24.0;
    total += increment;

    const dateKey = timestamp.toISOString().split('T')[0];
    byDay[dateKey] = (byDay[dateKey] || 0) + increment;
  }

  return { total, daily: byDay };
}

