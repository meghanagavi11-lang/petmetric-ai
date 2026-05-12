import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import FloatingLines from '../components/FloatingLines';
import { PetMetricLogo } from '../components/PetMetricLogo';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(async () => {
      const success = await login(email, password);
      if(success) {
        navigate('/dashboard');
      } else {
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden"
    >
      {/* FloatingLines animated background */}
      <div className="absolute inset-0">
        <FloatingLines
          enabledWaves={['top', 'middle', 'bottom']}
          lineCount={8}
          lineDistance={8}
          bendRadius={8}
          bendStrength={-2}
          interactive
          parallax
          animationSpeed={1}
        />
        <div className="absolute inset-0 bg-gradient-radial from-transparent to-background/70 pointer-events-none" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-16 h-16 rounded-2xl bg-on-surface/5 flex items-center justify-center border border-on-surface/10 mb-6 overflow-hidden shadow-[0_0_30px_rgba(var(--primary-rgb),0.15)]"
          >
            <PetMetricLogo size={48} />
          </motion.div>
          <h1 className="text-2xl font-bold text-on-surface">Welcome to PetMetric</h1>
          <p className="text-on-surface-variant text-sm mt-2">Enter your credentials to access the hub</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-on-surface-variant ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/50" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-variant/50 border border-outline/30 rounded-xl py-3 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="Enter your email address"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs font-medium text-on-surface-variant">Password</label>
              <a href="#" className="text-xs text-primary hover:text-primary-fixed transition-colors">Forgot password?</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/50" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-variant/50 border border-outline/30 rounded-xl py-3 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 ml-1 pt-2">
            <input type="checkbox" id="remember" className="rounded bg-surface-variant border-outline text-primary focus:ring-primary/50" />
            <label htmlFor="remember" className="text-xs text-on-surface-variant">Remember me for 30 days</label>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-primary-fixed transition-all flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(139,92,246,0.2)] disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                Initialize Session <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-on-surface-variant mt-8">
          Don't have an account? <Link to="/register" className="text-primary font-medium hover:text-primary-fixed transition-colors">Register here</Link>
        </p>
      </motion.div>
    </div>
  );
};
