import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAssistant } from '../context/AssistantContext';

import { ThemeToggle } from './ThemeToggle';
import { PetMetricLogo } from './PetMetricLogo';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const { openAssistant } = useAssistant();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'py-3' : 'py-5'}`}
    >
      <div className="max-w-[1440px] mx-auto px-6">
        <div className={`glass-panel rounded-full flex justify-between items-center px-5 py-2.5 transition-all duration-300 ${
          scrolled ? 'shadow-[0_0_30px_rgba(124,58,237,0.15)]' : ''
        }`}>

          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <PetMetricLogo size={32} />
            <span className="font-bold text-lg tracking-tight text-on-surface select-none">
              PetMetric<span className="text-primary">.ai</span>
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            
            {/* Ask AI Button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openAssistant()}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white transition-all flex-shrink-0 bg-gradient-to-r from-primary to-primary-fixed shadow-glow-primary"
            >
              <div className="w-5 h-5 flex items-center justify-center">
                <Sparkles className="w-full h-full text-white" />
              </div>
              <span>Ask AI</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};
