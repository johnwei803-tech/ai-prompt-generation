import React, { useEffect, useState } from 'react';
import { Activity, Zap } from 'lucide-react';
import { quotaService, FREE_TIER_LIMITS } from '../services/quotaService';
import { QuotaStats } from '../types';

export const QuotaDisplay: React.FC = () => {
  const [stats, setStats] = useState<QuotaStats>({ rpm: 0, rpd: 0, lastRequestTime: 0 });

  useEffect(() => {
    // Subscribe to quota updates
    const unsubscribe = quotaService.subscribe((newStats) => {
      setStats(newStats);
    });
    return unsubscribe;
  }, []);

  // Determine health color based on RPM (Requests Per Minute)
  const getHealthColor = () => {
    if (stats.rpm >= FREE_TIER_LIMITS.RPM) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (stats.rpm >= FREE_TIER_LIMITS.RPM * 0.7) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  };

  const getHealthDot = () => {
    if (stats.rpm >= FREE_TIER_LIMITS.RPM) return 'bg-red-500 animate-pulse';
    if (stats.rpm >= FREE_TIER_LIMITS.RPM * 0.7) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="hidden md:flex items-center gap-4">
      <div className={`flex items-center gap-3 px-3 py-1.5 rounded-full border transition-colors ${getHealthColor()}`}>
        <div className="flex items-center gap-2 border-r border-white/10 pr-3">
          <div className="relative">
            <Activity className="w-3.5 h-3.5" />
            <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full border border-black ${getHealthDot()}`}></span>
          </div>
          <span className="text-[10px] font-semibold tracking-wider uppercase">Quota</span>
        </div>
        
        <div className="flex items-center gap-4 text-[10px] font-mono">
          <div className="flex flex-col leading-none gap-0.5 group relative cursor-help">
            <span className="opacity-60">RPM</span>
            <span className="font-bold">{stats.rpm}<span className="opacity-40">/{FREE_TIER_LIMITS.RPM}</span></span>
             {/* Tooltip */}
            <div className="absolute top-full right-0 mt-2 w-32 p-2 bg-slate-900 border border-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              <p className="text-xs text-slate-300">Requests Per Minute (Resets every 60s)</p>
            </div>
          </div>
          
          <div className="w-px h-6 bg-current opacity-10"></div>
          
          <div className="flex flex-col leading-none gap-0.5 group relative cursor-help">
            <span className="opacity-60">Today</span>
            <span className="font-bold">{stats.rpd}<span className="opacity-40">/{FREE_TIER_LIMITS.RPD}</span></span>
            {/* Tooltip */}
            <div className="absolute top-full right-0 mt-2 w-32 p-2 bg-slate-900 border border-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              <p className="text-xs text-slate-300">Total Requests Today</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};