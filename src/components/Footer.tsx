import { PetMetricLogo } from './PetMetricLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="py-20 px-6 border-t border-outline/20 bg-background relative z-10 xl:pl-32">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between gap-16">
        <div className="max-w-xs">
          <div className="flex items-center gap-3 mb-6">
            <PetMetricLogo size={28} />
            <span className="font-display text-2xl font-bold tracking-tight text-on-surface">
              PetMetric<span className="text-primary">.ai</span>
            </span>
          </div>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Pioneering the intersection of pet biometrics and artificial intelligence. Built in San Francisco, CA.
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-12 gap-y-12">
          <div className="flex flex-col gap-4">
            <p className="font-bold text-on-surface tracking-wide text-sm uppercase">Platform</p>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Intelligence Core</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Neural Mood Scan</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Health Hub API</a>
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-bold text-on-surface tracking-wide text-sm uppercase">Company</p>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">About Us</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Careers</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">AI Ethics</a>
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-bold text-on-surface tracking-wide text-sm uppercase">Legal</p>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Data Security</a>
          </div>
        </div>
      </div>
      <div className="max-w-[1440px] mx-auto mt-20 pt-8 border-t border-outline/20 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-on-surface-variant/50">
        <p>© 2026 PETMETRIC AI SYSTEMS. ALL RIGHTS RESERVED.</p>
        <p>SYSTEM STATUS: <span className="text-green-500">OPTIMAL</span></p>
      </div>
    </footer>
  );
};
