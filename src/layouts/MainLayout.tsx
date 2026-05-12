import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { BottomNav } from '../components/BottomNav';
import { AIAssistant } from '../components/AIAssistant';
import { useHospitals } from '../context/HospitalContext';
import { useEffect } from 'react';

export const MainLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { prefetchData } = useHospitals();

  useEffect(() => {
    prefetchData();
  }, [prefetchData]);

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <Navbar />
      
      <div className="flex-1 flex w-full max-w-[1440px] mx-auto px-6 relative gap-0 lg:gap-8">
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        
        {/* Main Content Area */}
        <main className="flex-1 pt-24 pb-24 lg:pb-0 min-h-screen w-full overflow-x-hidden relative">
          <div className="py-6 w-full">
            <Outlet />
          </div>
        </main>
      </div>
      
      <BottomNav />
      <AIAssistant />
    </div>
  );
};
