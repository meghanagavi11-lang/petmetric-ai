import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AssistantProvider } from './context/AssistantContext';
import { MainLayout } from './layouts/MainLayout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Tracking } from './pages/Tracking';
import { MoodScanner } from './pages/MoodScanner';
import { VoiceIntelligence } from './pages/VoiceIntelligence';
import { Analytics } from './pages/Analytics';
import { Insights } from './pages/Insights';
import { Health } from './pages/Health';
import { Settings } from './pages/Settings';
import { Profile } from './pages/Profile';
import { HospitalProvider } from './context/HospitalContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';
import { BackendProvider } from './context/BackendContext';

class GlobalErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Global crash caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 text-white font-sans">
          <div className="max-w-md w-full bg-[#111] border border-red-500/30 rounded-3xl p-8 shadow-2xl">
            <h1 className="text-2xl font-bold text-red-500 mb-4 flex items-center gap-2">
              ⚠️ Application Crash
            </h1>
            <p className="text-gray-400 mb-6 leading-relaxed">
              PetMetric encountered a critical error. We've logged the incident and are working on a fix.
            </p>
            <div className="bg-black/50 rounded-xl p-4 mb-6 border border-white/5 overflow-auto max-h-40">
              <code className="text-xs text-red-400 block font-mono">
                {this.state.error?.message || "Unknown error"}
              </code>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl transition-all shadow-[0_0_30px_rgba(239,68,68,0.2)]"
            >
              Restart Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/tracking" element={<Tracking />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/voice" element={<VoiceIntelligence />} />
        <Route path="/health" element={<Health />} />
        <Route path="/mood" element={<MoodScanner />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <GlobalErrorBoundary>
      <ThemeProvider>
        <BackendProvider>
          <AuthProvider>
            <DashboardProvider>
              <HospitalProvider>
                <AssistantProvider>
                  <Router>
                    <AppRoutes />
                  </Router>
                </AssistantProvider>
              </HospitalProvider>
            </DashboardProvider>
          </AuthProvider>
        </BackendProvider>
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}
