'use client';

interface DaggradurDisplayProps {
  total: number | null;
  loading: boolean;
  error: string | null;
  startDate: string | null;
  endDate: string | null;
  location: { latitude: number; longitude: number } | null;
  station?: { id: number; name: string; latitude: number; longitude: number } | null;
}

export default function DaggradurDisplay({
  total,
  loading,
  error,
  startDate,
  endDate,
  location,
  station,
}: DaggradurDisplayProps) {
  if (loading) {
    return (
      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-blue-700">Reikna daggráður...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 p-6 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-lg font-semibold text-red-800 mb-2">Villa</h3>
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  if (total === null) {
    return null;
  }

  return (
    <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-2xl font-bold text-green-800 mb-4">Niðurstaða</h3>
      <div className="space-y-2">
        <div>
          <span className="font-semibold text-green-700">Daggráður: </span>
          <span className="text-2xl font-bold text-green-900">{total.toFixed(2)}</span>
        </div>
        {startDate && (
          <div>
            <span className="font-semibold text-green-700">Frá: </span>
            <span className="text-green-900">{startDate}</span>
          </div>
        )}
        {endDate && (
          <div>
            <span className="font-semibold text-green-700">Til: </span>
            <span className="text-green-900">{endDate}</span>
          </div>
        )}
        {location && (
          <div>
            <span className="font-semibold text-green-700">Staðsetning: </span>
            <span className="text-green-900">
              {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
            </span>
          </div>
        )}
        {station && (
          <div>
            <span className="font-semibold text-green-700">Veðurstöð: </span>
            <span className="text-green-900">{station.name} (ID: {station.id})</span>
          </div>
        )}
      </div>
    </div>
  );
}

