import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';

export const Insights: React.FC = () => {
  const { insightsHistory } = useDashboard();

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
            AI Insights
          </h1>
          <p className="text-lg text-on-surface-variant">
            Intelligent recommendations powered by your pet's data
          </p>
        </motion.div>

        {insightsHistory.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="glass-card rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-6 min-h-[60vh]"
          >
            <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
              <Brain className="w-10 h-10 text-primary/60" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-on-surface mb-3">No Insights Generated Yet</h2>
              <p className="text-on-surface-variant max-w-md text-base leading-relaxed">
                AI insights are generated automatically based on your pet's mood scans, health data,
                voice recordings, and GPS activity. The more data you collect, the smarter the insights become.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <Link
                to="/voice"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all hover:shadow-glow bg-gradient-to-r from-primary to-primary-fixed"
              >
                <Sparkles className="w-4 h-4" />
                Try Voice Analysis
              </Link>
              <Link
                to="/mood"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-on-surface border border-on-surface/10 glass-card hover:border-primary/40 transition-all"
              >
                Run Mood Scan
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {insightsHistory.map((insight, index) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 rounded-3xl border border-on-surface/10 hover:border-primary/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    insight.category === 'Mood' ? 'bg-success/10 text-success' :
                    insight.category === 'Voice' ? 'bg-primary/10 text-primary' :
                    insight.category === 'Health' ? 'bg-accent/10 text-accent' :
                    'bg-secondary/10 text-secondary'
                  }`}>
                    {insight.category}
                  </div>
                  <span className="text-[10px] text-on-surface-variant/40 font-mono">
                    {new Date(insight.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-on-surface text-base leading-relaxed">
                  {insight.content}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
