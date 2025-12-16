
import React from 'react';
import { Sparkles, Terminal, Settings, History } from 'lucide-react';
import { QuotaDisplay } from './QuotaDisplay';

interface HeaderProps {
  onSettingsClick: () => void;
  onHistoryClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick, onHistoryClick }) => {
  return (
    <header className="w-full py-5 px-6 md:px-8 border-b border-white/5 bg-[#050505]/60 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4 group cursor-default">
          <div className="relative">
             <div className="absolute -inset-1 bg-indigo-500 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20 border border-white/10">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              PromptMaster
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/5">v2.3</span>
            </h1>
            <p className="text-[10px] text-indigo-400 font-semibold tracking-widest uppercase opacity-80 group-hover:opacity-100 transition-opacity">
              Powered by Multi-Model Engine
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 md:gap-6">
          {/* Quota Usage Display */}
          <QuotaDisplay />
          
          <div className="flex items-center gap-3">
            <button 
              onClick={onHistoryClick}
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 hover:border-indigo-500/30 transition-all duration-300"
              title="History"
            >
              <History className="w-4 h-4" />
            </button>

            <button 
              onClick={onSettingsClick}
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/20 transition-all duration-300"
              title="API Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
