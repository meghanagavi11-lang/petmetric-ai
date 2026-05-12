import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, Sparkles, BrainCircuit, ChevronRight } from 'lucide-react';
import { Footer } from '../components/Footer';
import { ThemeToggle } from '../components/ThemeToggle';
import FloatingLines from '../components/FloatingLines';
import { PetMetricLogo } from '../components/PetMetricLogo';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Navbar */}
      <nav className="w-full px-6 py-6 absolute top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <PetMetricLogo size={32} />
            <span className="font-display text-2xl font-bold tracking-tight text-on-surface select-none">
              PetMetric<span className="text-primary">.ai</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button 
              onClick={() => navigate('/login')}
              className="px-6 py-2 rounded-full glass-card hover:bg-surface-variant/50 text-on-surface font-medium transition-all duration-300 border border-outline/30"
            >
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* FloatingLines Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <FloatingLines 
          enabledWaves={["top","middle","bottom"]}
          lineCount={8}
          lineDistance={8}
          bendRadius={8}
          bendStrength={-2}
          interactive
          parallax={true}
          animationSpeed={1}
        />
        {/* Theme-aware vignette layer over lines */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80 pointer-events-none" />
      </div>

      {/* Hero Section */}
      <main className="flex-grow flex items-center justify-center relative z-10 px-6 pt-32 pb-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-8 text-center lg:text-left flex flex-col items-center lg:items-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="w-24 h-24 mb-6 rounded-[2rem] bg-on-surface/5 flex items-center justify-center border border-on-surface/10 overflow-hidden shadow-[0_0_50px_rgba(var(--primary-rgb),0.15)] backdrop-blur-md"
            >
              <PetMetricLogo size={64} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-primary/20 text-primary-fixed text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" />
              <span>The Next Generation of Pet Care</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-display font-bold leading-tight text-on-surface"
            >
              Understand Your <br />
              <span className="text-gradient">Pet Better.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-on-surface-variant max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Unlock the emotional and physical well-being of your companion with advanced AI biometrics. 
              <span className="text-gradient font-semibold"> Because true connection doesn't need words.</span>
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex flex-wrap gap-3 justify-center lg:justify-start pt-2"
            >
              <span className="px-3 py-1 rounded-full glass-card text-xs font-medium text-on-surface-variant">
                🧠 Neural Analysis
              </span>
              <span className="px-3 py-1 rounded-full glass-card text-xs font-medium text-on-surface-variant">
                💓 Local Device Scan
              </span>
              <span className="px-3 py-1 rounded-full glass-card text-xs font-medium text-on-surface-variant">
                🎯 Predictive Insights
              </span>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4"
            >
              <button 
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-primary text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(139,92,246,0.3)] group"
              >
                Get Started
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center gap-2 text-on-surface-variant px-4 py-2">
                <Heart className="w-4 h-4 text-accent" fill="currentColor" />
                <span className="text-sm font-medium">Loved by 50k+ Pets</span>
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="w-full aspect-square max-w-[600px] mx-auto relative"
          >
            <div className="absolute inset-0 rounded-[3rem] overflow-hidden glass-card p-2 border-outline/30 z-10">
              <div className="w-full h-full rounded-[2.5rem] overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1544568100-847a948585b9?auto=format&fit=crop&w=1200&q=80" 
                  alt="Happy dog looking at owner" 
                  className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-[3s]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
              </div>
            </div>

            <motion.div 
              animate={{ y: [15, -15, 15] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-8 bottom-20 glass-panel p-4 rounded-2xl z-20 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-accent-fixed" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase font-medium">AI Analysis</p>
                <p className="text-lg font-bold text-on-surface">Active</p>
              </div>
            </motion.div>

            {/* Second Pet Illustration */}
            <motion.div 
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 -right-4 w-24 h-24 rounded-2xl overflow-hidden glass-card border-outline/30"
            >
              <img 
                src="https://images.unsplash.com/photo-1514888282590-3c1a9e7621ee?auto=format&fit=crop&w=200&q=80" 
                alt="Cat looking curious" 
                className="w-full h-full object-cover"
              />
            </motion.div>
          </motion.div>

        </div>
      </main>
      <Footer />
    </div>
  );
};
