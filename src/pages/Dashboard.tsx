import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Heart,
  Brain,
  Zap,
  Target,
  Clock,
  PlusCircle,
  Sparkles,
  ShieldPlus,
  Navigation,
  Microscope,
  Stethoscope
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { PetMetricLogo } from '../components/PetMetricLogo';


export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { 
    totalScans, 
    healthScore, 
    aiInsightsCount, 
    gpsLogsCount, 
    moodScans,
    voiceAnalyses,
    activityHistory 
  } = useDashboard();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 800);
  }, []);

  const quickActions = [
    { title: 'New Scan', icon: Activity, color: 'bg-gradient-to-br from-purple-600 to-purple-500', to: '/mood' },
    { title: 'AI Analysis', icon: Brain, color: 'bg-gradient-to-br from-cyan-500 to-blue-600', to: '/voice' },
    { title: 'Health Report', icon: Heart, color: 'bg-gradient-to-br from-pink-500 to-rose-600', to: '/health' },
    { title: 'View Insights', icon: Target, color: 'bg-gradient-to-br from-amber-500 to-orange-600', to: '/insights' },
  ];

  const statsCards = [
    { title: 'Total Scans', icon: Activity, color: 'text-primary', bg: 'bg-primary/10', to: '/mood', value: totalScans, unit: '' },
    { title: 'Health Score', icon: Heart, color: 'text-accent', bg: 'bg-accent/10', to: '/health', value: healthScore, unit: '%' },
    { title: 'AI Insights', icon: Brain, color: 'text-secondary', bg: 'bg-secondary/10', to: '/insights', value: aiInsightsCount, unit: '' },
    { title: 'GPS Logs', icon: Target, color: 'text-success', bg: 'bg-success/10', to: '/tracking', value: gpsLogsCount, unit: '' },
    { title: 'Mood Scans', icon: Sparkles, color: 'text-purple-400', bg: 'bg-purple-400/10', to: '/mood', value: moodScans, unit: '' },
    { title: 'Voice Analyses', icon: Microscope, color: 'text-blue-400', bg: 'bg-blue-400/10', to: '/voice', value: voiceAnalyses, unit: '' },
    { title: 'Activity Reports', icon: ShieldPlus, color: 'text-amber-400', bg: 'bg-amber-400/10', to: '/dashboard', value: activityHistory.length, unit: '' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <PetMetricLogo size={40} />
            </div>
          </div>
          <p className="text-lg text-on-surface-variant animate-pulse font-medium">Synchronizing Pet Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-20 animate-float"
          style={{
            background: 'radial-gradient(circle, var(--primary) 0%, var(--primary-fixed) 50%, transparent 70%)',
            left: `${mousePosition.x * 0.015}px`,
            top: `${mousePosition.y * 0.015}px`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      <div className="relative z-10 p-6">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-4xl font-bold text-on-surface mb-2">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="text-lg text-on-surface-variant">
            Here's your pet's dashboard — start adding data to see insights.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {statsCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.08 }}
            >
              <Link to={card.to} className="glass-card p-6 rounded-2xl hover-lift flex flex-col gap-4 block">
                <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
                <div>
                  <p className="text-xs text-on-surface-variant uppercase tracking-widest mb-1">{card.title}</p>
                  <div className="flex items-baseline gap-1">
                    <p className="text-3xl font-bold text-on-surface">
                      {card.value > 0 ? (
                        <CountUp value={card.value} />
                      ) : '0'}
                    </p>
                    <span className="text-sm font-medium text-on-surface-variant/60">{card.unit}</span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant/40 mt-1 uppercase tracking-tighter">
                    {card.value > 0 ? 'Live Data Feed' : 'No activity yet'}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="font-display text-2xl font-bold text-on-surface mb-6 flex items-center gap-3">
            <Zap className="w-6 h-6 text-primary" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.08 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to={action.to}
                  className={`p-6 rounded-2xl text-white font-medium transition-all ${action.color} hover:shadow-glow flex flex-col items-center gap-3 block text-center`}
                >
                  <action.icon className="w-6 h-6" />
                  <span className="text-sm">{action.title}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 rounded-2xl"
        >
          <h2 className="font-display text-2xl font-bold text-on-surface mb-6 flex items-center gap-3">
            <Clock className="w-6 h-6 text-primary" />
            Recent Activity
          </h2>

          {activityHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary/60" />
              </div>
              <p className="text-on-surface-variant text-base font-medium">No activity yet</p>
              <p className="text-on-surface-variant/60 text-sm max-w-xs">
                Start a mood scan, voice analysis, or health check to see your pet's activity log here.
              </p>
              <Link
                to="/mood"
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:shadow-glow bg-gradient-to-r from-primary to-primary-fixed"
              >
                <PlusCircle className="w-4 h-4" />
                Start First Scan
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {activityHistory.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-xl glass-card hover:bg-on-surface/5 transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    activity.status === 'success' ? 'bg-success/10' :
                    activity.status === 'warning' ? 'bg-warning/10' : 'bg-primary/10'
                  }`}>
                    {activity.action.toLowerCase().includes('mood') ? <Activity className="w-5 h-5 text-success" /> :
                     activity.action.toLowerCase().includes('voice') ? <Microscope className="w-5 h-5 text-primary" /> :
                     activity.action.toLowerCase().includes('gps') ? <Navigation className="w-5 h-5 text-secondary" /> :
                     <Stethoscope className="w-5 h-5 text-accent" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-primary uppercase tracking-tighter">{activity.pet}</span>
                      <span className="text-[10px] text-on-surface-variant/40 font-mono">{activity.time}</span>
                    </div>
                    <p className="text-sm text-on-surface font-medium truncate">{activity.action}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const CountUp: React.FC<{ value: number }> = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1000;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return <>{displayValue}</>;
};
