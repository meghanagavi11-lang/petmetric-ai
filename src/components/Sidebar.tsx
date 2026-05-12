import React from 'react';
import { Home, Compass, Activity, ShieldPlus, Mic, Stethoscope, Settings, ChevronLeft, LogOut, User, BrainCircuit, Bot } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { PetMetricLogo } from './PetMetricLogo';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { openAssistant } = useAssistant();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/analytics', icon: Activity, label: 'Analytics' },
    { path: '/tracking', icon: Compass, label: 'GPS Track' },
    { path: '/insights', icon: ShieldPlus, label: 'AI Insights' },
    { path: '/voice', icon: Mic, label: 'Voice AI' },
    { path: '/health', icon: Stethoscope, label: 'Health' },
    { path: '/mood', icon: BrainCircuit, label: 'Local Mood Scan' },
  ];

  return (
    <aside className={`hidden lg:flex flex-shrink-0 sticky top-24 h-[calc(100vh-7rem)] bg-surface-glass backdrop-blur-xl border border-outline/20 rounded-3xl transition-all duration-300 z-40 ${
      collapsed ? 'w-16 md:w-20' : 'w-56 md:w-64'
    }`}>
      <div className="flex flex-col h-full w-full">
        <div className="p-4 flex items-center justify-center gap-3 border-b border-outline/20">
          <PetMetricLogo size={32} />
          {!collapsed && (
            <span className="font-display font-bold text-lg tracking-tight text-on-surface truncate">
              PetMetric
            </span>
          )}
        </div>

        <div className="px-4 py-2 flex items-center justify-center border-b border-outline/10">
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-xl hover:bg-surface-variant/50 transition-colors"
          >
            <ChevronLeft className={`w-5 h-5 text-on-surface-variant transition-transform duration-300 ${
              collapsed ? 'rotate-180' : ''
            }`} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/20 text-primary-fixed border border-primary/30 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                    : 'hover:bg-surface-variant/50 text-on-surface-variant hover:text-on-surface border border-transparent'
                }`}
              >
                <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
                  <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                {!collapsed && (
                  <span className="font-medium whitespace-nowrap text-sm">{item.label}</span>
                )}
              </Link>
            );
          })}

          {/* Ask AI */}
          <button onClick={() => openAssistant()}
            className="w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/20 mt-4">
            <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
              <Bot className="w-5 h-5" />
            </div>
            {!collapsed && <span className="font-medium whitespace-nowrap text-sm">Ask AI</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-outline/20 space-y-2">
          <Link to="/profile" className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 ${
            location.pathname === '/profile' ? 'bg-primary/20 text-primary-fixed border border-primary/30' : 'hover:bg-surface-variant/50 text-on-surface-variant hover:text-on-surface'
          }`}>
            <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
              <User className="w-5 h-5" />
            </div>
            {!collapsed && <span className="font-medium whitespace-nowrap text-sm">Profile</span>}
          </Link>
          
          <Link to="/settings" className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 ${
            location.pathname === '/settings' ? 'bg-primary/20 text-primary-fixed border border-primary/30' : 'hover:bg-surface-variant/50 text-on-surface-variant hover:text-on-surface'
          }`}>
            <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
              <Settings className="w-5 h-5" />
            </div>
            {!collapsed && <span className="font-medium whitespace-nowrap text-sm">Settings</span>}
          </Link>

          <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-on-error/20 text-on-error hover:text-red-400 transition-all duration-200">
            <div className="flex-shrink-0 flex items-center justify-center w-6 h-6">
              <LogOut className="w-5 h-5" />
            </div>
            {!collapsed && <span className="font-medium whitespace-nowrap text-sm">Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};
