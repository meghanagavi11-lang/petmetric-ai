import React, { useEffect, useRef } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

import { type Hospital } from '../../context/HospitalContext';

interface HospitalMapProps {
  lat: number;
  lng: number;
  hospitals: Hospital[];
  onHospitalSelect: (hospital: Hospital) => void;
  onFetchDetails: (id: string) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const HospitalMap: React.FC<HospitalMapProps> = ({
  lat,
  lng,
  hospitals,
  onHospitalSelect,
  onFetchDetails,
  loading,
  error,
  onRetry
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMap = useRef<any>(null);
  const markers = useRef<any[]>([]);

  useEffect(() => {
    if (!window.google || !mapRef.current) return;

    const center = { lat, lng };
    
    if (!googleMap.current) {
      googleMap.current = new window.google.maps.Map(mapRef.current, {
        center,
        zoom: 13,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] }
        ],
        disableDefaultUI: true,
        zoomControl: true
      });
    } else {
      googleMap.current.setCenter(center);
    }

    // Clear existing markers
    markers.current.forEach(m => m.setMap(null));
    markers.current = [];

    // User marker
    new window.google.maps.Marker({
      position: center,
      map: googleMap.current,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#8b5cf6',
        fillOpacity: 1,
        strokeWeight: 2,
        strokeColor: '#ffffff',
      }
    });

    // Hospital markers
    hospitals.slice(0, 15).forEach(h => {
      const marker = new window.google.maps.Marker({
        position: h.location,
        map: googleMap.current,
        title: h.name,
        icon: {
          url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
        },
        optimized: true
      });
      markers.current.push(marker);

      const infoWindow = new window.google.maps.InfoWindow({
        content: `<div style="color: black; padding: 10px; font-family: sans-serif; max-width: 200px;">
          <h4 style="margin: 0 0 5px 0; font-size: 14px;">${h.name}</h4>
          <p style="margin: 0; font-size: 12px; color: #666;">${h.address}</p>
          <div style="margin-top: 5px; font-weight: bold; font-size: 12px; color: #8b5cf6;">${h.rating ? '⭐ ' + h.rating : ''}</div>
        </div>`
      });

      marker.addListener('click', () => {
        infoWindow.open(googleMap.current, marker);
        onHospitalSelect(h);
        onFetchDetails(h.id);
      });
    });
  }, [lat, lng, hospitals, onHospitalSelect, onFetchDetails]);

  return (
    <div className="relative w-full h-[300px] md:h-[400px] rounded-3xl overflow-hidden border border-on-surface/10 bg-surfaceElevated mb-6">
      <div ref={mapRef} className="w-full h-full" />
      {loading && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm font-medium">Fetching real veterinary hospitals...</p>
          </div>
        </div>
      )}
      {error && !loading && (
        <div className="absolute inset-0 bg-error/5 flex items-center justify-center z-10 px-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <AlertTriangle className="w-10 h-10 text-error" />
            <p className="text-sm font-medium text-error">{error}</p>
            <button onClick={onRetry} className="px-4 py-2 bg-error text-white rounded-xl text-xs font-bold">Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalMap;
