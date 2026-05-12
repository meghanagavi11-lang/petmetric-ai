import React, { useState, useEffect } from 'react';

interface MetricCard {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: string;
  color: 'primary' | 'secondary' | 'accent' | 'success';
}

export const FeatureGrid: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [isScanning, setIsScanning] = useState(false);
  const [moodScore, setMoodScore] = useState(87);
  const [scanHistory, setScanHistory] = useState<Array<{time: string, score: number, mood: string}>>([]);
  const [heartRateData, setHeartRateData] = useState(112);
  const [activityLevel, setActivityLevel] = useState(78);

  const activityData = [
    { label: 'Mon', value: 65, color: '#7c3aed' },
    { label: 'Tue', value: 78, color: '#7c3aed' },
    { label: 'Wed', value: 82, color: '#7c3aed' },
    { label: 'Thu', value: 71, color: '#7c3aed' },
    { label: 'Fri', value: 89, color: '#7c3aed' },
    { label: 'Sat', value: 93, color: '#7c3aed' },
    { label: 'Sun', value: 87, color: '#7c3aed' },
  ];

  const metrics: MetricCard[] = [
    {
      title: 'Heart Rate',
      value: `${heartRateData} BPM`,
      change: '+2%',
      trend: 'neutral',
      icon: 'favorite',
      color: 'primary'
    },
    {
      title: 'Activity Level',
      value: `${activityLevel}%`,
      change: '+12%',
      trend: 'up',
      icon: 'directions_run',
      color: 'success'
    },
    {
      title: 'Sleep Quality',
      value: '92%',
      change: '+5%',
      trend: 'up',
      icon: 'bedtime',
      color: 'secondary'
    },
    {
      title: 'Calories Burned',
      value: '1,847',
      change: '+8%',
      trend: 'up',
      icon: 'local_fire_department',
      color: 'accent'
    }
  ];

  const aiInsights = [
    {
      type: 'behavior',
      title: 'Behavior Pattern Detected',
      description: 'Increased activity during evening hours suggests optimal playtime between 6-8 PM.',
      priority: 'medium'
    },
    {
      type: 'health',
      title: 'Health Alert',
      description: 'Slight elevation in resting heart rate. Consider vet checkup if persists.',
      priority: 'high'
    },
    {
      type: 'mood',
      title: 'Mood Analysis',
      description: 'Overall mood stability improved by 15% this week. Excellent social engagement.',
      priority: 'low'
    }
  ];

  const getMoodEmoji = (score: number) => {
    if (score > 80) return 'sentiment_very_satisfied';
    if (score > 60) return 'sentiment_satisfied';
    return 'sentiment_neutral';
  };

  useEffect(() => {
    if (isScanning) {
      const interval = setInterval(() => {
        setMoodScore(prev => {
          const newValue = prev + Math.random() * 10 - 5;
          return Math.max(0, Math.min(100, newValue));
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  useEffect(() => {
    const dataInterval = setInterval(() => {
      setHeartRateData(prev => {
        const change = Math.random() * 10 - 5;
        return Math.max(60, Math.min(160, Math.round(prev + change)));
      });
      setActivityLevel(prev => {
        const change = Math.random() * 6 - 3;
        return Math.max(0, Math.min(100, Math.round(prev + change)));
      });
    }, 5000);

    return () => clearInterval(dataInterval);
  }, []);

  const handleMoodScan = () => {
    setIsScanning(true);
    
    setTimeout(() => {
      const finalScore = Math.floor(Math.random() * 30 + 70);
      setMoodScore(finalScore);
      setIsScanning(false);
      
      const now = new Date();
      const timeString = now.toLocaleTimeString();
      let mood = 'Calm';
      if (finalScore > 85) mood = 'Very Happy';
      else if (finalScore > 70) mood = 'Happy';
      else if (finalScore > 50) mood = 'Content';
      else mood = 'Anxious';
      
      setScanHistory(prev => [
        { time: timeString, score: finalScore, mood },
        ...prev.slice(0, 4) // Keep only last 5 scans
      ]);
    }, 3000);
  };

  return (
    <section className="section-padding">
      <div className="container-premium">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-12">
          <div>
            <h2 className="font-display text-4xl font-bold text-textPrimary mb-4">
              AI Analytics Dashboard
            </h2>
            <p className="text-lg text-textSecondary max-w-2xl">
              Real-time insights and comprehensive health monitoring powered by advanced neural networks.
            </p>
          </div>
          <div className="flex gap-2 mt-6 lg:mt-0">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setSelectedTimeRange(range)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedTimeRange === range
                    ? 'bg-gradient-primary text-white shadow-glow'
                    : 'glass-card text-textSecondary hover:text-textPrimary'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, index) => (
            <div key={index} className="metric-card card-interactive animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-${metric.color}/10 flex items-center justify-center`}>
                  <span className={`material-symbols-outlined text-${metric.color} text-xl`}>
                    {metric.icon}
                  </span>
                </div>
                {metric.trend && (
                  <div className={`flex items-center gap-1 text-sm ${
                    metric.trend === 'up' ? 'text-success' : 
                    metric.trend === 'down' ? 'text-error' : 'text-textMuted'
                  }`}>
                    <span className="material-symbols-outlined text-sm">
                      {metric.trend === 'up' ? 'trending_up' : metric.trend === 'down' ? 'trending_down' : 'trending_flat'}
                    </span>
                    {metric.change}
                  </div>
                )}
              </div>
              <div className="metric-value">{metric.value}</div>
              <div className="metric-label">{metric.title}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-card p-8 rounded-3xl card-interactive">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-textPrimary mb-2">AI Mood Scanner</h3>
                <p className="text-textSecondary">Real-time emotional state analysis</p>
              </div>
              <button
                onClick={handleMoodScan}
                disabled={isScanning}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  isScanning 
                    ? 'bg-surfaceElevated text-textMuted cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                {isScanning ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin-slow"></div>
                    Scanning...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined">visibility</span>
                    Scan Mood
                  </div>
                )}
              </button>
            </div>

            <div className="text-center py-8">
              <div className="relative inline-block">
                <div className="text-6xl font-bold text-gradient mb-2">
                  {Math.round(moodScore)}%
                </div>
                <div className="w-32 h-32 mx-auto relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-surfaceElevated"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="url(#gradient)"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - moodScore / 100)}`}
                      className="transition-all duration-1000"
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-primary">
                      {getMoodEmoji(moodScore)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {scanHistory.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-textPrimary mb-3">Recent Scans</h4>
                <div className="space-y-2">
                  {scanHistory.map((scan, index) => (
                    <div key={index} className="flex items-center justify-between text-xs p-2 rounded-lg glass-card">
                      <span className="text-textMuted">{scan.time}</span>
                      <span className="font-medium text-textPrimary">{scan.score}%</span>
                      <span className={`px-2 py-1 rounded-full ${
                        scan.mood === 'Very Happy' ? 'bg-success/20 text-success' :
                        scan.mood === 'Happy' ? 'bg-primary/20 text-primary' :
                        scan.mood === 'Content' ? 'bg-secondary/20 text-secondary' :
                        'bg-error/20 text-error'
                      }`}>
                        {scan.mood}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 mt-6">
              {[
                { emotion: 'Happy', score: 92, color: 'success' },
                { emotion: 'Playful', score: 87, color: 'primary' },
                { emotion: 'Calm', score: 78, color: 'secondary' },
              ].map((state, index) => (
                <div key={index} className="text-center p-4 rounded-xl glass-card">
                  <div className={`text-sm font-medium text-${state.color} mb-1`}>
                    {state.emotion}
                  </div>
                  <div className="text-2xl font-bold text-textPrimary">
                    {state.score}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl">
            <h3 className="font-display text-xl font-bold text-textPrimary mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">psychology</span>
              AI Insights
            </h3>
            <div className="space-y-4">
              {aiInsights.map((insight, index) => (
                <div key={index} className="p-4 rounded-xl border border-glassBorder hover:border-glowPrimary transition-all cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      insight.priority === 'high' ? 'bg-error' :
                      insight.priority === 'medium' ? 'bg-warning' : 'bg-success'
                    }`}></div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-textPrimary mb-1">
                        {insight.title}
                      </h4>
                      <p className="text-sm text-textSecondary leading-relaxed">
                        {insight.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          insight.type === 'health' ? 'bg-error/20 text-error' :
                          insight.type === 'behavior' ? 'bg-primary/20 text-primary' :
                          'bg-secondary/20 text-secondary'
                        }`}>
                          {insight.type}
                        </span>
                        <span className="text-xs text-textMuted">
                          {insight.priority === 'high' ? 'High Priority' :
                           insight.priority === 'medium' ? 'Medium' : 'Low'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 glass-card p-8 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-bold text-textPrimary">Weekly Activity</h3>
            <span className="text-sm text-textSecondary">Average: 78%</span>
          </div>
          <div className="flex items-end justify-between h-32 gap-4">
            {activityData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full chart-bar transition-all duration-300 hover:opacity-80 cursor-pointer"
                  style={{ 
                    height: `${data.value}%`,
                    backgroundColor: data.color 
                  }}
                ></div>
                <span className="text-xs text-textMuted font-medium">
                  {data.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
