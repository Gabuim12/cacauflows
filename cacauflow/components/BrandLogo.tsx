
import React from 'react';

interface BrandLogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  // Added onClick prop to fix type error in Sidebar.tsx
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className, variant = 'dark', onClick }) => {
  // Paleta de cores original da Cacau Flow
  const cacauColor = variant === 'light' ? '#FFFFFF' : '#1F0B04'; // Branco ou Marrom Cacau 900
  const flowColor = variant === 'light' ? '#D97706' : '#D97706'; // Sempre Âmbar 500 para Flow
  
  return (
    <svg 
      viewBox="0 0 320 80" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      // Applied onClick prop to the svg element
      onClick={onClick}
      aria-label="Cacau Flow Logo"
    >
      <defs>
        <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15"/>
        </filter>
      </defs>
      
      {/* Grupo de Texto centralizado */}
      <g transform="translate(10, 55)">
        {/* Texto "Cacau" */}
        <text 
          x="0" 
          y="0" 
          fontFamily="'Times New Roman', Times, serif" 
          fontStyle="italic" 
          fontWeight="bold" 
          fontSize="54" 
          fill={cacauColor}
          letterSpacing="-1"
          filter={variant === 'light' ? 'url(#logoShadow)' : 'none'}
        >
          Cacau
        </text>
        
        {/* Texto "Flow" */}
        <text 
          x="142" 
          y="0" 
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif" 
          fontWeight="900" 
          fontSize="48" 
          fill={flowColor}
          letterSpacing="-1.5"
          filter="url(#logoShadow)"
        >
          Flow
        </text>
      </g>
    </svg>
  );
};
