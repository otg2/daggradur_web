'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import DatePicker from '@/components/DatePicker';
import LocationInput from '@/components/LocationInput';
import DaggradurDisplay from '@/components/DaggradurDisplay';
import { getDate, getLocation } from '@/lib/cookies';

const DEFAULT_LAT = 64.1466;
const DEFAULT_LON = -21.9426;

export default function Home() {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [latitude, setLatitude] = useState<number>(DEFAULT_LAT);
  const [longitude, setLongitude] = useState<number>(DEFAULT_LON);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [calculatedStartDate, setCalculatedStartDate] = useState<string | null>(null);
  const [calculatedEndDate, setCalculatedEndDate] = useState<string | null>(null);
  const [calculatedLocation, setCalculatedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [calculatedStation, setCalculatedStation] = useState<{ id: number; name: string; latitude: number; longitude: number } | null>(null);

  // Auto-calculate on mount if cookies exist
  useEffect(() => {
    const savedDate = getDate();
    const savedLocation = getLocation();

    if (savedDate) {
      const date = new Date(savedDate);
      if (!isNaN(date.getTime())) {
        setStartDate(date);
      }
    }

    if (savedLocation) {
      setLatitude(savedLocation.latitude);
      setLongitude(savedLocation.longitude);
    }

    // Auto-calculate if we have both date and location
    if (savedDate && savedLocation) {
      const date = new Date(savedDate);
      if (!isNaN(date.getTime())) {
        calculateDaggradur(date, savedLocation.latitude, savedLocation.longitude);
      }
    }
  }, []);

  const calculateDaggradur = async (
    date: Date,
    lat: number,
    lon: number
  ) => {
    if (!date) {
      setError('Vinsamlegast veldu upphafsdag');
      return;
    }

    setLoading(true);
    setError(null);
    setTotal(null);

    try {
      const startDateStr = format(date, 'yyyy-MM-dd');
      const endDate = new Date();
      const endDateStr = format(endDate, 'yyyy-MM-dd');

      const response = await fetch('/api/daggradur', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startDate: startDateStr,
          endDate: endDateStr,
          latitude: lat,
          longitude: lon,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Villa við að reikna daggráður');
      }

      const data = await response.json();
      setTotal(data.total);
      setCalculatedStartDate(data.startDate);
      setCalculatedEndDate(data.endDate);
      setCalculatedLocation(data.location);
      setCalculatedStation(data.station || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Óvænt villa kom upp');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = () => {
    if (startDate) {
      calculateDaggradur(startDate, latitude, longitude);
    } else {
      setError('Vinsamlegast veldu upphafsdag');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Daggráður Rjúpna
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Daggráður reiknast út frá tímahægri hitastigum. Fyrir hverja klukkustund bætist (hitastig í °C) / 24 við heildina. 0°C og neikvæð hitastig reiknast sjálfkrafa sem 1 hitastig / 24. 
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 space-y-6">
          <DatePicker value={startDate} onChange={setStartDate} />
          
          <LocationInput
            latitude={latitude}
            longitude={longitude}
            onLocationChange={(lat, lon) => {
              setLatitude(lat);
              setLongitude(lon);
            }}
            showMap={true}
          />

          <button
            onClick={handleCalculate}
            disabled={loading || !startDate}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            {loading ? 'Reikna...' : 'Reikna Daggráður'}
          </button>
        </div>

        {/* Results */}
        <DaggradurDisplay
          total={total}
          loading={loading}
          error={error}
          startDate={calculatedStartDate}
          endDate={calculatedEndDate}
          location={calculatedLocation}
          station={calculatedStation}
        />
      </div>
    </div>
  );
}
