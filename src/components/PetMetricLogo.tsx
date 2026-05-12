import React from 'react';
import logoPng from '../assets/logo.png';

interface PetMetricLogoProps {
  size?: number;
  className?: string;
}

export const PetMetricLogo: React.FC<PetMetricLogoProps> = ({ size = 40, className = "" }) => {
  return (
    <img 
      src={logoPng} 
      alt="PetMetric Official Logo"
      width={size}
      height={size}
      className={`object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
