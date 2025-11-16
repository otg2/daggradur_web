import { NextRequest, NextResponse } from 'next/server';
import { fetchHourly } from '@/lib/weather-api';
import { computeDaggradur } from '@/lib/daggradur';
import { findNearestStation } from '@/lib/vedur-stations';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { startDate, endDate, latitude, longitude } = body;

    // Validate input
    if (!startDate || typeof latitude !== 'number' || typeof longitude !== 'number') {
      return NextResponse.json(
        { error: 'Missing required fields: startDate, latitude, longitude' },
        { status: 400 }
      );
    }

    const fromDate = new Date(startDate);
    const toDate = endDate ? new Date(endDate) : new Date();

    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      );
    }

    if (toDate < fromDate) {
      return NextResponse.json(
        { error: 'End date must be on or after start date' },
        { status: 400 }
      );
    }

    // Find nearest station
    const station = await findNearestStation(latitude, longitude);
    if (!station) {
      return NextResponse.json(
        { error: 'Could not find a weather station near the specified location' },
        { status: 404 }
      );
    }

    // Fetch hourly temperature data
    const hourly = await fetchHourly(fromDate, toDate, latitude, longitude, station);

    if (hourly.length === 0) {
      return NextResponse.json(
        { error: 'No hourly data returned for the requested period' },
        { status: 404 }
      );
    }

    // Calculate daggráður
    const { total, daily } = computeDaggradur(hourly, true);

    return NextResponse.json({
      total: Math.round(total * 100) / 100, // Round to 2 decimal places
      daily: Object.fromEntries(
        Object.entries(daily).map(([date, value]) => [
          date,
          Math.round(value * 100) / 100,
        ])
      ),
      startDate: startDate,
      endDate: endDate || toDate.toISOString().split('T')[0],
      location: { latitude, longitude },
      station: station
        ? {
            id: station.station,
            name: station.name,
            latitude: station.lat,
            longitude: station.lon,
          }
        : null,
    });
  } catch (error) {
    console.error('Error calculating daggráður:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

