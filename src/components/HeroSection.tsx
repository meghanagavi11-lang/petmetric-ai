import React, { useState, useEffect } from 'react';

export const HeroSection: React.FC = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0">
        {/* Gradient Orbs */}
        <div 
          className="absolute w-[800px] h-[800px] rounded-full blur-[120px] opacity-30 animate-float"
          style={{
            background: 'radial-gradient(circle, #7c3aed 0%, #8b5cf6 50%, transparent 70%)',
            left: `${mousePosition.x * 0.02}px`,
            top: `${mousePosition.y * 0.02}px`,
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div 
          className="absolute w-[600px] h-[600px] rounded-full blur-[100px] opacity-20 animate-float"
          style={{
            background: 'radial-gradient(circle, #06b6d4 0%, #22d3ee 50%, transparent 70%)',
            right: `${mousePosition.x * -0.01}px`,
            top: '20%',
            transform: 'translate(50%, -50%)',
            animationDelay: '2s',
          }}
        />
        <div 
          className="absolute w-[400px] h-[400px] rounded-full blur-[80px] opacity-15 animate-float"
          style={{
            background: 'radial-gradient(circle, #f59e0b 0%, #fbbf24 50%, transparent 70%)',
            left: '10%',
            bottom: '20%',
            transform: 'translate(-50%, 50%)',
            animationDelay: '4s',
          }}
        />

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\\"40\\" height=\\"40\\" xmlns=\\"http://www.w3.org/2000/svg\\"%3E%3Cdefs%3E%3Cpattern id=\\"grid\\" width=\\"40\\" height=\\"40\\" patternUnits=\\"userSpaceOnUse\\"%3E%3Cpath d=\\"M 40 0 L 0 0 0 40\\" fill=\\"none\\" stroke=\\"rgba(124, 58, 237, 0.1)\\" stroke-width=\\"1\\"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\\"100%25\\" height=\\"100%25\\" fill=\\"url(%23grid)\\" /%3E%3C/svg%3E")'
        }}></div>
      </div>

      <div className="relative z-10 container-premium">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left space-y-8 animate-fade-in">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-glowPrimary bg-glass backdrop-blur-sm shimmer-border">
              <span className="material-symbols-outlined text-sm text-primary">auto_awesome</span>
              <span className="text-sm font-medium text-gradient">AI-DRIVEN PET COGNITION IS HERE</span>
            </div>

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="font-display text-6xl lg:text-8xl font-bold text-textPrimary leading-tight">
                Understand Your
                <br />
                <span className="block text-gradient">Pet Better</span>
              </h1>
              <p className="text-lg lg:text-xl text-textSecondary max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Harness the power of Silicon Valley noir technology to decode the biometric and emotional signals of your companions. 
                Precise, data-driven, and visionary pet care.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button className="btn-primary group relative overflow-hidden">
                <span className="relative z-10 flex items-center gap-2">
                  Start Tracking
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primaryLight to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
              <button className="btn-secondary">
                Open Dashboard
                <span className="material-symbols-outlined ml-2">dashboard</span>
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-gradient">98%</div>
                <div className="text-sm text-textMuted">Accuracy Rate</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-gradient">24/7</div>
                <div className="text-sm text-textMuted">Monitoring</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-gradient">50K+</div>
                <div className="text-sm text-textMuted">Pet Parents</div>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="relative flex justify-center lg:justify-end animate-scale-in">
            <div className="relative w-full max-w-lg aspect-square">
              {/* Main Pet Visual */}
              <div className="absolute inset-0 rounded-3xl overflow-hidden glass-card shadow-premium animate-float">
                <img 
                  className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-all duration-700 transform hover:scale-105" 
                  alt="Cinematic portrait of a majestic dog" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPACl3F6lRl2sP81ibio7bQnKn39Obx-i5EZCtIATd81doiBcGcoUVaikidCiV792ceF5Qz6GyRAPkbEUp2SAlWsQ5BkCa7OU_UUGLdyc4YozBkexDam4IQw2j3MGftYmM2mMopfwiYj83-KhIurUOIIJbDiPw0LrB5JJA-hgFeI_HK-1IbipOLDuAXGOsFNec4fSfMzYkA9qZ_U2Xod9G0FIv3WxZurCHeoK5CnDwylmma5m3eqUo3YQZ1pMIy47YlrGiXxT2jBU"
                />
              </div>

              {/* Floating Cards */}
              <div className="absolute -top-8 -right-8 glass-card p-4 rounded-2xl shadow-premium animate-float" style={{ animationDelay: '1s' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-primary/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary">cognition</span>
                  </div>
                  <div>
                    <p className="text-xs text-textMuted">Cognition</p>
                    <p className="text-xl font-bold text-gradient">98%</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-surfaceElevated rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-gradient-primary rounded-full animate-pulse-slow"></div>
                </div>
              </div>

              <div className="absolute -bottom-8 -left-8 glass-card p-4 rounded-2xl shadow-premium animate-float" style={{ animationDelay: '2s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin-slow"></div>
                  <div>
                    <p className="text-xs text-textMuted">Scanning Mood...</p>
                    <p className="text-sm font-bold text-primary">Optimal Balance</p>
                  </div>
                </div>
              </div>

              <div className="absolute top-1/2 -left-12 glass-card p-3 rounded-2xl shadow-premium animate-float" style={{ animationDelay: '3s' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-textPrimary">Live Tracking</span>
                </div>
              </div>

              {/* Glow Effects */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-primary opacity-10 blur-xl animate-glow"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
