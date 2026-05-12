import React from 'react';
import { Home, Activity, Compass, Mic, Brain } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/health', icon: Activity, label: 'Vitals' },
    { path: '/tracking', icon: Compass, label: 'Track' },
    { path: '/voice', icon: Mic, label: 'Voice' },
    { path: '/mood', icon: Brain, label: 'Local Scan' },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 w-full z-50 glass-panel border-t border-outline/20 rounded-t-3xl pb-safe">
      <div className="flex justify-around items-center h-20 px-6">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          const isCenter = index === 2; // Make Track button center
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 transition-all duration-300 ${
                isActive 
                  ? 'text-primary scale-110' 
                  : 'text-on-surface-variant hover:text-on-surface hover:scale-105'
              } ${isCenter ? 'relative -top-4' : ''}`}
            >
              <div className={`flex items-center justify-center ${
                isCenter 
                  ? 'w-14 h-14 rounded-full bg-primary shadow-glow-primary text-white border-4 border-background' 
                  : 'w-6 h-6'
              }`}>
                <item.icon className={`${isCenter ? 'w-6 h-6' : 'w-6 h-6'}`} />
              </div>
              <span className={`text-[10px] font-medium uppercase tracking-wider ${
                isCenter ? 'mt-1' : ''
              }`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
