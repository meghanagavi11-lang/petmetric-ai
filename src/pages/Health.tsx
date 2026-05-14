import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, MapPin, Clock, PhoneCall, Calendar, Plus, ShieldAlert,
  ChevronRight, Star, CheckCircle2, Syringe, Droplets, Utensils, Search, X,
  AlertTriangle, Ambulance as AmbulanceIcon, FileText,
  Navigation, ExternalLink, Sparkles, Activity, Target
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { useHospitals, type Hospital } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  updateDoc, 
  doc, 
  deleteDoc,
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const HospitalMap = React.lazy(() => import('../components/Health/HospitalMap'));

const EMERGENCY_CONTACTS = [
  { name: 'Poison Control', phone: '(888) 426-4435', description: 'ASPCA Animal Poison Control - Available 24/7', type: 'poison' as const },
  { name: 'Local ER Vet', phone: 'Emergency', description: 'Find nearest emergency hospital below', type: 'er' as const },
  { name: 'Pet Helpline', phone: '(855) 4-PET-MD', description: '24/7 pet health advice hotline', type: 'helpline' as const },
];

interface VaccinationRecord {
  id: string;
  name: string;
  petName: string;
  date: string;
  dueDate: string;
  vetName: string;
  status: 'Completed' | 'Upcoming' | 'Overdue' | 'Pending';
  notes?: string;
  certificate?: string;
}

const DEFAULT_VACCINATIONS: VaccinationRecord[] = [
  { id: '1', name: 'Rabies Booster', petName: 'Luna', date: '2024-01-15', dueDate: '2025-01-15', vetName: 'Dr. Smith', status: 'Completed' },
  { id: '2', name: 'DHPP Core', petName: 'Luna', date: '2023-10-22', dueDate: '2024-10-22', vetName: 'Dr. Smith', status: 'Completed' },
  { id: '3', name: 'Leptospirosis', petName: 'Luna', date: '2024-06-10', dueDate: '2025-06-10', vetName: 'Dr. Wilson', status: 'Upcoming' },
  { id: '4', name: 'Bordetella', petName: 'Luna', date: '2024-03-05', dueDate: '2025-03-05', vetName: 'Dr. Wilson', status: 'Pending' },
];

const WELLNESS_SUGGESTIONS = {
  Dog: [
    { title: 'Morning Walk', icon: Navigation, desc: 'Don\'t forget a 15-minute brisk walk to stimulate energy.', category: 'activity' },
    { title: 'Training Session', icon: Sparkles, desc: 'Spend 5 minutes on basic commands for mental stimulation.', category: 'activity' },
    { title: 'Fresh Water', icon: Droplets, desc: 'Rinse and refill water bowl to ensure maximum hydration.', category: 'hydration' },
    { title: 'Chew Toy', icon: Activity, desc: 'Provide a dental chew to maintain oral health today.', category: 'nutrition' },
  ],
  Cat: [
    { title: 'Feather Play', icon: Sparkles, desc: 'Engage in 10 minutes of active play to mimic hunting.', category: 'activity' },
    { title: 'High Surface Access', icon: Target, desc: 'Ensure your cat can reach their favorite high perches.', category: 'activity' },
    { title: 'Wet Food Mix', icon: Utensils, desc: 'Add some wet food to increase overall moisture intake.', category: 'hydration' },
    { title: 'Scratch Time', icon: Activity, desc: 'Verify scratch posts are accessible and in good condition.', category: 'activity' },
  ]
};

const HospitalSkeleton: React.FC = () => (
  <div className="bg-surfaceElevated/40 backdrop-blur-md border border-on-surface/5 rounded-3xl overflow-hidden flex flex-col sm:flex-row animate-pulse">
    <div className="p-5 md:p-6 flex-1 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-2">
          <div className="space-y-2 flex-1">
            <div className="h-6 bg-on-surface/10 rounded-lg w-3/4" />
            <div className="h-4 bg-on-surface/5 rounded-lg w-1/2" />
          </div>
          <div className="w-12 h-6 bg-on-surface/5 rounded-lg ml-4" />
        </div>
        <div className="flex gap-4 mt-3">
          <div className="h-4 bg-on-surface/5 rounded-lg w-20" />
          <div className="h-4 bg-on-surface/5 rounded-lg w-20" />
        </div>
      </div>
      <div className="mt-4 md:mt-6 flex gap-3">
        <div className="h-12 bg-on-surface/10 rounded-xl flex-1" />
        <div className="h-12 bg-on-surface/10 rounded-xl w-24" />
        <div className="h-12 bg-on-surface/10 rounded-xl w-12" />
      </div>
    </div>
  </div>
);

const HospitalCard = React.memo(({ hospital, index, openBooking, fetchDetails, openInGoogleMaps }: { 
  hospital: Hospital, 
  index: number, 
  openBooking: (h: Hospital) => void,
  fetchDetails: (id: string) => void,
  openInGoogleMaps: (h: Hospital) => void
}) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: Math.min(index * 0.05, 0.3) }}
    className="bg-surfaceElevated/40 backdrop-blur-xl border border-on-surface/10 rounded-3xl overflow-hidden group hover:bg-on-surface/[0.08] transition-all flex flex-col sm:flex-row shadow-sm hover:shadow-xl hover:shadow-primary/5"
  >
    <div className="p-5 md:p-6 flex-1 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-2">
          <div className="max-w-[70%]">
            <h3 className="text-lg md:text-xl font-bold group-hover:text-primary transition-colors text-on-surface truncate">{hospital.name}</h3>
            <p className="text-xs md:text-sm text-on-surface-variant mt-1 line-clamp-1">{hospital.address}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1 bg-on-surface/5 px-2 py-1 rounded-lg flex-shrink-0">
              <Star className="w-3 h-3 text-warning fill-warning" />
              <span className="text-xs font-bold text-on-surface">{hospital.rating || 'N/A'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs md:text-sm text-on-surface-variant">
          <span className="flex items-center gap-1 font-medium"><Navigation className="w-4 h-4 text-primary" />{hospital.distance} away</span>
          <span className={`flex items-center gap-1 font-semibold ${hospital.status === 'Open' ? 'text-success' : 'text-error'}`}><CheckCircle2 className="w-4 h-4" />{hospital.status}</span>
        </div>
      </div>
      <div className="mt-4 md:mt-6 flex flex-wrap items-center gap-3">
        <button onClick={() => {
          fetchDetails(hospital.id);
          openBooking(hospital);
        }} className="flex-1 min-w-[120px] bg-primary hover:bg-primary-fixed py-3.5 rounded-2xl font-bold transition-all text-sm text-white shadow-lg shadow-primary/20">Book Visit</button>
        <button onClick={() => openInGoogleMaps(hospital)} className="flex items-center gap-2 px-5 py-3.5 bg-on-surface/5 rounded-2xl border border-on-surface/10 hover:bg-on-surface/10 transition-all text-sm font-semibold">
          <ExternalLink className="w-4 h-4" /> Maps
        </button>
        {hospital.phone ? (
          <a href={`tel:${hospital.phone.replace(/[^0-9+]/g, '')}`} className="w-12 h-12 bg-success/10 rounded-2xl flex items-center justify-center border border-success/20 hover:bg-success/20 transition-all">
            <PhoneCall className="w-5 h-5 text-success" />
          </a>
        ) : (
          <button 
            onClick={() => fetchDetails(hospital.id)}
            className="w-12 h-12 bg-on-surface/5 rounded-2xl flex items-center justify-center border border-on-surface/10 hover:bg-on-surface/10 transition-all"
          >
            <PhoneCall className="w-5 h-5 text-on-surface-variant/40" />
          </button>
        )}
      </div>
    </div>
  </motion.div>
));


export const Health: React.FC = () => {
  const { vitals, petType, updateVitals, addActivity } = useDashboard();
  const { hospitals, currentCoords, loading: loadingHospitals, error: locationError, prefetchData, fetchDetails } = useHospitals();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'wellness' | 'clinics' | 'appointments' | 'emergency'>('wellness');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingType, setBookingType] = useState('Checkup');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  // Wellness Modal State
  const [showWellnessModal, setShowWellnessModal] = useState(false);
  const [selectedVital, setSelectedVital] = useState<'hydration' | 'nutrition' | 'activity' | null>(null);
  const [wellnessValue, setWellnessValue] = useState('');
  const [wellnessError, setWellnessError] = useState('');
  
  // Vaccination State
  const [vaccinations, setVaccinations] = useState<VaccinationRecord[]>([]);
  const [showVaccinationModal, setShowVaccinationModal] = useState(false);
  const [editingVaccination, setEditingVaccination] = useState<VaccinationRecord | null>(null);
  const [vaccinationForm, setVaccinationForm] = useState<Omit<VaccinationRecord, 'id'>>({
    name: '',
    petName: '',
    date: '',
    dueDate: '',
    vetName: '',
    notes: '',
    status: 'Pending',
  });

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'vaccinations'),
      where('ownerId', '==', user.id),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as VaccinationRecord));
      setVaccinations(records.length > 0 ? records : DEFAULT_VACCINATIONS);
    });
    return () => unsubscribe();
  }, [user]);

  // Trigger data fetch when clinics tab is selected
  useEffect(() => {
    if (activeTab === 'clinics' && hospitals.length === 0) {
      prefetchData();
    }
  }, [activeTab, hospitals.length, prefetchData]);

  // Card-first rendering: Load map after a short delay
  useEffect(() => {
    if (activeTab === 'clinics' && currentCoords) {
      const timer = setTimeout(() => setMapLoaded(true), 800);
      return () => clearTimeout(timer);
    }
  }, [activeTab, currentCoords]);

  // Hide navbar when vaccination modal is open
  useEffect(() => {
    const navbar = document.querySelector('nav.fixed');
    if (navbar) {
      if (showVaccinationModal) {
        (navbar as HTMLElement).style.display = 'none';
      } else {
        (navbar as HTMLElement).style.display = 'block';
      }
    }
    return () => {
      if (navbar) (navbar as HTMLElement).style.display = 'block';
    };
  }, [showVaccinationModal]);
  const openInGoogleMaps = useCallback((h: Hospital) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.name)}&destination_place_id=${h.placeId}`;
    window.open(url, '_blank');
  }, []);

  const openBooking = useCallback((hospital: Hospital) => {
    setSelectedHospital(hospital);
    setBookingConfirmed(false);
    setShowBookingModal(true);
  }, []);

  const dynamicVitals = useMemo(() => [
    { id: 'hydration', label: 'Hydration', value: `${(vitals.hydration * 1.2).toFixed(0)}ml`, target: '1.2L', icon: Droplets, color: 'text-primary', bg: 'bg-primary/10', progress: vitals.hydration },
    { id: 'nutrition', label: 'Nutrition', value: `${(vitals.nutrition * 6.5).toFixed(0)}kcal`, target: '650kcal', icon: Utensils, color: 'text-accent', bg: 'bg-accent/10', progress: vitals.nutrition },
    { id: 'activity', label: 'Activity', value: `${(vitals.activity * 0.6).toFixed(0)}min`, target: '60min', icon: Clock, color: 'text-secondary', bg: 'bg-secondary/10', progress: vitals.activity },
  ], [vitals]);

  const handleVitalUpdate = (id: string) => {
    setSelectedVital(id as any);
    setWellnessValue('');
    setWellnessError('');
    setShowWellnessModal(true);
  };

  const saveWellnessValue = async () => {
    if (!selectedVital) return;
    const val = parseFloat(wellnessValue);
    
    if (isNaN(val) || val < 0) {
      setWellnessError('Please enter a valid positive number');
      return;
    }

    let percentage = 0;
    let activityMsg = '';

    if (selectedVital === 'hydration') {
      percentage = Math.min(100, (val / 1.2) * 100);
      activityMsg = `Updated hydration to ${val}L`;
    } else if (selectedVital === 'nutrition') {
      percentage = Math.min(100, (val / 650) * 100);
      activityMsg = `Updated nutrition to ${val}kcal`;
    } else if (selectedVital === 'activity') {
      percentage = Math.min(100, (val / 60) * 100);
      activityMsg = `Updated activity to ${val}min`;
    }

    await updateVitals({ [selectedVital]: percentage });
    await addActivity(activityMsg, 'success');
    setShowWellnessModal(false);
    setSelectedVital(null);
  };

  const [selectedCategory, setSelectedCategory] = useState<Hospital['category'] | 'all' | 'emergency'>('all');

  const filteredHospitals = useMemo(() => {
    return hospitals.filter(h => {
      const matchesSearch = h.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                           h.address.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      if (selectedCategory === 'all') return matchesSearch;
      if (selectedCategory === 'emergency') return matchesSearch && h.status === 'Emergency Only';
      return matchesSearch && h.category === selectedCategory;
    });
  }, [hospitals, debouncedSearch, selectedCategory]);

  /* openBooking moved up with useCallback */

  const confirmBooking = () => {
    setBookingConfirmed(true);
    setTimeout(() => {
      setShowBookingModal(false);
      setSelectedHospital(null);
      setBookingDate('');
      setBookingTime('');
      setBookingConfirmed(false);
    }, 2000);
  };

  const handleAddVaccination = () => {
    setEditingVaccination(null);
    setVaccinationForm({
      name: '',
      petName: '',
      date: '',
      dueDate: '',
      vetName: '',
      notes: '',
      status: 'Pending',
    });
    setShowVaccinationModal(true);
  };

  const handleMarkAsCompleted = async (v: VaccinationRecord) => {
    if (!user) return;
    if (window.confirm(`Are you sure this vaccination (${v.name}) has been completed?`)) {
      await updateDoc(doc(db, 'vaccinations', v.id), { status: 'Completed' });
      await addActivity(`Marked ${v.name} as completed`, 'success');
    }
  };

  const handleEditVaccination = (v: VaccinationRecord) => {
    setEditingVaccination(v);
    setVaccinationForm({
      name: v.name,
      petName: v.petName,
      date: v.date,
      dueDate: v.dueDate,
      vetName: v.vetName,
      notes: v.notes || '',
      status: v.status,
    });
    setShowVaccinationModal(true);
  };

  const handleDeleteVaccination = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this vaccination record?')) {
      await deleteDoc(doc(db, 'vaccinations', id));
      await addActivity('Deleted vaccination record', 'info');
    }
  };

  const saveVaccination = async () => {
    if (!user || !vaccinationForm.name || !vaccinationForm.date || !vaccinationForm.petName) return;

    if (editingVaccination) {
      await updateDoc(doc(db, 'vaccinations', editingVaccination.id), { ...vaccinationForm });
      await addActivity(`Updated ${vaccinationForm.name}`, 'success');
    } else {
      await addDoc(collection(db, 'vaccinations'), {
        ...vaccinationForm,
        ownerId: user.id,
        createdAt: Date.now()
      });
      await addActivity(`Added ${vaccinationForm.name}`, 'success');
    }
    setShowVaccinationModal(false);
  };

  const tabs = [
    { id: 'wellness', label: 'Wellness', icon: Heart },
    { id: 'clinics', label: 'Nearby Clinics', icon: MapPin },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
  ] as const;

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-on-surface to-on-surface-variant mb-2">Health Dashboard</h1>
              <p className="text-on-surface-variant text-base md:text-lg">Comprehensive care and medical monitoring</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <button onClick={() => setActiveTab('emergency')}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-error/10 border border-error/20 text-error hover:bg-error/20 transition-all text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span className="font-semibold">Emergency Support</span>
              </button>
            </motion.div>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-1.5 p-1.5 bg-on-surface/5 rounded-2xl w-fit mb-8 border border-on-surface/10 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl transition-all whitespace-nowrap text-sm ${activeTab === tab.id
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-on-surface/5'
                }`}>
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <AnimatePresence mode="wait">
              {/* Wellness */}
              {activeTab === 'wellness' && (
                <motion.div key="wellness" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {dynamicVitals.map((stat, i) => (
                      <div key={i} className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-5 md:p-6 hover:bg-on-surface/[0.07] transition-all group relative">
                        <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center mb-4`}><stat.icon className={`w-6 h-6 ${stat.color}`} /></div>
                        <p className="text-on-surface-variant text-sm mb-1">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold">{stat.value}</span>
                          <span className="text-on-surface-variant/40 text-xs">/ {stat.target}</span>
                        </div>
                        <div className="w-full bg-on-surface/5 h-1.5 rounded-full mt-4 overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${stat.progress}%` }} className={`h-full rounded-full ${stat.color.replace('text', 'bg')}`} />
                        </div>
                        <button
                          onClick={() => handleVitalUpdate(stat.id)}
                          className="absolute top-4 right-4 p-2 rounded-xl bg-on-surface/5 opacity-0 group-hover:opacity-100 transition-all hover:bg-primary/10 hover:text-primary"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                      <div className="flex items-center gap-3">
                        <Syringe className="w-6 h-6 text-primary" />
                        <h3 className="text-xl font-bold">Vaccination Records</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <motion.button 
                          whileHover={{ scale: 1.05 }} 
                          whileTap={{ scale: 0.95 }}
                          onClick={handleAddVaccination}
                          className="px-4 py-2 bg-gradient-to-r from-primary to-primary-fixed text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
                        >
                          <Plus className="w-4 h-4" /> Add Vaccination
                        </motion.button>
                        <button className="text-on-surface-variant text-sm font-medium hover:text-primary flex items-center gap-1 transition-colors">
                          View All <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {vaccinations.length === 0 ? (
                        <div className="text-center py-8 opacity-40">
                          <Syringe className="w-10 h-10 mx-auto mb-2" />
                          <p className="text-sm">No records found. Click "Add Vaccination" to begin.</p>
                        </div>
                      ) : (
                        vaccinations.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/5 group hover:bg-on-surface/[0.08] transition-all">
                            <div className="flex items-center gap-4">
                              <div className={`w-2.5 h-2.5 rounded-full ${
                                item.status === 'Completed' ? 'bg-success' : 
                                item.status === 'Overdue' ? 'bg-error' : 'bg-warning animate-pulse'
                              }`} />
                              <div>
                                <p className="font-bold text-sm text-on-surface">{item.name}</p>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                                  <p className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider">Pet: {item.petName}</p>
                                  <p className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider">Due: {item.dueDate}</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className={`hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                                item.status === 'Completed' ? 'bg-success/10 text-success border border-success/20' : 
                                item.status === 'Overdue' ? 'bg-error/10 text-error border border-error/20' : 
                                item.status === 'Pending' ? 'bg-warning/10 text-warning border border-warning/20' :
                                'bg-primary/10 text-primary border border-primary/20'
                              }`}>
                                {item.status}
                              </span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                {item.status !== 'Completed' && (
                                  <button onClick={() => handleMarkAsCompleted(item)} title="Mark as Completed" className="p-2 hover:bg-success/10 text-on-surface-variant hover:text-success rounded-lg transition-all">
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                )}
                                <button onClick={() => handleEditVaccination(item)} className="p-2 hover:bg-primary/10 text-on-surface-variant hover:text-primary rounded-lg transition-all">
                                  <FileText className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteVaccination(item.id)} className="p-2 hover:bg-error/10 text-on-surface-variant hover:text-error rounded-lg transition-all">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Smart Suggestions (PRD 4.5) */}
                  <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <Sparkles className="w-6 h-6 text-primary" />
                      <h3 className="text-xl font-bold">Smart Wellness Tips</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {WELLNESS_SUGGESTIONS[petType === 'Cat' ? 'Cat' : 'Dog'].map((tip, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-on-surface/5 border border-on-surface/5 flex gap-4 hover:bg-on-surface/[0.08] transition-all">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <tip.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-on-surface">{tip.title}</p>
                            <p className="text-xs text-on-surface-variant/60 mt-1">{tip.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Clinics */}
              {activeTab === 'clinics' && (
                <motion.div key="clinics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                  <div className="space-y-4 mb-6">
                    <div className="relative">
                      <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40" />
                      <input 
                        type="text" 
                        placeholder="Search hospitals, stores, or pharmacies..." 
                        value={searchQuery} 
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full bg-surfaceElevated/40 backdrop-blur-xl border border-on-surface/10 rounded-2xl py-4.5 pl-13 pr-4 outline-none focus:border-primary/50 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/40" 
                      />
                    </div>
                    
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      {[
                        { id: 'all', label: 'All Results', icon: MapPin },
                        { id: 'hospital', label: 'Hospitals', icon: Syringe },
                        { id: 'pharmacy', label: 'Pharmacies', icon: Droplets },
                        { id: 'store', label: 'Pet Stores', icon: Utensils },
                        { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id as any)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all whitespace-nowrap text-xs font-semibold ${
                            selectedCategory === cat.id
                              ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20'
                              : 'bg-on-surface/5 border-on-surface/10 text-on-surface-variant hover:bg-on-surface/10'
                          }`}
                        >
                          <cat.icon className="w-3.5 h-3.5" />
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {loadingHospitals && hospitals.length === 0 && Array.from({ length: 3 }).map((_, i) => (
                      <HospitalSkeleton key={i} />
                    ))}
                    
                    {/* Nearest Clinics First */}
                    {filteredHospitals.map((hospital, index) => (
                      <HospitalCard 
                        key={hospital.id}
                        hospital={hospital}
                        index={index}
                        openBooking={openBooking}
                        fetchDetails={fetchDetails}
                        openInGoogleMaps={openInGoogleMaps}
                      />
                    ))}
                    {!loadingHospitals && filteredHospitals.length === 0 && !locationError && (
                      <div className="text-center py-12 bg-surfaceElevated rounded-3xl border border-on-surface/10">
                        <MapPin className="w-12 h-12 text-on-surface-variant/20 mx-auto mb-4" />
                        <p className="text-on-surface-variant">No nearby results found within 10km.</p>
                      </div>
                    )}
                  </div>

                  <div className="relative mt-8">
                    <React.Suspense fallback={null}>
                      {locationError ? (
                        <div className="w-full h-[300px] rounded-3xl bg-error/5 border border-error/20 flex flex-col items-center justify-center p-6 text-center">
                          <AlertTriangle className="w-10 h-10 text-error mb-4 animate-pulse" />
                          <p className="text-on-surface font-bold mb-2">Location Access Failed</p>
                          <p className="text-xs text-on-surface-variant max-w-xs mb-4">{locationError}</p>
                          <button 
                            onClick={() => prefetchData()} 
                            className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/20"
                          >
                            Retry Search
                          </button>
                        </div>
                      ) : (loadingHospitals && !currentCoords) ? (
                        <div className="w-full h-[300px] rounded-3xl bg-surfaceElevated/30 border border-on-surface/5 flex flex-col items-center justify-center">
                          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                          <p className="text-sm text-on-surface-variant font-medium animate-pulse">Detecting your location...</p>
                        </div>
                      ) : (loadingHospitals && hospitals.length === 0) ? (
                        <div className="w-full h-[300px] rounded-3xl bg-surfaceElevated/30 border border-on-surface/5 flex flex-col items-center justify-center">
                          <div className="w-8 h-8 border-3 border-secondary border-t-transparent rounded-full animate-spin mb-4" />
                          <p className="text-sm text-on-surface-variant font-medium animate-pulse">Fetching nearby veterinary hospitals...</p>
                        </div>
                      ) : mapLoaded && currentCoords ? (
                        <HospitalMap
                          lat={currentCoords.lat}
                          lng={currentCoords.lng}
                          hospitals={hospitals}
                          onHospitalSelect={setSelectedHospital}
                          onFetchDetails={fetchDetails}
                          loading={loadingHospitals}
                          error={locationError}
                          onRetry={prefetchData}
                        />
                      ) : (
                        <div className="w-full h-[300px] rounded-3xl bg-surfaceElevated/30 border border-on-surface/5 flex flex-col items-center justify-center opacity-40">
                          <MapPin className="w-8 h-8 text-primary/20 mb-3" />
                          <p className="text-sm text-on-surface-variant/40">Searching for clinics in your area...</p>
                        </div>
                      )}
                    </React.Suspense>
                  </div>
                </motion.div>
              )}

              {/* Appointments */}
              {activeTab === 'appointments' && (
                <motion.div key="appointments" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-on-surface">Upcoming Visits</h3>
                    <button onClick={() => setActiveTab('clinics')} className="bg-on-surface/5 hover:bg-on-surface/10 border border-on-surface/10 px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 text-on-surface">
                      <Plus className="w-4 h-4" /> New Booking
                    </button>
                  </div>
                  <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-12 text-center">
                    <Calendar className="w-12 h-12 text-on-surface-variant/20 mx-auto mb-4" />
                    <p className="text-on-surface-variant">No upcoming appointments recorded yet.</p>
                    <button onClick={() => setActiveTab('clinics')} className="mt-4 text-primary text-sm font-medium hover:underline">Find a real hospital to book</button>
                  </div>
                </motion.div>
              )}

              {/* Emergency */}
              {activeTab === 'emergency' && (
                <motion.div key="emergency" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                  <div className="bg-error/10 border border-error/30 rounded-3xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <AlertTriangle className="w-6 h-6 text-error animate-pulse" />
                      <h3 className="text-xl font-bold text-error">Emergency Support</h3>
                    </div>
                    <p className="text-on-surface-variant text-sm mb-6">Immediate assistance for pet emergencies. These services are available 24/7.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {EMERGENCY_CONTACTS.map((contact, i) => (
                        <div key={i} className={`p-5 rounded-2xl border ${contact.type === 'poison' ? 'bg-error/5 border-error/20' :
                          contact.type === 'er' ? 'bg-warning/5 border-warning/20' :
                            'bg-secondary/5 border-secondary/20'
                          }`}>
                          <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${contact.type === 'poison' ? 'text-error/60' :
                            contact.type === 'er' ? 'text-warning/60' : 'text-secondary/60'
                            }`}>{contact.type === 'poison' ? 'Poison Control' : contact.type === 'er' ? 'Emergency Room' : 'Helpline'}</div>
                          <p className="text-lg font-bold mb-1 text-on-surface">{contact.phone}</p>
                          <p className="text-xs text-on-surface-variant/60">{contact.description}</p>
                          <a href={`tel:${contact.phone.replace(/[^0-9]/g, '')}`}
                            className={`mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${contact.type === 'poison' ? 'bg-error/20 text-error hover:bg-error/30' :
                              contact.type === 'er' ? 'bg-warning/20 text-warning hover:bg-warning/30' :
                                'bg-secondary/20 text-secondary hover:bg-secondary/30'
                              }`}>
                            <PhoneCall className="w-4 h-4" /> Call Now
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-6 md:p-8">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-3 text-on-surface">
                      <FileText className="w-6 h-6 text-primary" /> Emergency Preparedness
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { title: 'Pet First Aid Kit', desc: 'Keep bandages, antiseptic, gauze, and a pet-safe sedative on hand.' },
                        { title: 'Medical Records', desc: 'Store digital copies of vaccination records, allergies, and medications.' },
                        { title: 'Emergency Plan', desc: 'Know the route to your nearest 24/7 ER vet. Keep a carrier accessible.' },
                        { title: 'Pet Insurance Info', desc: 'Have your policy number and insurance contact readily available.' },
                      ].map((item, i) => (
                        <div key={i} className="p-4 bg-on-surface/5 rounded-2xl border border-on-surface/5">
                          <h4 className="font-bold text-sm mb-1 text-on-surface">{item.title}</h4>
                          <p className="text-xs text-on-surface-variant">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary/20 to-primary-fixed/20 border border-on-surface/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-on-surface">AI Smart Pet Suggestions</h3>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Activity, text: "Encourage more active outdoor play", type: "activity" },
                  { icon: Droplets, text: "Maintain balanced hydration levels", type: "health" },
                  { icon: Clock, text: "Monitor and optimize sleeping routines", type: "rest" },
                  { icon: Heart, text: "Introduce enrichment toys for mental health", type: "wellbeing" }
                ].map((item, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3 p-4 bg-surface/30 rounded-2xl border border-on-surface/5 hover:bg-surface/50 transition-all cursor-default group"
                  >
                    <item.icon className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                    <p className="text-sm text-on-surface font-medium leading-tight">{item.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-6 md:p-8 text-center">
              <div className="relative inline-block mb-4">
                <svg className="w-28 h-28 md:w-32 md:h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-on-surface/5" />
                  <motion.circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent"
                    strokeDasharray="364.4" initial={{ strokeDashoffset: 364.4 }}
                    animate={{ strokeDashoffset: 364.4 - (364.4 * 0.85) }}
                    transition={{ duration: 1.5, ease: "easeOut" }} className="text-primary" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-on-surface">85</span>
                  <span className="text-[10px] text-on-surface-variant/40 uppercase">Score</span>
                </div>
              </div>
              <h3 className="text-lg font-bold mb-2 text-on-surface">Overall Wellness</h3>
              <p className="text-on-surface-variant text-sm">Your pet's health is above average this week!</p>
            </div>

            <div className="bg-surfaceElevated border border-on-surface/10 rounded-3xl p-6 md:p-8">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-on-surface">
                <AmbulanceIcon className="w-5 h-5 text-error" /> Quick Contacts
              </h3>
              <div className="space-y-3">
                {EMERGENCY_CONTACTS.slice(0, 2).map((c, i) => (
                  <div key={i} className="p-3 bg-on-surface/5 rounded-2xl border border-on-surface/5">
                    <p className="text-xs text-on-surface-variant/30 font-bold uppercase mb-1">{c.name}</p>
                    <p className="text-base font-bold text-on-surface">{c.phone}</p>
                    <a href={`tel:${c.phone.replace(/[^0-9]/g, '')}`} className="text-xs text-primary hover:underline mt-1 inline-block">Call now</a>
                  </div>
                ))}
              </div>
              <button onClick={() => setActiveTab('emergency')} className="w-full mt-4 text-on-surface-variant text-sm hover:text-on-surface transition-all underline">
                All Emergency Contacts
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBookingModal && selectedHospital && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { if (!bookingConfirmed) setShowBookingModal(false); }}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="bg-surface border border-on-surface/10 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl">
              {bookingConfirmed ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-on-surface">Booking Confirmed!</h3>
                  <p className="text-on-surface-variant text-sm">{selectedHospital.name} - {bookingType}</p>
                  <p className="text-on-surface-variant/60 text-sm mt-1">{bookingDate} at {bookingTime}</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-on-surface">Book Appointment</h3>
                    <button onClick={() => setShowBookingModal(false)} className="w-8 h-8 rounded-full hover:bg-on-surface/10 flex items-center justify-center">
                      <X className="w-4 h-4 text-on-surface-variant" />
                    </button>
                  </div>
                  <div className="mb-6 p-4 bg-on-surface/5 rounded-2xl">
                    <p className="font-bold text-on-surface">{selectedHospital.name}</p>
                    <p className="text-sm text-on-surface-variant">{selectedHospital.address}</p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-on-surface-variant mb-1.5 block">Appointment Type</label>
                      <select value={bookingType} onChange={e => setBookingType(e.target.value)}
                        className="w-full bg-on-surface/5 border border-on-surface/10 rounded-xl py-3 px-4 text-on-surface outline-none focus:border-primary/50 text-sm">
                        <option value="Checkup">Annual Checkup</option>
                        <option value="Vaccination">Vaccination</option>
                        <option value="Sick Visit">Sick Visit</option>
                        <option value="Dental">Dental Cleaning</option>
                        <option value="Surgery">Surgery Consultation</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-on-surface-variant mb-1.5 block">Date</label>
                      <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)}
                        className="w-full bg-on-surface/5 border border-on-surface/10 rounded-xl py-3 px-4 text-on-surface outline-none focus:border-primary/50 text-sm" />
                    </div>
                    <div>
                      <label className="text-sm text-on-surface-variant mb-1.5 block">Time</label>
                      <input type="time" value={bookingTime} onChange={e => setBookingTime(e.target.value)}
                        className="w-full bg-on-surface/5 border border-on-surface/10 rounded-xl py-3 px-4 text-on-surface outline-none focus:border-primary/50 text-sm" />
                    </div>
                    <button onClick={confirmBooking} disabled={!bookingDate || !bookingTime}
                      className="w-full bg-primary hover:bg-primary-fixed disabled:opacity-30 py-4 rounded-2xl font-bold transition-all text-sm text-white">
                      Confirm Booking
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVaccinationModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowVaccinationModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-surface border border-on-surface/10 rounded-[2.5rem] p-6 md:p-10 max-w-lg w-full shadow-2xl relative">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-on-surface mb-1">
                    {editingVaccination ? 'Update Vaccination Details' : 'Add Vaccination Record'}
                  </h3>
                  <p className="text-on-surface-variant text-sm">Maintain your pet's medical history</p>
                </div>
                <button onClick={() => setShowVaccinationModal(false)} className="w-12 h-12 rounded-2xl bg-on-surface/5 hover:bg-on-surface/10 flex items-center justify-center transition-all">
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Vaccine Name</label>
                    <input type="text" value={vaccinationForm.name} onChange={e => setVaccinationForm({ ...vaccinationForm, name: e.target.value })}
                      placeholder="e.g. Rabies Booster"
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Pet Name</label>
                    <input type="text" value={vaccinationForm.petName} onChange={e => setVaccinationForm({ ...vaccinationForm, petName: e.target.value })}
                      placeholder="Pet's name"
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Veterinarian</label>
                    <input type="text" value={vaccinationForm.vetName} onChange={e => setVaccinationForm({ ...vaccinationForm, vetName: e.target.value })}
                      placeholder="Dr. Name"
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Date Administered</label>
                    <input type="date" value={vaccinationForm.date} onChange={e => setVaccinationForm({ ...vaccinationForm, date: e.target.value })}
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium" />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Next Due Date</label>
                    <input type="date" value={vaccinationForm.dueDate} onChange={e => setVaccinationForm({ ...vaccinationForm, dueDate: e.target.value })}
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Status</label>
                    <select value={vaccinationForm.status} onChange={e => setVaccinationForm({ ...vaccinationForm, status: e.target.value as any })}
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium appearance-none cursor-pointer">
                      <option value="Pending">Pending</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Completed">Completed</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-widest mb-2 block">Notes (Optional)</label>
                    <textarea value={vaccinationForm.notes} onChange={e => setVaccinationForm({ ...vaccinationForm, notes: e.target.value })}
                      rows={3} placeholder="Reaction details, batch number, etc."
                      className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-4 px-5 text-on-surface outline-none focus:border-primary/50 transition-all text-sm font-medium resize-none" />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={() => setShowVaccinationModal(false)}
                    className="flex-1 py-4 px-6 rounded-2xl border border-on-surface/10 font-bold text-sm text-on-surface-variant hover:bg-on-surface/5 transition-all">
                    Cancel
                  </button>
                  <button onClick={saveVaccination} disabled={!vaccinationForm.name || !vaccinationForm.date || !vaccinationForm.petName}
                    className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-primary to-primary-fixed text-white font-bold text-sm shadow-xl shadow-primary/20 disabled:opacity-30 transition-all">
                    {editingVaccination ? 'Update Record' : 'Save Record'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wellness Update Modal */}
      <AnimatePresence>
        {showWellnessModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
            onClick={() => setShowWellnessModal(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-surface border border-on-surface/10 rounded-[2.5rem] p-6 md:p-10 max-w-sm w-full shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowWellnessModal(false)} className="w-10 h-10 rounded-xl bg-on-surface/5 hover:bg-on-surface/10 flex items-center justify-center transition-all">
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center mb-8 pt-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                  selectedVital === 'hydration' ? 'bg-primary/10 text-primary' :
                  selectedVital === 'nutrition' ? 'bg-accent/10 text-accent' :
                  'bg-secondary/10 text-secondary'
                }`}>
                  {selectedVital === 'hydration' ? <Droplets className="w-8 h-8" /> :
                   selectedVital === 'nutrition' ? <Utensils className="w-8 h-8" /> :
                   <Clock className="w-8 h-8" />}
                </div>
                <h3 className="text-2xl font-bold text-on-surface capitalize">Update {selectedVital}</h3>
                <p className="text-on-surface-variant text-sm mt-2 px-4">
                  {selectedVital === 'hydration' ? 'How much water did your pet drink today?' :
                   selectedVital === 'nutrition' ? 'How many kcal did your pet consume today?' :
                   'How many minutes was your pet active today?'}
                </p>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="number" 
                    step={selectedVital === 'hydration' ? '0.1' : '1'}
                    value={wellnessValue}
                    onChange={e => {
                      setWellnessValue(e.target.value);
                      if (wellnessError) setWellnessError('');
                    }}
                    placeholder={`Enter ${selectedVital === 'hydration' ? 'Liters' : selectedVital === 'nutrition' ? 'kcal' : 'minutes'}`}
                    autoFocus
                    className="w-full bg-on-surface/5 border border-on-surface/10 rounded-2xl py-5 px-6 text-2xl font-bold text-center text-on-surface outline-none focus:border-primary/50 transition-all"
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold uppercase tracking-widest text-xs pointer-events-none">
                    {selectedVital === 'hydration' ? 'L' : selectedVital === 'nutrition' ? 'kcal' : 'min'}
                  </div>
                </div>
                
                {wellnessError && (
                  <p className="text-error text-xs font-semibold text-center">{wellnessError}</p>
                )}

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setShowWellnessModal(false)}
                    className="flex-1 py-4 rounded-2xl border border-on-surface/10 font-bold text-sm text-on-surface-variant hover:bg-on-surface/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={saveWellnessValue}
                    className={`flex-1 py-4 rounded-2xl font-bold text-sm text-white shadow-xl transition-all ${
                      selectedVital === 'hydration' ? 'bg-primary shadow-primary/20' :
                      selectedVital === 'nutrition' ? 'bg-accent shadow-accent/20' :
                      'bg-secondary shadow-secondary/20'
                    }`}
                  >
                    Save Data
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
