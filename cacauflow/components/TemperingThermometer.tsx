
import React from 'react';
import { Status } from '../types';

interface TemperingThermometerProps {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
}

export const TemperingThermometer: React.FC<TemperingThermometerProps> = ({ status, size = 'md' }) => {
  const getStatusConfig = () => {
    switch (status) {
      case Status.TODO:
        return { label: 'Aguardando Coleta', width: '20%', color: 'bg-stone-400', glow: 'transparent' };
      case Status.IN_PROGRESS:
        return { label: 'Derretimento em Fluxo', width: '50%', color: 'bg-amber-500', glow: 'rgba(217,119,6,0.4)' };
      case Status.REVIEW:
        return { label: 'Temperagem de Qualidade', width: '85%', color: 'bg-cacau-400', glow: 'rgba(184,150,134,0.4)' };
      case Status.DONE:
        return { label: 'Solidificação Completa', width: '100%', color: 'bg-emerald-500', glow: 'rgba(16,185,129,0.4)' };
      default:
        return { label: '--', width: '0%', color: 'bg-stone-100', glow: 'transparent' };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`w-full ${size === 'lg' ? 'space-y-5' : 'space-y-2'}`}>
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-stone-500">
          {config.label}
        </span>
        <span className="text-[10px] font-black text-amber-500 tracking-widest">
          {config.width}
        </span>
      </div>
      <div className={`w-full bg-black/20 rounded-full overflow-hidden border border-white/5 relative ${size === 'lg' ? 'h-4' : 'h-2'}`}>
        <div 
          className={`h-full transition-all duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] relative ${config.color}`}
          style={{ 
            width: config.width,
            boxShadow: `0 0 20px ${config.glow}`
          }}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
            <div className="absolute inset-0 animate-pulse bg-white/10"></div>
        </div>
      </div>
    </div>
  );
};
