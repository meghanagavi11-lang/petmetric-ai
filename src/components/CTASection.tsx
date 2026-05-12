import React from 'react';

export const CTASection: React.FC = () => {
  return (
    <section className="section-padding bg-gradient-to-br from-surface via-surfaceElevated to-surface">
      <div className="container-premium">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-glowPrimary bg-glass backdrop-blur-sm shimmer-border mb-8">
            <span className="material-symbols-outlined text-sm text-primary">rocket_launch</span>
            <span className="text-sm font-medium text-gradient">Ready to Transform Pet Care?</span>
          </div>

          {/* Headline */}
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-textPrimary mb-6 leading-tight">
            Join Future of
            <br />
            <span className="block text-gradient">Pet Intelligence</span>
          </h2>
          
          <p className="text-lg lg:text-xl text-textSecondary mb-12 leading-relaxed max-w-3xl mx-auto">
            Experience the power of AI-driven pet monitoring with real-time insights, 
            predictive health alerts, and personalized care recommendations.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16">
            <button className="btn-primary group relative overflow-hidden text-lg px-8 py-4">
              <span className="relative z-10 flex items-center gap-3">
                <span className="material-symbols-outlined">pets</span>
                Get Started Free
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-primaryLight to-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
            <button className="btn-secondary text-lg px-8 py-4">
              <span className="flex items-center gap-3">
                <span className="material-symbols-outlined">play_circle</span>
                Watch Demo
              </span>
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="glass-card p-6 rounded-2xl card-interactive">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">psychology</span>
                </div>
                <h3 className="font-semibold text-textPrimary">AI-Powered</h3>
              </div>
              <p className="text-textSecondary leading-relaxed">
                Advanced neural networks analyze behavior patterns and predict health issues before they become serious.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl card-interactive">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-success/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-success">shield</span>
                </div>
                <h3 className="font-semibold text-textPrimary">Privacy First</h3>
              </div>
              <p className="text-textSecondary leading-relaxed">
                Your pet's data is encrypted and secure. We never share information with third parties without consent.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl card-interactive">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-accent/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-accent">devices</span>
                </div>
                <h3 className="font-semibold text-textPrimary">Multi-Platform</h3>
              </div>
              <p className="text-textSecondary leading-relaxed">
                Access your pet's dashboard from any device. Desktop, mobile, tablet, or smart watch.
              </p>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-16 border-t border-glassBorder">
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">50K+</div>
              <div className="text-sm text-textMuted">Happy Pet Parents</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">99.9%</div>
              <div className="text-sm text-textMuted">Uptime Guarantee</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">24/7</div>
              <div className="text-sm text-textMuted">AI Support</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">4.9★</div>
              <div className="text-sm text-textMuted">App Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
