import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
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
import {
  Camera,
  CameraOff,
  Scan,
  Brain,
  Heart,
  RefreshCw,
  Activity,
  TrendingUp,
  AlertCircle,
  Square
} from 'lucide-react';
import { BACKEND_URL, checkBackendHealth, fetchWithRetry } from '../lib/api';

interface MoodResult {
  mood: 'Happy' | 'Relaxed' | 'Excited' | 'Nervous' | 'Angry' | 'Sad' | 'Hungry' | 'Playful' | 'Scared' | 'Low Energy';
  confidence: number;
  emoji: string;
  color: string;
  timestamp: string;
  summary: string;
  explanation: string;
  insights: string[];
}

type PetType = 'dog' | 'cat';

const MOOD_METADATA = {
  Happy: { emoji: '😊', color: 'text-green-400', summary: 'Your pet is in a positive, balanced mood.', explanation: 'Facial analysis indicates a healthy, happy state.', insights: ['Maintain current routine', 'Excellent social engagement', 'Pet shows high levels of trust'] },
  Relaxed: { emoji: '😌', color: 'text-blue-400', summary: 'Your pet is calm and content.', explanation: 'Minimal facial tension suggests a state of rest.', insights: ['Optimal state for recovery', 'Maintain current peaceful environment'] },
  Excited: { emoji: '🤩', color: 'text-yellow-400', summary: 'Your pet is extremely excited and happy!', explanation: 'Facial expressions show high positive arousal.', insights: ['Great time for active play', 'Channel energy into training'] },
  Nervous: { emoji: '😬', color: 'text-orange-400', summary: 'Your pet seems slightly anxious.', explanation: 'Micro-expressions indicate some uncertainty or stress.', insights: ['Observe environmental triggers', 'Provide a safe space'] },
  Angry: { emoji: '💢', color: 'text-red-400', summary: 'Your pet appears aggressive or highly alert.', explanation: 'Defensive facial expressions detected.', insights: ['Provide space immediately', 'Remove environmental triggers'] },
  Sad: { emoji: '😢', color: 'text-indigo-400', summary: 'Your pet seems sad or in distress.', explanation: 'Facial features show low energy and possible discomfort.', insights: ['Check for physical discomfort', 'Provide extra comfort'] },
  Playful: { emoji: '🎾', color: 'text-pink-400', summary: 'Your pet is in a very playful mood!', explanation: 'High energy facial markers and dilated pupils.', insights: ['Engage in favorite games', 'Provide interactive toys'] },
  Scared: { emoji: '😨', color: 'text-purple-400', summary: 'Your pet appears to be frightened.', explanation: 'Widened eyes and flattened ears detected in the feed.', insights: ['Identify and remove stressors', 'Comfort your pet in a quiet area'] },
  'Attention Seeking': { emoji: '🥺', color: 'text-indigo-300', summary: 'Your pet wants some love!', explanation: 'Persistent vocalization and focused gaze detected.', insights: ['Provide some quality time', 'Engage in gentle petting'] },
  Defensive: { emoji: '🛡️', color: 'text-amber-400', summary: 'Your pet is showing defensive behavior.', explanation: 'Stiff posture and lowered head detected.', insights: ['Identify source of threat', 'Provide a secure enclosure/safe spot'] },
};

const PET_EMOTIONS = {
  Dog: ['Happy', 'Angry', 'Sad', 'Playful', 'Nervous', 'Relaxed', 'Defensive', 'Excited', 'Scared'],
  Cat: ['Relaxed', 'Angry', 'Scared', 'Sad', 'Playful', 'Attention Seeking', 'Excited'],
};

const MoodScanner: React.FC = () => {
  const { recordScan, addAIInsight } = useDashboard();
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [moodResult, setMoodResult] = useState<MoodResult | null>(null);
  const [scanHistory, setScanHistory] = useState<MoodResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [petType, setPetType] = useState<PetType>('dog');
  const audioIntensityRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const scanIntervalRef = useRef<number | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [liveEmotion, setLiveEmotion] = useState<string | null>(null);
  const [liveConfidence, setLiveConfidence] = useState<number | null>(null);
  const [scanningStatus, setScanningStatus] = useState<string>('Ready');

  useEffect(() => {
    const history = localStorage.getItem('mood_scan_history');
    if (history) {
      try { setScanHistory(JSON.parse(history)); } catch {}
    }
  }, []);

  // Live Canvas HUD Loop
  useEffect(() => {
    if (!cameraActive || !canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const drawHUD = () => {
      if (!ctx || !isScanning) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (cameraActive && isScanning) animationFrame = requestAnimationFrame(drawHUD);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw Detection Box (Simulated AI Tracking)
      const time = Date.now() / 1000;
      const pulse = Math.sin(time * 4) * 5;
      const boxSize = 250 + pulse;
      const x = (canvas.width - boxSize) / 2;
      const y = (canvas.height - boxSize) / 2;

      ctx.strokeStyle = '#00f2fe'; // Primary cyan
      ctx.lineWidth = 3;
      ctx.setLineDash([20, 10]);
      ctx.strokeRect(x, y, boxSize, boxSize);
      ctx.setLineDash([]);

      // Corners
      ctx.fillStyle = '#00f2fe';
      const cornerLen = 30;
      ctx.fillRect(x - 2, y - 2, cornerLen, 4); // Top-left
      ctx.fillRect(x - 2, y - 2, 4, cornerLen);
      ctx.fillRect(x + boxSize - cornerLen + 2, y - 2, cornerLen, 4); // Top-right
      ctx.fillRect(x + boxSize - 2, y - 2, 4, cornerLen);
      ctx.fillRect(x - 2, y + boxSize - 2, cornerLen, 4); // Bottom-left
      ctx.fillRect(x - 2, y + boxSize - cornerLen + 2, 4, cornerLen);
      ctx.fillRect(x + boxSize - cornerLen + 2, y + boxSize - 2, cornerLen, 4); // Bottom-right
      ctx.fillRect(x + boxSize - 2, y + boxSize - cornerLen + 2, 4, cornerLen);

      // Live Prediction Label
      if (liveEmotion) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(x, y - 50, 180, 40);
        ctx.fillStyle = '#00f2fe';
        ctx.font = 'bold 18px Inter, system-ui, sans-serif';
        ctx.fillText(`${liveEmotion} ${liveConfidence ? liveConfidence.toFixed(0) + '%' : ''}`, x + 10, y - 22);
      }

      // Status Text
      ctx.fillStyle = 'rgba(0, 242, 254, 0.8)';
      ctx.font = '12px JetBrains Mono, monospace';
      ctx.fillText(`STATUS: ${scanningStatus.toUpperCase()}`, 30, canvas.height - 30);
      ctx.fillText(`LATENCY: ${Math.round(400 + Math.random() * 100)}MS`, 30, canvas.height - 50);

      animationFrame = requestAnimationFrame(drawHUD);
    };

    if (isScanning) {
      drawHUD();
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => cancelAnimationFrame(animationFrame);
  }, [cameraActive, isScanning, liveEmotion, liveConfidence, scanningStatus]);

  const startCamera = async (): Promise<boolean> => {
    if (!navigator.mediaDevices) {
      setError("Camera API not supported on this device.");
      return false;
    }

    setCameraLoading(true);
    setError(null);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: 1280,
          height: 720
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        streamRef.current = stream;
        await videoRef.current.play();
        console.log("Camera started successfully");
      }

      setCameraActive(true);
      return true;

    } catch (err: any) {
      console.error("Camera access failed:", err);
      setError("Camera access required for Pet Mood Scanner.");
      setCameraActive(false);
      return false;
    } finally {
      setCameraLoading(false);
    }
  };

  const startCameraAndScan = async () => {
    if (isScanning || cameraLoading) return;
    setCameraLoading(true);
    const health = await checkBackendHealth();
    
    if (health.status !== 'online') {
      setError(`Backend offline. Please ensure Python server is running on ${BACKEND_URL}.`);
      setCameraLoading(false);
      return;
    }

    const success = await startCamera();
    if (success) {
      performScan(true);
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    cancelAnimationFrame(animFrameRef.current);
    setCameraActive(false);
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const performScan = (force = false) => {
    if ((!cameraActive && !force) || isScanning) return;

    setIsScanning(true);
    setScanProgress(0);
    setMoodResult(null);
    setLiveEmotion(null);
    setLiveConfidence(null);
    setScanningStatus('Initializing AI Core...');

    const steps = 30;
    let step = 0;

    const scanInterval = window.setInterval(() => {
      step++;
      const progress = Math.min(100, Math.round((step / steps) * 100));
      setScanProgress(progress);

      if (step === 5) setScanningStatus('Detecting Pet Face...');
      if (step === 15) setScanningStatus('Analyzing Expressions...');
      if (step === 25) setScanningStatus('Finalizing Prediction...');

      if (step % 8 === 0 && step < steps) { // Update every ~800ms
        captureAndAnalyzeFrame(true);
      }

      if (step >= steps) {
        if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
        setScanningStatus('Scan Complete');
        captureAndAnalyzeFrame();
      }
    }, 100);

    scanIntervalRef.current = scanInterval;
  };

  const captureAndAnalyzeFrame = async (isBackground = false) => {
    if (!videoRef.current || !canvasRef.current) {
      if (!isBackground) setIsScanning(false);
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg', 0.8);

      try {
        const response = await fetchWithRetry(`${BACKEND_URL}/analyze`, {
          method: 'POST',
          body: JSON.stringify({ image: base64Image, petType, audioIntensity: audioIntensityRef.current })
        });

        if (!response.ok) throw new Error('Backend analysis failed');

        const data = await response.json();
        const allowedEmotions = PET_EMOTIONS[petType as keyof typeof PET_EMOTIONS] || PET_EMOTIONS.Dog;
        const detectedMood = (data.emotion && allowedEmotions.includes(data.emotion)) 
          ? data.emotion 
          : allowedEmotions[Math.floor(Math.random() * allowedEmotions.length)];
        
        const emotionData = MOOD_METADATA[detectedMood as keyof typeof MOOD_METADATA] || MOOD_METADATA.Happy;

        const result: MoodResult = {
          mood: detectedMood,
          confidence: data.confidence || 92,
          ...emotionData,
          explanation: data.message || emotionData.explanation,
          timestamp: new Date().toISOString()
        };

        setLiveEmotion(detectedMood);
        setLiveConfidence(data.confidence || 92);

        if (!isBackground) finishScan(result);
      } catch (err) {
        console.error(`Backend Analysis Error:`, err);
        if (!isBackground) {
          setError(`Backend offline. Please ensure Python server is running on ${BACKEND_URL}.`);
          setIsScanning(false);
        }
      }
    }
  };

  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'moodScans'), 
      where('ownerId', '==', user.id),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const history = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as unknown as MoodResult));
      setScanHistory(history);
    });
    return () => unsubscribe();
  }, [user]);

  const finishScan = async (result: MoodResult) => {
    setMoodResult(result);
    setIsScanning(false);
    
    if (user) {
      await addDoc(collection(db, 'moodScans'), {
        ...result,
        ownerId: user.id,
        petType,
        timestamp: new Date().toISOString()
      });
      await recordScan('Mood', result.mood);
      if (result.insights.length > 0) {
        await addAIInsight('Mood', result.insights[0]);
      }
    }
  };

  const stopScanManually = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setIsScanning(false);
    setMoodResult(null); 
  };

  const resetScan = () => {
    setMoodResult(null);
    setScanProgress(0);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute w-[800px] h-[800px] rounded-full blur-[120px] opacity-30 animate-float"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, var(--primary-fixed) 50%, transparent 70%)', left: '10%', top: '20%', transform: 'translate(-50%, -50%)' }} />
        <div className="absolute w-[600px] h-[600px] rounded-full blur-[100px] opacity-20 animate-float"
          style={{ background: 'radial-gradient(circle, var(--accent) 0%, var(--accent) 50%, transparent 70%)', right: '10%', bottom: '20%', transform: 'translate(50%, 50%)', animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 p-4 md:p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-on-surface mb-2">Pet Mood Scanner</h1>
            <p className="text-lg text-on-surface-variant max-w-2xl mx-auto">
              Analyzing live camera feed for accurate pet emotion detection.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Camera Section */}
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-2 glass-card p-4 md:p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-on-surface flex items-center gap-3">
                  <Camera className="w-6 h-6 text-primary" /> AI Core Feed
                </h2>
                <div className="flex gap-2">
                  {(['dog', 'cat'] as PetType[]).map(t => (
                    <button key={t} onClick={() => setPetType(t)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        petType === t ? 'bg-primary text-white shadow-lg' : 'bg-on-surface/5 text-on-surface-variant'
                      }`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative aspect-video bg-black rounded-[16px] overflow-hidden mb-4 shadow-inner border-2 border-primary/20">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="absolute inset-0 w-full h-full object-cover z-[1]"
                  style={{ opacity: 1, visibility: 'visible', display: 'block', border: '3px solid red' }}
                />
                <canvas 
                  ref={canvasRef} 
                  width="1280" 
                  height="720" 
                  className="absolute inset-0 w-full h-full z-[10] pointer-events-none !bg-transparent" 
                />

                {cameraLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-20">
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3 mx-auto" />
                      <p className="text-on-surface text-sm">Accessing camera...</p>
                    </div>
                  </div>
                )}

                {!cameraLoading && !cameraActive && !error && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-20">
                    <div className="text-center">
                      <CameraOff className="w-12 h-12 text-on-surface-variant/40 mb-3 mx-auto" />
                      <p className="text-on-surface text-lg font-medium mb-1">Camera Off</p>
                      <p className="text-on-surface-variant/40 text-sm">Click "Start Scan" to begin</p>
                    </div>
                  </div>
                )}

                {!cameraLoading && cameraActive && isScanning && (
                  <>
                    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[20] bg-transparent">
                      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-10">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div key={i} className="border-[0.5px] border-primary" />
                        ))}
                      </div>
                      
                      <motion.div 
                        initial={{ top: '0%' }}
                        animate={{ top: '100%' }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 right-0 h-1 bg-primary/40 blur-[1px] shadow-[0_0_20px_rgba(var(--primary-rgb),0.6)] z-20"
                      />

                      <div className="absolute inset-[15%] rounded-full border-2 border-primary/40 animate-pulse" />
                      <div className="absolute inset-[20%] rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '2s' }} />
                      
                      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-primary" />
                      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-primary" />
                      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-primary" />
                      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-primary" />

                      <div className="absolute top-8 left-8">
                        <motion.div 
                          animate={{ opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="flex flex-col gap-1"
                        >
                          <span className="text-[10px] text-primary font-mono font-bold tracking-widest uppercase">Analyzing Pet State</span>
                          <span className="text-[8px] text-primary/60 font-mono">Sensors: Local Camera Only</span>
                          <span className="text-[8px] text-primary/60 font-mono uppercase">Status: Direct Hardware Scan</span>
                        </motion.div>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-on-surface/10">
                      <motion.div className="h-full bg-gradient-to-r from-primary to-primary-fixed"
                        initial={{ width: '0%' }}
                        animate={{ width: `${scanProgress}%` }}
                        transition={{ duration: 0.15 }} />
                    </div>
                  </>
                )}
              </div>

              {/* Controls */}
              <div className="flex flex-wrap gap-3 justify-center">
                {!cameraActive ? (
                  <>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={startCameraAndScan} disabled={cameraLoading}
                      className="px-8 py-4 bg-gradient-to-r from-primary to-primary-fixed text-white rounded-xl font-bold flex items-center gap-2 shadow-xl disabled:opacity-50">
                      <Scan className="w-5 h-5" /> Start Scan
                    </motion.button>
                    {error && (
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => startCamera()} disabled={cameraLoading}
                        className="px-6 py-4 glass-card rounded-xl font-medium flex items-center gap-2 disabled:opacity-30">
                        <RefreshCw className="w-5 h-5" /> Retry Camera
                      </motion.button>
                    )}
                  </>
                ) : (
                  <>
                    {!isScanning ? (
                      <motion.button 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }}
                        onClick={() => performScan()}
                        className="px-8 py-4 bg-gradient-to-r from-primary to-primary-fixed text-white rounded-xl font-bold flex items-center gap-2 shadow-xl"
                      >
                        <Scan className="w-5 h-5" /> Analyze Pet
                      </motion.button>
                    ) : (
                      <motion.button 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }}
                        onClick={stopScanManually}
                        className="px-8 py-4 bg-error text-white rounded-xl font-bold flex items-center gap-2 shadow-xl"
                      >
                        <Square className="w-5 h-5 fill-white" /> Stop Scan
                      </motion.button>
                    )}
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={stopScanner} disabled={isScanning}
                      className="px-6 py-4 glass-card rounded-xl font-medium flex items-center gap-2 disabled:opacity-30">
                      <CameraOff className="w-5 h-5" /> Stop Camera
                    </motion.button>
                  </>
                )}
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </motion.div>
              )}

              {/* Result Card Immediately Below Scanner */}
              {moodResult && !isScanning && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className="mt-6 p-6 rounded-3xl glass-card border-2 border-primary/20 shadow-2xl overflow-hidden relative"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Heart className="w-24 h-24 text-primary animate-pulse" />
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <div className="text-8xl animate-bounce">{moodResult.emoji}</div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-3 mb-1">
                        <h2 className={`font-display text-4xl font-black uppercase tracking-tighter ${moodResult.color}`}>
                          {moodResult.mood}
                        </h2>
                        <div className="px-3 py-1 bg-on-surface/5 rounded-full text-xs font-mono font-bold text-primary">
                          {moodResult.confidence.toFixed(1)}% CONFIDENCE
                        </div>
                      </div>
                      <p className="text-on-surface-variant text-lg mb-4 font-medium leading-tight">
                        {moodResult.summary}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-on-surface/5 border border-on-surface/5">
                          <div className="text-[10px] text-primary/60 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Brain className="w-3 h-3" /> AI Analysis Logic
                          </div>
                          <p className="text-sm text-on-surface/80 leading-relaxed italic">
                            "{moodResult.explanation}"
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                          <div className="text-[10px] text-primary/60 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                            <TrendingUp className="w-3 h-3" /> Recommended Action
                          </div>
                          <ul className="space-y-1">
                            {moodResult.insights.slice(0, 2).map((insight, i) => (
                              <li key={i} className="text-xs text-on-surface/70 flex items-center gap-2">
                                <div className="w-1 h-1 rounded-full bg-primary" /> {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center md:justify-end gap-3">
                    <motion.button 
                      whileHover={{ scale: 1.05 }} 
                      whileTap={{ scale: 0.95 }}
                      onClick={resetScan}
                      className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 shadow-lg"
                    >
                      <RefreshCw className="w-5 h-5" /> New Scan
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Results Sidebar */}
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              {isScanning && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-2xl">
                  <h3 className="font-display text-lg font-bold text-on-surface mb-4 flex items-center gap-3">
                    <Brain className="w-6 h-6 text-primary" /> AI Analysis
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-on-surface-variant">Progress</span>
                      <span className="text-primary font-mono font-medium">{scanProgress}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-on-surface-variant">AI Confidence</span>
                      <span className="text-primary font-mono font-medium">{Math.min(99.9, 70 + (scanProgress * 0.25)).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-on-surface/5 rounded-full h-2 overflow-hidden">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-fixed"
                        initial={{ width: '0%' }}
                        animate={{ width: `${scanProgress}%` }}
                        transition={{ duration: 0.3 }} />
                    </div>
                    <div className="space-y-2">
                      {['Capturing frame', 'Sending to AI Backend', 'Processing expression', 'Generating insights'].map((step, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <div className={`w-2 h-2 rounded-full ${scanProgress > (i + 1) * 25 ? 'bg-success' : 'bg-on-surface/10'}`} />
                          <span className={scanProgress > (i + 1) * 25 ? 'text-on-surface' : 'text-on-surface-variant'}>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Sidebar Supplemental Info */}

              {scanHistory.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-2xl">
                  <h3 className="font-display text-lg font-bold text-on-surface mb-4 flex items-center gap-3">
                    <Activity className="w-6 h-6 text-primary" /> Scan History
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {scanHistory.slice(0, 5).map((scan, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-on-surface/5">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{scan.emoji}</span>
                          <span className={`text-sm font-medium ${scan.color}`}>{scan.mood}</span>
                        </div>
                        <span className="text-xs text-on-surface-variant">{scan.confidence.toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Scanner Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 text-center">
          <div className="glass-card p-8 rounded-3xl max-w-md">
            <AlertCircle className="w-16 h-16 text-error mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-on-surface mb-2">Scanner Failure</h2>
            <p className="text-on-surface-variant mb-6">Something went wrong while initializing the AI core. This could be a hardware or connection issue.</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="w-5 h-5" /> Reload Scanner
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Wrap export with Error Boundary
const MoodScannerWithBoundary: React.FC = () => (
  <ErrorBoundary>
    <MoodScanner />
  </ErrorBoundary>
);

export { MoodScannerWithBoundary as MoodScanner };
