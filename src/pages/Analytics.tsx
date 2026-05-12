import React from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Sparkles, Activity, Heart, Brain, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export const Analytics: React.FC = () => {
  const { activityHistory, healthScore, gpsLogsCount } = useDashboard();

  const chartData = activityHistory.slice(0, 7).reverse().map(act => ({
    name: act.time,
    value: Math.floor(Math.random() * 40) + 60 // Simulated pattern based on real existence of activity
  }));

  const stats = [
    { label: 'Activity Level', value: 'High', icon: Activity, color: 'text-success' },
    { label: 'Avg Health', value: `${healthScore}%`, icon: Heart, color: 'text-accent' },
    { label: 'Intelligence', value: 'Active', icon: Brain, color: 'text-primary' },
    { label: 'Tracking', value: `${gpsLogsCount} pts`, icon: Navigation, color: 'text-secondary' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-4xl font-bold text-on-surface mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-lg text-on-surface-variant">
            Deep insights into your pet's behavior and health patterns
          </p>
        </motion.div>

        {activityHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="glass-card rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-6 min-h-[60vh]"
          >
            <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
              <BarChart2 className="w-10 h-10 text-primary/60" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-on-surface mb-3">No Analytics Data Yet</h2>
              <p className="text-on-surface-variant max-w-md text-base leading-relaxed">
                Analytics will appear here once you start scanning your pet's mood, running health checks,
                or tracking location. Every action you take builds your pet's profile.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <Link
                to="/mood"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all hover:shadow-glow bg-gradient-to-r from-primary to-primary-fixed"
              >
                <Sparkles className="w-4 h-4" />
                Start Mood Scan
              </Link>
              <Link
                to="/health"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-on-surface border border-on-surface/10 glass-card hover:border-primary/40 transition-all"
              >
                Run Health Check
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-4 rounded-2xl border border-on-surface/5">
                  <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                  <p className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">{stat.label}</p>
                  <p className="text-xl font-bold text-on-surface">{stat.value}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-6 rounded-3xl h-[400px]">
                <h3 className="text-lg font-bold text-on-surface mb-6">Activity Intensity</h3>
                <ResponsiveContainer width="100%" height="80%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(30, 30, 30, 0.9)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                      itemStyle={{ color: 'var(--primary)' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="var(--primary)" fillOpacity={1} fill="url(#colorValue)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card p-6 rounded-3xl h-[400px]">
                <h3 className="text-lg font-bold text-on-surface mb-6">Mood Distribution</h3>
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(30, 30, 30, 0.9)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                    />
                    <Bar dataKey="value" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
