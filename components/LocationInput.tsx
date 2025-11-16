'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { getLocation, saveLocation } from '@/lib/cookies';

// Dynamically import MapPicker to avoid SSR issues with Leaflet
const MapPicker = dynamic(() => import('./MapPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">Hleður korti...</div>,
});

const DEFAULT_LAT = 64.1466; // Reykjavík
const DEFAULT_LON = -21.9426;

interface LocationInputProps {
  latitude: number;
  longitude: number;
  onLocationChange: (lat: number, lon: number) => void;
  showMap?: boolean;
}

export default function LocationInput({
  latitude,
  longitude,
  onLocationChange,
  showMap = true,
}: LocationInputProps) {
  const [lat, setLat] = useState<number>(latitude);
  const [lon, setLon] = useState<number>(longitude);
  const [showMapPicker, setShowMapPicker] = useState(showMap);

  useEffect(() => {
    // Load from cookie on mount
    const savedLocation = getLocation();
    if (savedLocation) {
      setLat(savedLocation.latitude);
      setLon(savedLocation.longitude);
      onLocationChange(savedLocation.latitude, savedLocation.longitude);
    } else {
      // Use defaults
      setLat(DEFAULT_LAT);
      setLon(DEFAULT_LON);
      onLocationChange(DEFAULT_LAT, DEFAULT_LON);
    }
  }, []);

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setLat(value);
      saveLocation({ latitude: value, longitude: lon });
      onLocationChange(value, lon);
    }
  };

  const handleLonChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setLon(value);
      saveLocation({ latitude: lat, longitude: value });
      onLocationChange(lat, value);
    }
  };

  const handleMapLocationChange = (newLat: number, newLon: number) => {
    setLat(newLat);
    setLon(newLon);
    saveLocation({ latitude: newLat, longitude: newLon });
    onLocationChange(newLat, newLon);
  };

  return (
    <div className="w-full space-y-4">
      <div>
        <label htmlFor="latitude" className="block text-sm font-medium text-gray-700 mb-2">
          Breiddargráða (Latitude)
        </label>
        <input
          id="latitude"
          type="number"
          step="any"
          value={lat}
          onChange={handleLatChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="64.1466"
        />
      </div>
      <div>
        <label htmlFor="longitude" className="block text-sm font-medium text-gray-700 mb-2">
          Lengdargráða (Longitude)
        </label>
        <input
          id="longitude"
          type="number"
          step="any"
          value={lon}
          onChange={handleLonChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="-21.9426"
        />
      </div>
      {showMapPicker && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kort (smelltu til að velja staðsetningu) - Ath staðsetning þarf ekki að vera nákvæm. Þurfum ekki að vita í hvaða húsi þær hanga.
          </label>
          <MapPicker
            latitude={lat}
            longitude={lon}
            onLocationChange={handleMapLocationChange}
          />
        </div>
      )}
    </div>
  );
}

