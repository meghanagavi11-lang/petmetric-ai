import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Play, Pause, RotateCcw, Shield, Sparkles, Navigation, Target } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default marker icon issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface LocationPoint {
  id: string;
  lat: number;
  lng: number;
  timestamp: string;
  activity: string;
  ownerId: string;
}

// Component to handle map centering
const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export const Tracking: React.FC = () => {
  const { recordGPSActivity } = useDashboard();
  const { user } = useAuth();
  const [isTracking, setIsTracking] = useState(false);
  const [locationHistory, setLocationHistory] = useState<LocationPoint[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState(0); // in meters
  const [sessionSummary, setSessionSummary] = useState<{ distance: number; duration: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'searching' | 'locked' | 'error'>('idle');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // Sync GPS Logs from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'gpsLogs'),
      where('ownerId', '==', user.id),
      orderBy('timestamp', 'desc'),
      limit(100)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as LocationPoint));
      setLocationHistory(logs);
      if (logs.length > 0 && !currentLocation) {
        setCurrentLocation({ lat: logs[0].lat, lng: logs[0].lng });
      }
    });
    return () => unsubscribe();
  }, [user]);

  // Fetch initial position on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported');
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        setIsLoading(false);
        setGpsStatus('idle');
      },
      (err) => {
        console.error('Initial position fetch failed', err);
        setIsLoading(false);
      },
      { timeout: 5000 }
    );
  }, []);

  // Haversine formula for distance between two points in meters
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  // Tracking logic
  useEffect(() => {
    let interval: number;
    let watchId: number;

    if (isTracking && user) {
      setGpsStatus('searching');
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser.');
        setGpsStatus('error');
        setIsTracking(false);
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          
          setCurrentLocation(prevLoc => {
            if (prevLoc && isTracking) {
              const d = calculateDistance(prevLoc.lat, prevLoc.lng, latitude, longitude);
              if (d > 3) { // 3 meter threshold to reduce noise
                setDistance(prev => prev + d);
                // Background log
                if (user) {
                  addDoc(collection(db, 'gpsLogs'), {
                    lat: latitude,
                    lng: longitude,
                    timestamp: new Date().toISOString(),
                    activity: 'Active Movement',
                    ownerId: user.id
                  }).catch(e => console.warn('GPS log failed:', e));
                }
              }
            }
            // SYNC TO SESSION STORAGE FOR NEARBY CLINICS
            sessionStorage.setItem('petmetric_live_gps', JSON.stringify({ lat: latitude, lng: longitude, timestamp: Date.now() }));
            return { lat: latitude, lng: longitude };
          });
          
          setGpsStatus('locked');
          recordGPSActivity(1);
          setError(null);
        },
        (err) => {
          let msg = 'Location access denied.';
          if (err.code === 3) msg = 'GPS signal timeout.';
          if (err.code === 2) msg = 'Location unavailable.';
          setError(msg);
          setGpsStatus('error');
          setIsTracking(false);
          console.error(err);
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );

      interval = window.setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      setGpsStatus('idle');
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      if (interval) clearInterval(interval);
    };
  }, [isTracking, user, calculateDistance, recordGPSActivity]);

  const stopTracking = () => {
    setSessionSummary({ distance, duration: elapsed });
    setIsTracking(false);
  };

  const startTracking = () => {
    setDistance(0);
    setElapsed(0);
    setSessionSummary(null);
    setIsTracking(true);
    setError(null);
  };

  const clearHistory = () => {
    if (window.confirm('Clear all location history?')) {
      setLocationHistory([]);
      setCurrentLocation(null);
      localStorage.removeItem('petmetric_location_history');
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // Convert history for Polyline
  const pathCoordinates: [number, number][] = [...locationHistory]
    .reverse()
    .map(p => [p.lat, p.lng]);

  const mapCenter: [number, number] = currentLocation 
    ? [currentLocation.lat, currentLocation.lng] 
    : [37.7749, -122.4194]; // Default to SF if no location

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold text-on-surface mb-2 flex items-center gap-3">
              <Navigation className="w-8 h-8 text-primary" />
              GPS Tracking
            </h1>
            <p className="text-lg text-on-surface-variant">Real-time device geolocation monitoring</p>
          </div>
          
          <div className={`px-4 py-2 rounded-xl flex items-center gap-3 border transition-all ${
            gpsStatus === 'locked' ? 'bg-success/10 border-success/20 text-success' :
            gpsStatus === 'searching' ? 'bg-warning/10 border-warning/20 text-warning' :
            gpsStatus === 'error' ? 'bg-error/10 border-error/20 text-error' :
            'bg-on-surface/5 border-on-surface/10 text-on-surface-variant'
          }`}>
            <Target className={`w-5 h-5 ${gpsStatus === 'searching' ? 'animate-spin' : ''}`} />
            <span className="text-sm font-bold uppercase tracking-wider">
              GPS Status: {gpsStatus.toUpperCase()}
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map View */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-3xl overflow-hidden h-[500px] border border-on-surface/10 relative shadow-2xl bg-surface-variant">
              {isLoading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-surface-variant/50">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-on-surface-variant font-medium">Initializing GPS Satellite...</p>
                </div>
              ) : (
                <MapContainer 
                  center={mapCenter}
                  zoom={15}
                  style={{ height: '100%', width: '100%', background: '#1a1a1a' }}
                  zoomControl={false}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                  />
                  {currentLocation && (
                    <>
                      <Marker position={[currentLocation.lat, currentLocation.lng]} />
                      <MapUpdater center={[currentLocation.lat, currentLocation.lng]} />
                    </>
                  )}
                  {pathCoordinates.length > 1 && (
                    <Polyline positions={pathCoordinates} pathOptions={{ color: "#00f2ff", weight: 4, opacity: 0.6 }} />
                  )}
                </MapContainer>
              )}

              {/* Map Overlay Controls */}
              <div className="absolute bottom-6 left-6 z-[1000] flex flex-col gap-2">
                <div className="glass-card p-4 rounded-2xl flex flex-col gap-2 border border-white/5 backdrop-blur-xl">
                  <div className="flex items-center gap-6 text-xs font-mono">
                    <div className="flex flex-col">
                      <span className="text-on-surface-variant/60 uppercase text-[10px]">Distance</span>
                      <span className="text-primary font-bold">{(distance / 1000).toFixed(2)} km</span>
                    </div>
                    <div className="flex flex-col border-l border-white/10 pl-6">
                      <span className="text-on-surface-variant/60 uppercase text-[10px]">Nodes</span>
                      <span className="text-primary font-bold">{locationHistory.length} pts</span>
                    </div>
                    <div className="flex flex-col border-l border-white/10 pl-6">
                      <span className="text-on-surface-variant/60 uppercase text-[10px]">Time</span>
                      <span className="text-primary font-bold">{formatTime(elapsed)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Tracking Pulse */}
              {isTracking && (
                <div className="absolute top-6 left-6 z-[1000]">
                  <div className="flex items-center gap-3 bg-error/20 backdrop-blur-xl px-4 py-2 rounded-full border border-error/30">
                    <div className="w-2 h-2 bg-error rounded-full animate-ping" />
                    <span className="text-[10px] font-bold text-error uppercase tracking-widest">Live Recording</span>
                  </div>
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-6 relative z-[50]">
              <div className="flex items-center gap-6">
                {!isTracking ? (
                  <button onClick={startTracking}
                    className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-white font-bold text-base hover:shadow-glow transition-all bg-gradient-to-r from-primary to-primary-fixed group min-w-[200px]">
                    <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Start Live Tracking
                  </button>
                ) : (
                  <button onClick={stopTracking}
                    className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-white font-bold text-base transition-all bg-gradient-to-r from-error to-error/80 shadow-lg shadow-error/20 min-w-[200px]">
                    <Pause className="w-5 h-5" />
                    Stop Tracking
                  </button>
                )}

                {isTracking && (
                  <div className="flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">
                    <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-primary uppercase font-black tracking-widest leading-none">Tracking Active</span>
                      <span className="text-sm font-mono font-bold text-on-surface leading-none mt-1">{formatTime(elapsed)}</span>
                    </div>
                  </div>
                )}
              </div>

              {locationHistory.length > 0 && (
                <button onClick={clearHistory}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl text-on-surface-variant border border-on-surface/10 hover:text-on-surface hover:border-error/30 hover:bg-error/5 transition-all text-sm glass-card">
                  <RotateCcw className="w-4 h-4" />
                  Reset Session
                </button>
              )}

              {error && (
                <div className="w-full mt-2 flex items-center gap-3 text-sm text-error bg-error/10 border border-error/20 rounded-xl px-4 py-3">
                  <Shield className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Sidebar: History */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
            {sessionSummary && !isTracking && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-3xl p-8 border-primary/30 shadow-glow text-center bg-primary/5">
                <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-on-surface mb-2">Tracking Summary</h3>
                <p className="text-on-surface-variant text-sm mb-6">Great session! Here's how far you went.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Distance</p>
                    <p className="text-xl font-bold text-primary">{(sessionSummary.distance / 1000).toFixed(2)} km</p>
                    <p className="text-[10px] text-on-surface-variant/60">{sessionSummary.distance.toFixed(0)} meters</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Duration</p>
                    <p className="text-xl font-bold text-primary">{formatTime(sessionSummary.duration)}</p>
                    <p className="text-[10px] text-on-surface-variant/60">Active Tracking</p>
                  </div>
                </div>
                <button onClick={() => setSessionSummary(null)} className="w-full mt-6 py-4 rounded-2xl bg-on-surface text-surface font-bold text-sm hover:opacity-90 transition-all">
                  Dismiss Summary
                </button>
              </motion.div>
            )}

            <div className="glass-card rounded-3xl p-6 h-full flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Activity Log
                </h2>
                <span className="text-[10px] font-mono text-on-surface-variant/40 uppercase tracking-widest bg-on-surface/5 px-2 py-1 rounded-lg">
                  {locationHistory.length} Nodes
                </span>
              </div>

              {locationHistory.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
                  <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-primary/40" />
                  </div>
                  <div>
                    <p className="text-on-surface font-medium">Waiting for Signal</p>
                    <p className="text-on-surface-variant/60 text-xs max-w-[200px] mx-auto mt-1">
                      Enable GPS and press start to begin real-time movement analysis.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto pr-2 max-h-[600px] custom-scrollbar">
                  {locationHistory.map((point, index) => (
                    <motion.div key={point.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-4 p-4 rounded-2xl glass-card hover:bg-on-surface/5 transition-all group border border-white/0 hover:border-white/5">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                        index === 0 ? 'bg-primary/20 text-primary' : 'bg-on-surface/5 text-on-surface-variant'
                      }`}>
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-mono text-on-surface font-bold truncate">
                          {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-on-surface-variant/60 font-mono">
                            {new Date(point.timestamp).toLocaleTimeString([], { hour12: false })}
                          </span>
                          <span className="w-1 h-1 bg-on-surface/10 rounded-full" />
                          <span className="text-[10px] text-primary/80 font-bold uppercase tracking-tighter">
                            {point.activity}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
