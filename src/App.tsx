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

import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';

export default function App() {
  return (
    <ThemeProvider>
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
    </ThemeProvider>
  );
}
