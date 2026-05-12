import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Bell, 
  Shield, 
  Moon, 
  Sun,
  Globe,
  Lock,
  Smartphone,
  LogOut,
  ChevronRight,
  CreditCard
} from 'lucide-react';

interface SettingsSection {
  id: string;
  title: string;
  items: SettingsItem[];
}

interface SettingsItem {
  id: string;
  label: string;
  description?: string;
  type: 'toggle' | 'select' | 'button' | 'link';
  icon: React.ReactNode;
  value?: any;
  options?: string[];
  action?: () => void;
  danger?: boolean;
}

export const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    insights: true,
    health: true
  });
  const [privacy, setPrivacy] = useState({
    dataSharing: false,
    analytics: true,
    location: true
  });
  const [language, setLanguage] = useState('English');
  const [timezone, setTimezone] = useState('UTC-5');

  const settingsSections: SettingsSection[] = [
    {
      id: 'account',
      title: 'Account Settings',
      items: [
        {
          id: 'profile',
          label: 'Profile Information',
          description: 'Update your personal information and pet details',
          type: 'link',
          icon: <User className="w-5 h-5" />,
          action: () => navigate('/profile')
        },
        {
          id: 'security',
          label: 'Security',
          description: 'Password, two-factor authentication, and login preferences',
          type: 'link',
          icon: <Lock className="w-5 h-5" />,
          action: () => {
            // Navigate to security settings
            console.log('Navigate to security');
          }
        }
      ]
    },
    {
      id: 'preferences',
      title: 'Preferences',
      items: [
        {
          id: 'darkMode',
          label: 'Dark Mode',
          description: 'Toggle dark/light theme',
          type: 'toggle',
          icon: theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />,
          value: theme === 'dark',
          action: toggleTheme
        },
        {
          id: 'language',
          label: 'Language',
          description: 'Choose your preferred language',
          type: 'select',
          icon: <Globe className="w-5 h-5" />,
          value: language,
          options: ['English', 'Spanish', 'French', 'German', 'Japanese']
        },
        {
          id: 'timezone',
          label: 'Timezone',
          description: 'Set your local timezone',
          type: 'select',
          icon: <Smartphone className="w-5 h-5" />,
          value: timezone,
          options: ['UTC-8', 'UTC-5', 'UTC+0', 'UTC+1', 'UTC+8']
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      items: [
        {
          id: 'emailNotifications',
          label: 'Email Notifications',
          description: 'Receive updates and alerts via email',
          type: 'toggle',
          icon: <Bell className="w-5 h-5" />,
          value: notifications.email,
          action: () => setNotifications(prev => ({ ...prev, email: !prev.email }))
        },
        {
          id: 'pushNotifications',
          label: 'Push Notifications',
          description: 'Get real-time alerts on your device',
          type: 'toggle',
          icon: <Smartphone className="w-5 h-5" />,
          value: notifications.push,
          action: () => setNotifications(prev => ({ ...prev, push: !prev.push }))
        },
        {
          id: 'insightsNotifications',
          label: 'AI Insights',
          description: 'Notifications for new AI insights and recommendations',
          type: 'toggle',
          icon: <Bell className="w-5 h-5" />,
          value: notifications.insights,
          action: () => setNotifications(prev => ({ ...prev, insights: !prev.insights }))
        },
        {
          id: 'healthNotifications',
          label: 'Health Alerts',
          description: 'Critical health and safety notifications',
          type: 'toggle',
          icon: <Shield className="w-5 h-5" />,
          value: notifications.health,
          action: () => setNotifications(prev => ({ ...prev, health: !prev.health }))
        }
      ]
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      items: [
        {
          id: 'dataSharing',
          label: 'Data Sharing',
          description: 'Share anonymized data to improve AI models',
          type: 'toggle',
          icon: <Shield className="w-5 h-5" />,
          value: privacy.dataSharing,
          action: () => setPrivacy(prev => ({ ...prev, dataSharing: !prev.dataSharing }))
        },
        {
          id: 'analytics',
          label: 'Usage Analytics',
          description: 'Help us improve with usage statistics',
          type: 'toggle',
          icon: <Shield className="w-5 h-5" />,
          value: privacy.analytics,
          action: () => setPrivacy(prev => ({ ...prev, analytics: !prev.analytics }))
        },
        {
          id: 'location',
          label: 'Location Services',
          description: 'Allow GPS tracking for safety features',
          type: 'toggle',
          icon: <Globe className="w-5 h-5" />,
          value: privacy.location,
          action: () => setPrivacy(prev => ({ ...prev, location: !prev.location }))
        }
      ]
    },
    {
      id: 'billing',
      title: 'Subscription',
      items: [
        {
          id: 'subscription',
          label: 'PetMetric Pro',
          description: 'Active subscription with full features',
          type: 'button',
          icon: <CreditCard className="w-5 h-5" />,
          action: () => {
            // Manage subscription
            console.log('Manage subscription');
          }
        }
      ]
    },
    {
      id: 'danger',
      title: 'Account Actions',
      items: [
        {
          id: 'logout',
          label: 'Sign Out',
          description: 'Sign out of your account',
          type: 'button',
          icon: <LogOut className="w-5 h-5" />,
          danger: true,
          action: handleLogout
        }
      ]
    }
  ];

  const renderSettingsItem = (item: SettingsItem) => {
    switch (item.type) {
      case 'toggle':
        return (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-primary">
                {item.icon}
              </div>
              <div>
                <div className="font-medium text-on-surface">
                  {item.label}
                </div>
                {item.description && (
                  <div className="text-sm text-on-surface-variant">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={item.action}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                item.value ? 'bg-primary' : 'bg-on-surface/10'
              }`}
            >
              <motion.div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-colors ${
                  item.value ? 'left-7' : 'left-1'
                }`}
                layout
              />
            </motion.button>
          </div>
        );

      case 'select':
        return (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-primary">
                {item.icon}
              </div>
              <div>
                <div className="font-medium text-on-surface">
                  {item.label}
                </div>
                {item.description && (
                  <div className="text-sm text-on-surface-variant">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
            <select
              value={item.value}
              onChange={(e) => {
                if (item.id === 'language') setLanguage(e.target.value);
                if (item.id === 'timezone') setTimezone(e.target.value);
              }}
              className="px-3 py-2 rounded-lg bg-on-surface/5 text-on-surface border border-on-surface/10 focus:outline-none focus:border-primary"
            >
              {item.options?.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case 'button':
        return (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={item.action}
            className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${
              item.danger 
                ? 'bg-error/10 border border-error/30 hover:bg-error/20' 
                : item.id === 'subscription'
                ? 'bg-primary/10 border border-primary/30 hover:bg-primary/20'
                : 'glass-card hover:bg-on-surface/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={item.danger ? 'text-error' : item.id === 'subscription' ? 'text-primary' : 'text-primary'}>
                {item.icon}
              </div>
              <div className="text-left">
                <div className={`font-medium ${item.danger ? 'text-error' : item.id === 'subscription' ? 'text-primary' : 'text-on-surface'}`}>
                  {item.label}
                </div>
                {item.description && (
                  <div className="text-sm text-on-surface-variant">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className={`w-5 h-5 ${item.danger ? 'text-error' : item.id === 'subscription' ? 'text-primary' : 'text-on-surface-variant'}`} />
          </motion.button>
        );

      case 'link':
        return (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={item.action}
            className="w-full flex items-center justify-between p-4 rounded-xl glass-card hover:bg-on-surface/5 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="text-primary">
                {item.icon}
              </div>
              <div className="text-left">
                <div className="font-medium text-on-surface">
                  {item.label}
                </div>
                {item.description && (
                  <div className="text-sm text-on-surface-variant">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant" />
          </motion.button>
        );

      default:
        return null;
    }
  };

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
            Settings
          </h1>
          <p className="text-lg text-on-surface-variant">
            Manage your account preferences and privacy settings
          </p>
        </motion.div>

        {/* User Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-6 rounded-2xl mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-primary-fixed flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-xl font-bold text-on-surface">
                {user?.name || 'John Doe'}
              </div>
              <div className="text-on-surface-variant">
                {user?.email || 'john.doe@example.com'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Settings Sections */}
        <div className="space-y-8">
          {settingsSections.map((section, sectionIndex) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIndex * 0.1 }}
              className="glass-card p-6 rounded-2xl"
            >
              <h2 className="font-display text-xl font-bold text-on-surface mb-6">
                {section.title}
              </h2>
              
              <div className="space-y-4">
                {section.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: sectionIndex * 0.1 + itemIndex * 0.05 }}
                  >
                    {renderSettingsItem(item)}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
