import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit, 
  updateDoc,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';

interface ActivityEntry {
  id: string;
  time: string;
  action: string;
  status: 'success' | 'info' | 'warning';
  pet: string;
  ownerId: string;
}

interface AIInsight {
  id: string;
  category: 'Mood' | 'Voice' | 'Health' | 'Safety';
  content: string;
  timestamp: string;
  ownerId: string;
}

interface DashboardState {
  totalScans: number;
  moodScans: number;
  voiceAnalyses: number;
  healthScore: number;
  aiInsightsCount: number;
  gpsLogsCount: number;
  activityHistory: ActivityEntry[];
  insightsHistory: AIInsight[];
  vitals: {
    hydration: number;
    nutrition: number;
    activity: number;
    sleep: number;
    mood: number;
  };
  petType: 'Dog' | 'Cat';
}

interface DashboardContextType extends DashboardState {
  recordScan: (type: 'Mood' | 'Voice', result: string, petName?: string) => Promise<void>;
  addAIInsight: (category: AIInsight['category'], content: string) => Promise<void>;
  recordGPSActivity: (pointsCount: number, petName?: string) => Promise<void>;
  updateVitals: (vitals: Partial<DashboardState['vitals']>) => Promise<void>;
  addActivity: (action: string, status: ActivityEntry['status'], petName?: string) => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

const INITIAL_STATE: DashboardState = {
  totalScans: 0,
  moodScans: 0,
  voiceAnalyses: 0,
  healthScore: 85,
  aiInsightsCount: 0,
  gpsLogsCount: 0,
  activityHistory: [],
  insightsHistory: [],
  vitals: {
    hydration: 70,
    nutrition: 65,
    activity: 75,
    sleep: 80,
    mood: 85,
  },
  petType: 'Dog',
};

export const DashboardProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [state, setState] = useState<DashboardState>(INITIAL_STATE);

  // Sync vitals and stats from Firestore
  useEffect(() => {
    if (!user) return;

    const statsRef = doc(db, 'userStats', user.id);
    const unsubStats = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setState((prev: DashboardState) => ({
          ...prev,
          totalScans: data.totalScans || 0,
          moodScans: data.moodScans || 0,
          voiceAnalyses: data.voiceAnalyses || 0,
          healthScore: data.healthScore || 85,
          aiInsightsCount: data.aiInsightsCount || 0,
          gpsLogsCount: data.gpsLogsCount || 0,
          vitals: data.vitals || INITIAL_STATE.vitals,
          petType: data.petType || 'Dog'
        }));
      } else {
        // Initialize stats in Firestore if it doesn't exist
        setDoc(statsRef, {
          totalScans: 0,
          moodScans: 0,
          voiceAnalyses: 0,
          healthScore: 85,
          aiInsightsCount: 0,
          gpsLogsCount: 0,
          vitals: INITIAL_STATE.vitals,
          ownerId: user.id
        });
      }
    });

    // Sync Activity History
    const qAct = query(
      collection(db, 'activityLogs'),
      where('ownerId', '==', user.id),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
    const unsubAct = onSnapshot(qAct, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ 
        ...doc.data(), 
        id: doc.id,
        time: new Date(doc.data().timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      } as ActivityEntry));
      setState((prev: DashboardState) => ({ ...prev, activityHistory: logs }));
    });

    // Sync AI Insights
    const qIns = query(
      collection(db, 'aiInsights'),
      where('ownerId', '==', user.id),
      orderBy('timestamp', 'desc'),
      limit(30)
    );
    const unsubIns = onSnapshot(qIns, (snapshot) => {
      const insights = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as AIInsight));
      setState((prev: DashboardState) => ({ ...prev, insightsHistory: insights }));
    });

    return () => {
      unsubStats();
      unsubAct();
      unsubIns();
    };
  }, [user]);

  const calculateHealthScore = (vitals: DashboardState['vitals']) => {
    const score = (
      vitals.activity * 0.3 +
      vitals.nutrition * 0.25 +
      vitals.hydration * 0.2 +
      vitals.mood * 0.15 +
      vitals.sleep * 0.1
    );
    return Math.round(score);
  };

  const addActivity = useCallback(async (action: string, status: ActivityEntry['status'], petName: string = 'Your Pet') => {
    if (!user) return;
    await addDoc(collection(db, 'activityLogs'), {
      action,
      status,
      pet: petName,
      ownerId: user.id,
      timestamp: Date.now()
    });
  }, [user]);

  const recordScan = useCallback(async (type: 'Mood' | 'Voice', result: string, petName: string = 'Your Pet') => {
    if (!user) return;
    const isMood = type === 'Mood';
    const statsRef = doc(db, 'userStats', user.id);
    const snap = await getDoc(statsRef);
    const current = snap.data() || {};

    await updateDoc(statsRef, {
      totalScans: (current.totalScans || 0) + 1,
      moodScans: isMood ? (current.moodScans || 0) + 1 : (current.moodScans || 0),
      voiceAnalyses: !isMood ? (current.voiceAnalyses || 0) + 1 : (current.voiceAnalyses || 0),
    });

    await addActivity(`${type} analysis: ${result}`, 'success', petName);
  }, [user, addActivity]);

  const addAIInsight = useCallback(async (category: AIInsight['category'], content: string) => {
    if (!user) return;
    await addDoc(collection(db, 'aiInsights'), {
      category,
      content,
      ownerId: user.id,
      timestamp: new Date().toISOString()
    });
    
    const statsRef = doc(db, 'userStats', user.id);
    const snap = await getDoc(statsRef);
    const current = snap.data() || {};
    await updateDoc(statsRef, {
      aiInsightsCount: (current.aiInsightsCount || 0) + 1
    });
  }, [user]);

  const recordGPSActivity = useCallback(async (pointsCount: number, petName: string = 'Your Pet') => {
    if (!user || pointsCount <= 0) return;
    const statsRef = doc(db, 'userStats', user.id);
    const snap = await getDoc(statsRef);
    const current = snap.data() || {};

    await updateDoc(statsRef, {
      gpsLogsCount: (current.gpsLogsCount || 0) + pointsCount,
    });
    
    await addActivity(`Logged ${pointsCount} GPS coordinates`, 'info', petName);
  }, [user, addActivity]);

  const updateVitals = useCallback(async (newVitals: Partial<DashboardState['vitals']>) => {
    if (!user) return;
    const statsRef = doc(db, 'userStats', user.id);
    const snap = await getDoc(statsRef);
    const current = snap.data() || { vitals: INITIAL_STATE.vitals };
    
    const updatedVitals = { ...(current.vitals || INITIAL_STATE.vitals), ...newVitals };
    await updateDoc(statsRef, {
      vitals: updatedVitals,
      healthScore: calculateHealthScore(updatedVitals),
    });
  }, [user]);

  const value = useMemo(() => ({
    ...state,
    recordScan,
    addAIInsight,
    recordGPSActivity,
    updateVitals,
    addActivity,
  }), [state, recordScan, addAIInsight, recordGPSActivity, updateVitals, addActivity]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
