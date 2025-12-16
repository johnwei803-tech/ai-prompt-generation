
import React, { useEffect, useState } from 'react';
import { X, Trash2, Clock, ChevronRight, MessageSquare } from 'lucide-react';
import { HistoryItem } from '../types';
import { historyService } from '../services/historyService';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ isOpen, onClose, onSelect }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setHistory(historyService.getHistory());
    }
  }, [isOpen]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = historyService.deleteHistory(id);
    setHistory(updated);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      historyService.clearHistory();
      setHistory([]);
    }
  };

  // Group by date
  const groupedHistory = history.reduce((groups, item) => {
    const date = new Date(item.timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let key = date.toLocaleDateString();
    if (date.toDateString() === today.toDateString()) key = 'Today';
    else if (date.toDateString() === yesterday.toDateString()) key = 'Yesterday';

    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
    return groups;
  }, {} as Record<string, HistoryItem[]>);

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-[#0f172a] border-l border-white/10 shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#050505]/50 backdrop-blur">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h3>History</h3>
            <span className="text-xs font-normal text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">{history.length}</span>
          </div>
          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button 
                onClick={handleClear}
                className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5 mr-1"
                title="Clear All"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                <Clock className="w-8 h-8 opacity-50" />
              </div>
              <p>No history yet</p>
            </div>
          ) : (
            Object.entries(groupedHistory).map(([dateLabel, items]: [string, HistoryItem[]]) => (
              <div key={dateLabel} className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider sticky top-0 bg-[#0f172a]/95 backdrop-blur py-2 z-10">
                  {dateLabel}
                </h4>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => onSelect(item)}
                      className="group bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/30 rounded-xl p-3 cursor-pointer transition-all duration-200 relative"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-200 line-clamp-2 mb-1.5 font-medium leading-relaxed">
                            {item.input}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500">
                             <span className="bg-white/5 px-1.5 py-0.5 rounded text-slate-400">{item.provider}</span>
                             <span>•</span>
                             <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors opacity-0 group-hover:opacity-100" />
                      </div>
                      
                      <button 
                        onClick={(e) => handleDelete(e, item.id)}
                        className="absolute bottom-2 right-2 p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete item"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};
