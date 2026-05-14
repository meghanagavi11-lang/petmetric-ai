import React, { createContext, useContext, useState, useCallback, useRef, useMemo } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  rating: number;
  distance: string;
  status: 'Open' | 'Closed' | 'Emergency Only';
  phone: string;
  location: { lat: number; lng: number };
  website?: string;
  placeId: string;
  category: 'hospital' | 'store' | 'pharmacy';
}

interface HospitalContextType {
  hospitals: Hospital[];
  currentCoords: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
  prefetchData: () => void;
  fetchDetails: (id: string) => Promise<void>;
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

const CACHE_KEY = 'petmetric_hospitals_cache_v2';
const LOCATION_CACHE_KEY = 'petmetric_location_cache_v2';
const CACHE_DURATION = 10 * 60 * 1000;
const GOOGLE_API_KEY = 'AIzaSyDbzbOWisZVCtG6omn-BxqC3VB5Mi20-LI';

let scriptLoadingPromise: Promise<void> | null = null;

function loadGoogleMapsScript(): Promise<void> {
  if (window.google) return Promise.resolve();
  if (scriptLoadingPromise) return scriptLoadingPromise;
  scriptLoadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoadingPromise = null;
      reject(new Error('Failed to load Google Maps script'));
    };
    document.head.appendChild(script);
  });
  return scriptLoadingPromise;
}

export const HospitalProvider = ({ children }: { children: React.ReactNode }) => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hospitalsRef = useRef<Hospital[]>([]);

  hospitalsRef.current = hospitals;

  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return `${(R * c).toFixed(1)}km`;
  }, []);


  const fetchDetailsByData = useCallback(async (hospital: Hospital): Promise<Hospital> => {
    if (hospital.phone) return hospital;
    await loadGoogleMapsScript();
    const mapContainer = document.createElement('div');
    const service = new window.google.maps.places.PlacesService(mapContainer);
    return new Promise((resolve) => {
      service.getDetails({
        placeId: hospital.placeId,
        fields: ['formatted_phone_number', 'website']
      }, (details: any, status: any) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && details) {
          resolve({
            ...hospital,
            phone: details.formatted_phone_number || 'No phone',
            website: details.website || ''
          });
        } else {
          resolve(hospital);
        }
      });
    });
  }, []);

  const prefetchData = useCallback(async () => {
    // 1. Check Session Cache First
    const cachedData = sessionStorage.getItem(CACHE_KEY);
    const cachedLocation = sessionStorage.getItem(LOCATION_CACHE_KEY);
    let hasValidCache = false;

    if (cachedData && cachedLocation) {
      try {
        const { hospitals: h, timestamp } = JSON.parse(cachedData);
        const { lat, lng, timestamp: t } = JSON.parse(cachedLocation);
        if (Date.now() - timestamp < CACHE_DURATION && Date.now() - t < CACHE_DURATION) {
          setHospitals(h);
          hospitalsRef.current = h;
          setCurrentCoords({ lat, lng });
          hasValidCache = true;
        }
      } catch { }
    }

    if (hasValidCache) return;

    setLoading(true);
    setError(null);

    const startGPSFetch = (coords: { latitude: number, longitude: number }) => {
      const { latitude, longitude } = coords;
      setCurrentCoords({ lat: latitude, lng: longitude });
      sessionStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify({ lat: latitude, lng: longitude, timestamp: Date.now() }));

      import('../lib/api').then(async ({ fetchWithRetry }) => {
        try {
          const response = await fetchWithRetry(`/nearby-clinics?lat=${latitude}&lng=${longitude}`);
          const results = await response.json();

          if (results.error) {
             throw new Error(results.error);
          }

          const allResults = results.map((r: any) => ({
            ...r,
            placeId: r.id,
            location: { lat: r.lat, lng: r.lng }, 
            distance: calculateDistance(latitude, longitude, r.lat, r.lng),
            category: r.category || 'hospital'
          })).sort((a: Hospital, b: Hospital) => parseFloat(a.distance) - parseFloat(b.distance));

          if (allResults.length > 0) {
            setHospitals(allResults);
            hospitalsRef.current = allResults;
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ hospitals: allResults, timestamp: Date.now() }));
          } else {
            setError('No nearby veterinary hospitals found in this area.');
          }
        } catch (err: any) {
          console.error('Backend Fetch error:', err);
          setError(err.message || 'Backend offline or search failed. Please try again.');
        } finally {
          setLoading(false);
        }
      });
    };

    // 2. CHECK GPS TRACKER LOCATION FIRST
    const trackerLoc = sessionStorage.getItem('petmetric_live_gps');
    if (trackerLoc) {
      try {
        const { lat, lng } = JSON.parse(trackerLoc);
        startGPSFetch({ latitude: lat, longitude: lng });
        return;
      } catch (e) {
        console.warn('Failed to parse tracker location', e);
      }
    }

    // 3. GET REAL DEVICE LOCATION
    navigator.geolocation.getCurrentPosition(
      (pos) => startGPSFetch(pos.coords),
      (err) => {
        console.error('GPS Error:', err.message);
        setError('Please allow location access to find nearby veterinary clinics.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  }, [calculateDistance]);

  const fetchDetails = useCallback(async (id: string) => {
    const hospital = hospitalsRef.current.find((h: Hospital) => h.id === id);
    if (!hospital || hospital.phone) return;

    const updated = await fetchDetailsByData(hospital);
    setHospitals((prev: Hospital[]) => {
      const next = prev.map((item: Hospital) => item.id === id ? updated : item);
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ hospitals: next, timestamp: Date.now() }));
      return next;
    });
  }, [fetchDetailsByData]);

  const value = useMemo(() => ({
    hospitals, 
    currentCoords, 
    loading, 
    error, 
    prefetchData, 
    fetchDetails 
  }), [hospitals, currentCoords, loading, error, prefetchData, fetchDetails]);

  return (
    <HospitalContext.Provider value={value}>
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospitals = () => {
  const context = useContext(HospitalContext);
  if (!context) throw new Error('useHospitals must be used within HospitalProvider');
  return context;
};
