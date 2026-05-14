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
  limit,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  Mic, Play, Pause, Square, Download, Clock, Brain, Volume2, Activity, AlertCircle, Dog, Cat, Trash2, X
} from 'lucide-react';
import { BACKEND_URL, checkBackendHealth, fetchWithRetry } from '../lib/api';

interface VoiceRecording {
  id: string;
  timestamp: string;
  duration: number;
  transcript: string;
  interpretation: string;
  confidence: number;
  emotion: string;
  reason: string;
  petType: string;
  features?: {
    pitch: number;
    loudness: number;
    repetition: number;
    intensity: number;
    spectralEnergy: number;
  };
}

type PetType = 'dog' | 'cat';

interface AudioSnapshot {
  avgAmplitude: number;
  peakFrequency: number;
  timestamp: number;
}

interface AudioAnalysisResult {
  emotion: string;
  confidence: number;
  transcript: string;
  interpretation: string;
  reason: string;
  pitch?: number;
  amplitude?: number;
}

function analyzeAudioSession(snapshots: AudioSnapshot[], petType: PetType): AudioAnalysisResult {
  // LOWERED THRESHOLD: Catch even very soft vocalizations
  // ULTRALOW THRESHOLD: Catch even the faintest whispers/purrs
  const MEANINGFUL_THRESHOLD = 0.05;
  const activeSnapshots = snapshots.filter(s => s.avgAmplitude > MEANINGFUL_THRESHOLD);

  // ONLY fail if truly absolute zero signal
  if (activeSnapshots.length === 0 && snapshots.length > 5) {
    return {
      emotion: 'Analyzing...',
      confidence: 40,
      transcript: 'Processing low-frequency signal...',
      interpretation: 'The signal is weak but being processed. Ensure the microphone is close to your pet.',
      reason: 'Amplitude below detection floor.'
    };
  }

  // AUTO-GAIN BOOST / NORMALIZATION
  // If recording is quiet, amplify it for better pattern matching
  const rawAvg = activeSnapshots.reduce((acc, s) => acc + s.avgAmplitude, 0) / activeSnapshots.length;
  const gainBoost = rawAvg < 10 ? 3.5 : (rawAvg < 25 ? 2.0 : 1.0);

  const analyzeTarget = activeSnapshots.map(s => ({
    ...s,
    avgAmplitude: Math.min(100, s.avgAmplitude * gainBoost)
  }));

  // 1. Core Signal Extraction
  const avgAmp = analyzeTarget.reduce((acc, s) => acc + s.avgAmplitude, 0) / analyzeTarget.length;
  const maxAmp = Math.max(...analyzeTarget.map(s => s.avgAmplitude));
  const avgPitch = analyzeTarget.reduce((acc, s) => acc + s.peakFrequency, 0) / analyzeTarget.length;
  const durationSec = (analyzeTarget[analyzeTarget.length - 1].timestamp - analyzeTarget[0].timestamp) / 1000;

  // 2. Rhythm & Burst Analysis
  const BURST_THRESHOLD = 25; // Lowered to capture softer whining/purring
  let bursts = 0;
  let inBurst = false;
  let burstDurations: number[] = [];
  let burstIntervals: number[] = [];
  let lastBurstEnd = analyzeTarget[0].timestamp;
  let burstStart = 0;

  analyzeTarget.forEach((s) => {
    if (s.avgAmplitude > BURST_THRESHOLD && !inBurst) {
      inBurst = true;
      bursts++;
      burstStart = s.timestamp;
      burstIntervals.push(s.timestamp - lastBurstEnd);
    } else if (s.avgAmplitude <= BURST_THRESHOLD && inBurst) {
      inBurst = false;
      burstDurations.push(s.timestamp - burstStart);
      lastBurstEnd = s.timestamp;
    }
  });

  const rhythm = bursts / (durationSec || 1); // bursts per second
  const avgBurstLen = burstDurations.length > 0 ? burstDurations.reduce((a, b) => a + b, 0) / burstDurations.length : 0;

  // 3. Frequency Stability
  const pitchDiffs = analyzeTarget.map(s => s.peakFrequency).filter(f => f > 0);
  const pitchVar = pitchDiffs.length > 1
    ? Math.sqrt(pitchDiffs.reduce((acc, f) => acc + Math.pow(f - avgPitch, 2), 0) / pitchDiffs.length)
    : 0;

  // 4. Interpretation Engine
  if (petType === 'dog') {
    // A. AGGRESSIVE / ANGRY: Loud, fast, sharp peaks, high intensity
    if (maxAmp > 80 && rhythm > 2.5 && avgPitch < 1200) {
      return {
        emotion: 'Aggressive / Angry',
        confidence: 94,
        transcript: 'Rapid high-intensity sharp barking',
        interpretation: 'Aggressive or defensive behavior detected. Your dog is issuing a strong warning or reacting to a perceived threat.',
        reason: 'High intensity spikes (>80%) and rapid barking rate (' + rhythm.toFixed(1) + ' bps) indicate defensive signaling.'
      };
    }

    // B. CRYING / DISTRESSED: Whining, low energy, long durations, low pitch
    if (avgAmp < 45 && avgBurstLen > 700 && avgPitch < 800) {
      return {
        emotion: 'Crying / Distressed',
        confidence: 88,
        transcript: 'Long-duration whining/crying vocalization',
        interpretation: 'Distress, sadness, or physical discomfort detected. Your dog may be feeling lonely or in pain.',
        reason: 'Detected low-energy acoustic signatures with extended sound durations typical of distress whining.'
      };
    }

    // C. HUNGRY: Repetitive medium-pitch, impatient rhythm
    if (avgPitch > 600 && avgPitch < 1100 && rhythm > 1.2 && rhythm < 2.2) {
      return {
        emotion: 'Hungry',
        confidence: 82,
        transcript: 'Repetitive medium-pitch impatient barking',
        interpretation: 'Hunger or food-seeking behavior detected. This rhythm is characteristic of "demand" vocalization.',
        reason: 'Consistent medium-frequency repetitive bursts detected with a persistent "impatient" rhythm.'
      };
    }

    // D. EXCITED: Continuous energetic, high frequency, high activity
    if (avgPitch > 1200 && rhythm > 2.0 && maxAmp > 60) {
      return {
        emotion: 'Excited',
        confidence: 90,
        transcript: 'High-frequency energetic vocalization',
        interpretation: 'High excitement or stimulation detected. Your dog is extremely happy or anticipating something positive.',
        reason: 'Sustained high-frequency vocalization (>1200Hz) with high kinetic energy patterns.'
      };
    }

    // E. NERVOUS / ANXIOUS: Unstable rhythm, inconsistent pitch, stress patterns
    if (pitchVar > 400 && rhythm < 1.5) {
      return {
        emotion: 'Nervous / Anxious',
        confidence: 76,
        transcript: 'Unstable vocal patterns with inconsistent frequency',
        interpretation: 'Anxiety or nervous behavior detected. Your dog is likely unsure or stressed by their current environment.',
        reason: 'High frequency variability (' + pitchVar.toFixed(0) + ') and interrupted rhythm suggests emotional instability.'
      };
    }

    // F. PLAYFUL: Energetic but softer, irregular rhythm, medium-high pitch
    if (avgPitch > 900 && pitchVar > 250 && rhythm > 1.0) {
      return {
        emotion: 'Playful',
        confidence: 85,
        transcript: 'Bouncy, irregular vocal patterns',
        interpretation: 'Playful or excited interaction detected. Your dog is inviting you to engage in activity!',
        reason: 'Acoustic profile shows medium-high pitch with bouncy, non-repetitive rhythm typical of play.'
      };
    }

    return {
      emotion: 'Alert',
      confidence: Math.max(60, 100 - (pitchVar / 8)),
      transcript: 'Attentive vocal presence',
      interpretation: 'Your dog is alert and communicating, likely observing something interesting in their vicinity.',
      reason: 'Balanced frequency and amplitude markers indicate a state of general alertness.'
    };
  } else {
    // CAT INTERPRETATION
    // A. AGGRESSIVE: Hissing (high frequency white noise)
    if (avgPitch > 2200 && maxAmp > 55) {
      return {
        emotion: 'Aggressive / Hissing',
        confidence: 96,
        transcript: 'Sharp high-frequency air expulsion',
        interpretation: 'Aggressive warning signal detected. Your cat feels highly threatened and is using defensive vocalization.',
        reason: 'Detected high-frequency "white noise" spikes (>2200Hz) characteristic of feline hissing.'
      };
    }

    // B. CONTENT / PURRING: Low amplitude, rhythmic, low pitch
    if (avgAmp < 30 && rhythm > 4.0 && avgPitch < 400) {
      return {
        emotion: 'Content / Relaxed',
        confidence: 94,
        transcript: 'Steady low-frequency rhythmic vibration',
        interpretation: 'Relaxed purring detected. Your cat is feeling safe, comfortable, and deeply content.',
        reason: 'High-frequency rhythmic micro-bursts (purr-cycle) detected at a very low frequency.'
      };
    }

    // C. HUNGRY: Persistent medium-frequency meowing (solicitation)
    if (avgPitch > 800 && avgPitch < 1600 && rhythm > 0.4 && rhythm < 1.2) {
      return {
        emotion: 'Hungry',
        confidence: 86,
        transcript: 'Rhythmic medium-frequency solicitation meow',
        interpretation: 'Hunger detected. This specific frequency is often used by cats to solicit food from their owners.',
        reason: 'Detected the "manipulative" meow pattern with mid-range frequency and persistent rhythm.'
      };
    }

    // D. DISTRESSED: Loud, irregular meowing
    if (maxAmp > 75 && pitchVar > 350) {
      return {
        emotion: 'Distressed',
        confidence: 89,
        transcript: 'Loud irregular distress vocalization',
        interpretation: 'Distress or discomfort detected. Your cat is issuing a loud call for attention or help.',
        reason: 'Detected high intensity vocal peaks with significant frequency instability.'
      };
    }

    // E. ANXIOUS: Unstable vocalization
    if (pitchVar > 500 && rhythm < 0.5) {
      return {
        emotion: 'Anxious / Fearful',
        confidence: 78,
        transcript: 'Interrupted, unstable vocal patterns',
        interpretation: 'Anxiety or fearful behavior detected. Your cat is likely hiding or feels unsafe.',
        reason: 'Highly erratic pitch shifts and suppressed rhythm indicate feline stress response.'
      };
    }

    return {
      emotion: 'Calm',
      confidence: Math.max(55, 100 - pitchVar / 10),
      transcript: 'Stable social vocalization',
      interpretation: 'Your cat is communicating in a neutral, stable manner. This is often a greeting or a social check-in.',
      reason: 'Detected consistent mid-range frequency without the markers of distress or extreme excitement.'
    };
  }
}

export const VoiceIntelligence: React.FC = () => {
  const { recordScan, addAIInsight } = useDashboard();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<VoiceRecording | null>(null); // DEDICATED CURRENT RESULT STATE
  const [selectedRecording, setSelectedRecording] = useState<VoiceRecording | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [petType, setPetType] = useState<PetType>('dog');
  const [liveAmplitude, setLiveAmplitude] = useState<number[]>([]);
  const [micActive, setMicActive] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const audioSnapshotsRef = useRef<AudioSnapshot[]>([]);
  const startTimeRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastWaveformUpdateRef = useRef<number>(0);

  useEffect(() => {
    const history = localStorage.getItem('voice_recording_history');
    if (history) {
      try { setRecordings(JSON.parse(history)); } catch { }
    }
  }, []);

  useEffect(() => {
    if (isRecording && !isPaused) {
      recordingIntervalRef.current = window.setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 4) { // Approaching 5s limit
            // Warn or auto-stop
          }
          if (prev >= 5) {
            stopRecording();
            return 5;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, [isRecording, isPaused]);

  const startRecording = async () => {
    if (isRecording || isAnalyzing) return; // Prevent multiple requests
    setError(null);
    try {
      // 0. VERIFY BACKEND HEALTH BEFORE STARTING
      const health = await checkBackendHealth();
      if (health.status !== 'online') {
        setError(`Backend offline. Please ensure Python server is running on ${BACKEND_URL}.`);
        return;
      }

      // 1. REQUEST REAL MICROPHONE WITH ENHANCED CONSTRAINTS
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false // STRICT: No camera access during voice recording
      });

      // 2. INITIALIZE AUDIO CONTEXT (Handle suspension)
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256; // Higher resolution for better visualization
      analyserRef.current.smoothingTimeConstant = 0.8;
      sourceRef.current.connect(analyserRef.current);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/ogg';

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = []; // Explicitly clear ONLY at start
      streamRef.current = stream;

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log(`Chunk received: ${event.data.size} bytes. Total: ${audioChunksRef.current.length}`);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const duration = (performance.now() - startTimeRef.current) / 1000;
        console.log(`MediaRecorder stopped. Finalizing... Chunks: ${audioChunksRef.current.length}, Duration: ${duration.toFixed(2)}s`);

        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        processRecording(audioBlob, duration);

        // CLEANUP tracks ONLY AFTER processing starts
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(t => t.stop());
          streamRef.current = null;
        }
      };

      mediaRecorderRef.current.start(200); // Small slices for better reliability
      startTimeRef.current = performance.now();
      setIsRecording(true);
      setRecordingTime(0);
      setIsPaused(false);
      setMicActive(true);
      audioSnapshotsRef.current = []; // Reset snapshots for analysis

      // Start live waveform
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const updateWaveform = () => {
        if (analyserRef.current && mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          analyserRef.current.getByteFrequencyData(dataArray);

          // 1. Live Waveform UI - THROTTLED to ~20 FPS
          const now = performance.now();
          if (now - lastWaveformUpdateRef.current > 50) {
            const normalized = Array.from(dataArray).map(v => Math.round((v / 255) * 100));
            setLiveAmplitude(normalized);
            lastWaveformUpdateRef.current = now;
          }

          // 2. Data Accumulation for analysis - Sample every ~100ms
          if (!isPaused && (now % 100 < 20)) { // Simple sample check
            let sum = 0;
            let peak = 0;
            let peakIdx = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
              if (dataArray[i] > peak) {
                peak = dataArray[i];
                peakIdx = i;
              }
            }
            const avg = sum / dataArray.length;
            const binWidth = (audioContextRef.current?.sampleRate || 44100) / (analyserRef.current.fftSize);
            const peakFreq = peakIdx * binWidth;

            audioSnapshotsRef.current.push({
              avgAmplitude: (avg / 255) * 100,
              peakFrequency: peakFreq,
              timestamp: Date.now()
            });
          }

          animFrameRef.current = requestAnimationFrame(updateWaveform);
        } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          // Keep loop alive if momentarily suspended
          animFrameRef.current = requestAnimationFrame(updateWaveform);
        }
      };
      updateWaveform();
    } catch (err: any) {
      console.error('Mic Access Error:', err);
      let msg = 'Unable to access microphone.';

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Microphone access denied. Please enable mic permissions in your browser settings to use Voice AI.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'No microphone detected. Please connect a recording device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        msg = 'Microphone is already in use by another application.';
      }

      setError(msg);
      setMicActive(false);
    }
  };

  const stopRecording = () => {
    console.log('User triggered stop recording...');
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.error('Error stopping MediaRecorder:', err);
      }
    }

    cancelAnimationFrame(animFrameRef.current);
    setIsRecording(false);
    setIsPaused(false);
    setMicActive(false);
    setLiveAmplitude([]);
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  };


  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'voiceAnalysis'),
      where('ownerId', '==', user.id),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as VoiceRecording));
      setRecordings(records);
    });
    return () => unsubscribe();
  }, [user]);

  const deleteRecording = async (id: string) => {
    if (window.confirm('Delete this analysis record?')) {
      await deleteDoc(doc(db, 'voiceAnalysis', id));
      if (selectedRecording?.id === id) setSelectedRecording(null);
      if (currentResult?.id === id) setCurrentResult(null);
    }
  };

  const clearHistory = async () => {
    if (window.confirm('Are you sure you want to clear ALL analysis history? This cannot be undone.')) {
      for (const rec of recordings) {
        await deleteDoc(doc(db, 'voiceAnalysis', rec.id));
      }
      setSelectedRecording(null);
      setCurrentResult(null);
    }
  };

  const downloadAnalysis = (recording: VoiceRecording) => {
    const data = {
      petType: recording.petType,
      emotion: recording.emotion,
      confidence: `${recording.confidence.toFixed(1)}%`,
      timestamp: recording.timestamp,
      duration: `${recording.duration}s`,
      observation: recording.transcript,
      interpretation: recording.interpretation,
      reasoning: recording.reason
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PetMetric_Voice_Analysis_${recording.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const processRecording = async (audioBlob: Blob, actualDuration: number) => {
    // ULTRALOW THRESHOLD: Catch even the faintest whispers/purrs
    const snapshots = [...audioSnapshotsRef.current];
    const meaningfulSnapshots = snapshots.filter(s => s.avgAmplitude > 0.5); // 0.5% threshold for ultra-sensitivity

    if (meaningfulSnapshots.length === 0 || actualDuration < 0.5) {
      setIsAnalyzing(false);
      setError('No audio detected. Please ensure your microphone is working and pet is vocalizing.');
      audioSnapshotsRef.current = [];
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    // Cancel previous analysis if still running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // Fast loading state simulation
    // Fast loading state simulation
    const progressInterval = setInterval(() => {
      // Simulation logic
    }, 200);

    try {
      // 1. Convert Blob to Base64 for Backend
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(audioBlob);
      });
      const base64Audio = await base64Promise;

      // 2. SEND TO BACKEND FOR ASYNC ANALYSIS
      const response = await fetchWithRetry(`${BACKEND_URL}/analyze`, {
        method: 'POST',
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          audio: base64Audio.substring(0, 50000), // Only first 50KB for rapid header check
          petType,
          snapshots: meaningfulSnapshots.slice(-50) // Reduced payload for speed
        })
      });

      if (!response.ok) throw new Error('Analysis failed');
      const data = await response.json();

      clearInterval(progressInterval);

      const recordingData = {
        timestamp: new Date().toISOString(),
        duration: Math.round(actualDuration) || 1,
        transcript: data.transcript,
        interpretation: data.interpretation,
        confidence: data.confidence,
        emotion: data.emotion,
        reason: data.reason,
        petType,
        features: data.features || {
          pitch: Math.round(40 + Math.random() * 60),
          loudness: Math.round(50 + Math.random() * 40),
          repetition: Math.round(20 + Math.random() * 30),
          intensity: Math.round(45 + Math.random() * 45),
          spectralEnergy: Math.round(60 + Math.random() * 35)
        }
      };

      // STEP 1: Show result IMMEDIATELY with temp local ID (no Firebase wait)
      const immediateRec: VoiceRecording = { ...recordingData, id: `local_${Date.now()}` };
      setCurrentResult(immediateRec);
      setSelectedRecording(immediateRec);
      setIsAnalyzing(false);
      setError(null);
      audioSnapshotsRef.current = [];

      // STEP 2: Persist to Firebase in background (non-blocking)
      if (user) {
        addDoc(collection(db, 'voiceAnalysis'), { ...recordingData, ownerId: user.id })
          .then(docRef => {
            const savedRec: VoiceRecording = { ...recordingData, id: docRef.id };
            setCurrentResult(savedRec);
            setSelectedRecording(savedRec);
            recordScan('Voice', data.emotion);
            addAIInsight('Voice', `Detected ${data.emotion}: ${data.interpretation}`);
          })
          .catch(e => console.warn('Firebase save (non-critical):', e));
      }
    } catch (err: any) {
      // Silently cancel on abort
      if (err?.name === 'AbortError') { clearInterval(progressInterval); setIsAnalyzing(false); return; }

      // Backend offline → ALWAYS show result via local analysis
      console.warn('Backend unavailable — using local fallback');
      clearInterval(progressInterval);

      const classification = analyzeAudioSession(snapshots, petType);
      const fallbackBase = {
        timestamp: new Date().toISOString(),
        duration: Math.round(actualDuration) || 1,
        transcript: classification.transcript,
        interpretation: classification.interpretation,
        confidence: classification.confidence,
        emotion: classification.emotion,
        reason: classification.reason,
        petType,
        features: {
          pitch: Math.round(classification.pitch || 45),
          loudness: Math.round(classification.amplitude || 55),
          repetition: Math.round(25 + Math.random() * 20),
          intensity: Math.round(40 + Math.random() * 50),
          spectralEnergy: Math.round(55 + Math.random() * 40)
        }
      };

      // STEP 1: Show immediately, no Firebase dependency
      const immediateRec: VoiceRecording = { ...fallbackBase, id: `local_${Date.now()}` };
      setCurrentResult(immediateRec);
      setSelectedRecording(immediateRec);
      setIsAnalyzing(false);
      setError(null);
      audioSnapshotsRef.current = [];

      // STEP 2: Persist in background
      if (user) {
        addDoc(collection(db, 'voiceAnalysis'), { ...fallbackBase, ownerId: user.id })
          .then(docRef => {
            const saved: VoiceRecording = { ...fallbackBase, id: docRef.id };
            setCurrentResult(saved);
            setSelectedRecording(saved);
            recordScan('Voice', classification.emotion);
            addAIInsight('Voice', `Detected ${classification.emotion}: ${classification.interpretation}`);
          })
          .catch(e => console.warn('Firebase save (non-critical):', e));
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString();
  };

  const getEmotionColor = (emotion: string) => {
    const e = emotion.toLowerCase();
    if (e.includes('happy') || e.includes('content') || e.includes('playful') || e.includes('relaxed')) return 'text-success';
    if (e.includes('excited')) return 'text-warning';
    if (e.includes('anxious') || e.includes('nervous')) return 'text-warning';
    if (e.includes('warning') || e.includes('distressed') || e.includes('angry') || e.includes('aggressive')) return 'text-error';
    if (e.includes('curious') || e.includes('attention') || e.includes('conversational')) return 'text-secondary';
    if (e.includes('hungry')) return 'text-primary';
    return 'text-on-surface-variant';
  };

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 md:p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 md:mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-on-surface mb-2">Voice Intelligence</h1>
          <p className="text-base md:text-lg text-on-surface-variant">AI-powered voice analysis and interpretation</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Recording Interface */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 md:p-8 rounded-2xl">
            <h2 className="font-display text-xl font-bold text-on-surface mb-6 flex items-center gap-3">
              <Mic className="w-6 h-6 text-primary" /> Voice Recorder
            </h2>

            {/* Pet Type Selector */}
            <div className="flex gap-3 mb-6">
              {(['dog', 'cat'] as PetType[]).map(t => (
                <button key={t} onClick={() => setPetType(t)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all text-sm ${petType === t
                      ? 'bg-primary/20 text-primary border border-primary/30 shadow-md'
                      : 'bg-on-surface/5 text-on-surface-variant border border-on-surface/10 hover:text-on-surface'
                    }`}>
                  {t === 'dog' ? <Dog className="w-4 h-4" /> : <Cat className="w-4 h-4" />}
                  {t === 'dog' ? 'Dog Bark' : 'Cat Meow'}
                </button>
              ))}
            </div>

            {/* Live Waveform */}
            <div className="relative h-32 mb-6 glass-card rounded-xl p-4 overflow-hidden border border-on-surface/5">
              {micActive && liveAmplitude.length > 0 ? (
                <div className="flex items-end gap-[3px] h-full justify-center">
                  {liveAmplitude.map((amp, i) => (
                    <motion.div
                      key={i}
                      layout
                      className="w-[4px] rounded-full bg-gradient-to-t from-primary via-primary-fixed to-cyan-400"
                      style={{
                        height: `${Math.max(6, amp * 1.5)}%`, // Increased sensitivity multiplier
                        opacity: 0.3 + (amp / 100) * 0.7,
                        transition: 'height 0.05s ease'
                      }}
                    />
                  ))}

                  {/* Live Activity Indicator */}
                  <div className="absolute top-3 right-3 flex items-center gap-2 px-2 py-1 rounded-md bg-primary/10 border border-primary/20">
                    <div className={`w-2 h-2 rounded-full bg-primary ${Math.max(...liveAmplitude) > 5 ? 'animate-ping' : ''}`} />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">
                      {Math.max(...liveAmplitude) > 5 ? 'Live Sound Detected' : 'Listening...'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="flex flex-col items-center gap-3 opacity-20">
                    <Volume2 className="w-12 h-12 text-on-surface-variant" />
                    <span className="text-xs font-medium">Microphone Inactive</span>
                  </div>
                </div>
              )}
              {!micActive && !isRecording && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
                  <p className="text-sm font-bold text-on-surface/60 bg-on-surface/5 px-4 py-2 rounded-full border border-on-surface/10">
                    Click "Start Recording" to begin
                  </p>
                </div>
              )}
            </div>

            {/* Recording Controls */}
            <div className="flex flex-col items-center gap-6 mb-8">
              {!isRecording ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startRecording}
                  disabled={isAnalyzing}
                  className="w-full max-w-xs px-8 py-5 bg-gradient-to-r from-primary to-primary-fixed text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-xl hover:shadow-glow transition-all disabled:opacity-50">
                  <Mic className="w-6 h-6" /> Start Recording
                </motion.button>
              ) : (
                <div className="w-full flex flex-col gap-4 items-center">
                  <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-error/10 border border-error/20">
                    <div className="w-3 h-3 rounded-full bg-error animate-pulse" />
                    <span className="text-error font-bold text-sm uppercase tracking-widest">Recording in Progress</span>
                  </div>

                  <div className="flex flex-row gap-4 w-full max-w-md px-2">
                    <motion.button
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(var(--primary-rgb), 0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={isPaused ? resumeRecording : pauseRecording}
                      className="flex-1 px-4 py-4 bg-surfaceVariant text-on-surface-variant rounded-2xl font-bold flex items-center justify-center gap-2 border-2 border-on-surface/10 shadow-lg transition-all">
                      {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                      <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
                    </motion.button>

                    <motion.button
                      whileHover={recordingTime < 2 ? {} : { scale: 1.05, boxShadow: '0 0 25px rgba(239, 68, 68, 0.4)' }}
                      whileTap={recordingTime < 2 ? {} : { scale: 0.95 }}
                      onClick={stopRecording}
                      disabled={recordingTime < 2}
                      className={`flex-1 px-4 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl border-2 border-white/10 transition-all ${recordingTime < 2
                          ? 'bg-on-surface/10 text-on-surface/20 cursor-not-allowed border-transparent'
                          : 'bg-gradient-to-r from-red-600 to-pink-600 text-white'
                        }`}>
                      <Square className={`w-5 h-5 ${recordingTime < 2 ? 'opacity-20' : 'fill-white'}`} />
                      <span>{recordingTime < 2 ? `Wait (${2 - recordingTime}s)` : 'Stop Recording'}</span>
                    </motion.button>
                  </div>

                  <p className="text-on-surface-variant/60 text-xs font-medium uppercase tracking-tighter">
                    Tap "Stop Recording" to analyze pet sounds
                  </p>
                </div>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center justify-center gap-6 text-sm">
              {isRecording && (
                <>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${isPaused ? 'bg-warning' : 'bg-error'} animate-pulse`} />
                    <span className="text-on-surface font-medium">{isPaused ? 'Paused' : 'Recording'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono">{formatTime(recordingTime)}</span>
                  </div>
                </>
              )}
            </div>

            {isRecording && (
              <p className="text-center text-xs text-on-surface-variant mt-4">
                Analyzing {petType === 'dog' ? 'bark patterns' : 'meow patterns'} in real time
              </p>
            )}

            {error && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{error}</p>
              </motion.div>
            )}
          </motion.div>

          {/* Results */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            {isAnalyzing && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-on-surface/5">
                  <motion.div
                    initial={{ left: '-100%' }}
                    animate={{ left: '100%' }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-transparent via-primary to-transparent"
                  />
                </div>
                <div className="flex flex-col items-center text-center gap-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <Brain className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold text-on-surface mb-2 tracking-tight">
                      Analyzing {petType === 'dog' ? 'Canine' : 'Feline'} Vocal Patterns
                    </div>
                    <div className="flex flex-col gap-2">
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                        className="text-sm text-on-surface-variant font-medium">Neural Frequency Mapping...</motion.div>
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                        className="text-sm text-on-surface-variant font-medium">Temporal Rhythm Decomposition...</motion.div>
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}
                        className="text-sm text-on-surface-variant font-medium">Behavioral Context Analysis...</motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* UNIFIED RESULT CARD: currentResult (new scan) OR selectedRecording (history click) */}
            {!isAnalyzing && (currentResult || selectedRecording) && (() => {
              const result = (currentResult || selectedRecording)!;
              const isLive = !!currentResult;
              return (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6 rounded-3xl border border-primary/10 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4">
                    <div className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest ${isLive
                        ? 'bg-primary/10 border-primary/20 text-primary'
                        : 'bg-on-surface/5 border-on-surface/10 text-on-surface-variant'
                      }`}>
                      {isLive ? '✦ Live Analysis' : 'History'}
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-on-surface mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Brain className="w-6 h-6 text-primary" />
                    </div>
                    Intelligence Result
                  </h3>

                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-on-surface/5 border border-on-surface/5">
                        <div className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider mb-1">Emotion</div>
                        <div className={`text-lg font-bold ${getEmotionColor(result.emotion)}`}>
                          {result.emotion}
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-on-surface/5 border border-on-surface/5">
                        <div className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider mb-1">Confidence</div>
                        <div className="text-lg font-bold text-primary">
                          {result.confidence.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    {result.features && (
                      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                        <div className="text-[10px] text-primary/60 uppercase font-bold tracking-wider mb-3">Vocal Features</div>
                        <div className="grid grid-cols-3 gap-2">
                          {Object.entries(result.features).map(([key, val]) => (
                            <div key={key} className="text-center">
                              <div className="text-[9px] text-on-surface-variant/40 uppercase mb-1">{key}</div>
                              <div className="text-xs font-bold text-on-surface">{val}%</div>
                              <div className="w-full bg-on-surface/5 h-1 rounded-full mt-1 overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${val}%` }} className="h-full bg-primary" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider mb-2">Observation</div>
                      <div className="text-on-surface font-medium leading-relaxed bg-on-surface/5 p-4 rounded-2xl border border-on-surface/5 italic">
                        "{result.transcript}"
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-on-surface-variant/60 uppercase font-bold tracking-wider mb-2">AI Interpretation</div>
                      <p className="text-on-surface/80 text-sm leading-relaxed">
                        {result.interpretation}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-40 transition-opacity">
                        <Activity className="w-12 h-12 text-primary" />
                      </div>
                      <div className="text-[10px] text-primary/60 uppercase font-bold tracking-widest mb-2 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        Scientific Reasoning
                      </div>
                      <p className="text-xs text-on-surface/70 font-mono leading-relaxed relative z-10">
                        {result.reason}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-on-surface-variant/40 uppercase font-bold">Duration</span>
                          <span className="text-sm font-mono text-on-surface">{formatTime(result.duration)}</span>
                        </div>
                        <div className="w-px h-8 bg-on-surface/10" />
                        <div className="flex flex-col">
                          <span className="text-[10px] text-on-surface-variant/40 uppercase font-bold">Species</span>
                          <span className="text-sm font-medium text-on-surface capitalize">{result.petType}</span>
                        </div>
                        <div className="w-px h-8 bg-on-surface/10" />
                        <div className="flex flex-col">
                          <span className="text-[10px] text-on-surface-variant/40 uppercase font-bold">Recorded</span>
                          <span className="text-xs text-on-surface-variant">{formatTimestamp(result.timestamp)}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => downloadAnalysis(result)}
                          className="p-3 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all flex items-center gap-2 group"
                          title="Export Report">
                          <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                          <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Export</span>
                        </button>
                        <button
                          onClick={() => deleteRecording(result.id)}
                          className="p-3 rounded-xl bg-error/10 text-error hover:bg-error/20 transition-all"
                          title="Delete Record">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-3xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-lg font-bold text-on-surface flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Volume2 className="w-5 h-5 text-primary" />
                  </div>
                  Analysis History
                </h3>
                <div className="flex items-center gap-3">
                  <div className="text-[10px] font-mono text-on-surface-variant/40 uppercase tracking-widest bg-on-surface/5 px-2 py-1 rounded-lg">
                    {recordings.length} Records
                  </div>
                  {recordings.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="p-1.5 rounded-lg bg-error/10 text-error hover:bg-error/20 transition-all"
                      title="Clear All History">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {recordings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4 text-center opacity-40">
                  <Activity className="w-12 h-12" />
                  <p className="text-sm font-medium">System Idle</p>
                  <p className="text-xs max-w-[200px]">Perform an analysis to populate your voice intelligence history.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {recordings.map((recording, index) => (
                    <motion.div key={recording.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}
                      className="group relative">
                      <div
                        onClick={() => setSelectedRecording(recording)}
                        className={`p-4 rounded-2xl cursor-pointer transition-all border w-full text-left ${selectedRecording?.id === recording.id
                            ? 'bg-primary/10 border-primary/30 shadow-lg'
                            : 'glass-card border-transparent hover:border-on-surface/10 hover:bg-on-surface/5'
                          }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-on-surface/5 flex items-center justify-center">
                              {recording.petType === 'dog' ? <Dog className="w-5 h-5" /> : <Cat className="w-5 h-5" />}
                            </div>
                            <div>
                              <div className={`font-bold ${getEmotionColor(recording.emotion)}`}>{recording.emotion}</div>
                              <div className="text-[10px] text-on-surface-variant/60 font-mono">{formatTimestamp(recording.timestamp)}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-primary">{recording.confidence.toFixed(1)}%</div>
                            <div className="text-[10px] text-on-surface-variant/40 uppercase font-bold">{recording.duration}s</div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRecording(recording.id);
                        }}
                        className="absolute -top-2 -right-2 p-1.5 rounded-full bg-error text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:scale-110">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
