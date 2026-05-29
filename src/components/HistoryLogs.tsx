import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WaterLog, FluidType, FLUIDS_CONFIG } from '../types';
import { 
  Trash2, Search, Coffee, Droplet, Activity, GlassWater, 
  Apple, CupSoda, Wine, Beer, HelpCircle, ArrowRight, AlertCircle
} from 'lucide-react';

interface HistoryLogsProps {
  logs: WaterLog[];
  onDeleteLog: (id: string) => void;
}

export function HistoryLogs({ logs, onDeleteLog }: HistoryLogsProps) {
  const [search, setSearch] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'hydrating' | 'dehydrating'>('all');

  const getIcon = (type: FluidType) => {
    switch (type) {
      case 'water': return <Droplet size={14} />;
      case 'sports_drink': return <Activity size={14} />;
      case 'milk': return <GlassWater size={14} />;
      case 'juice': return <Apple size={14} />;
      case 'tea': return <CupSoda size={14} />;
      case 'coffee': return <Coffee size={14} />;
      case 'soda': return <Wine size={14} />;
      case 'alcohol': return <Beer size={14} />;
    }
  };

  // Filter logs
  const filteredLogs = logs.filter(log => {
    // 1. Search text filter
    const titleMatch = (log.notes || FLUIDS_CONFIG[log.type].label)
      .toLowerCase()
      .includes(search.toLowerCase());
    
    // 2. Hydration category filter
    const factor = FLUIDS_CONFIG[log.type].hydrationFactor;
    if (activeFilter === 'hydrating') {
      return titleMatch && factor > 0;
    }
    if (activeFilter === 'dehydrating') {
      return titleMatch && factor <= 0;
    }
    return titleMatch;
  });

  // Sort by newest logged
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <div id="history-logs-panel" className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-6 h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header fields */}
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A]">Today's Logs</h2>
          <span className="text-[10px] font-mono font-bold text-[#1A1A1A]/70 bg-[#1A1A1A]/5 border border-[#1A1A1A]/10 px-2.5 py-1 rounded-sm">
            {logs.length} entries
          </span>
        </div>

        {/* Search & Filter bar row */}
        <div className="space-y-2">
          {/* Search bar */}
          <div className="relative">
            <span className="absolute left-3 top-2 text-[#1A1A1A]/40">
              <Search size={12} />
            </span>
            <input
              type="text"
              placeholder="Filter drink logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-4 py-1.5 border border-[#1A1A1A]/10 focus:outline-hidden focus:border-[#1A1A1A] rounded-lg bg-white/40 text-[#1A1A1A] placeholder:text-slate-400 font-medium"
            />
          </div>

          {/* Filter badges */}
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveFilter('all')}
              className={`py-1 px-2.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeFilter === 'all'
                  ? 'bg-[#1A1A1A] text-white border-transparent'
                  : 'bg-transparent border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/70'
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setActiveFilter('hydrating')}
              className={`py-1 px-2.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeFilter === 'hydrating'
                  ? 'bg-emerald-500/10 text-emerald-800 border-emerald-500/10'
                  : 'bg-transparent border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/70'
              }`}
            >
              Hydrating Only
            </button>
            <button
              onClick={() => setActiveFilter('dehydrating')}
              className={`py-1 px-2.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                activeFilter === 'dehydrating'
                  ? 'bg-red-550/10 text-red-800 border-red-500/10'
                  : 'bg-transparent border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/70'
              }`}
            >
              Dehydrating
            </button>
          </div>
        </div>

        {/* Core log scroll window */}
        <div className="relative overflow-y-auto max-h-[300px] pr-1 space-y-2 min-h-[140px]">
          {sortedLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-[#1A1A1A]/40 space-y-2">
              <AlertCircle size={24} className="text-[#1A1A1A]/30 stroke-1" />
              <p className="text-xs font-serif font-bold italic">Timeline is empty</p>
              <p className="text-[10px] max-w-[185px]">Add fluid intakes to build your personalized telemetry log.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {sortedLogs.map((log) => {
                const conf = FLUIDS_CONFIG[log.type] || FLUIDS_CONFIG.water;
                const isDehydrating = conf.hydrationFactor < 0;
                
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isDehydrating 
                        ? 'bg-red-50/20 border-red-200/50 text-[#1A1A1A]' 
                        : 'bg-white/30 border-[#1A1A1A]/5 hover:bg-white/65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {/* Left fluid-color-coded icon pillar */}
                      <div className={`p-2 rounded-lg ${conf.bgClass} text-white shrink-0 shadow-xs scale-90`}>
                        {getIcon(log.type)}
                      </div>

                      {/* Text content details */}
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#1A1A1A] capitalize leading-tight">
                          {log.notes || conf.label}
                        </p>
                        <div className="flex items-center gap-1.5 text-[9px] text-[#1A1A1A]/50 font-mono">
                          <span>
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span>•</span>
                          <span className="capitalize">{log.type.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right action & values column */}
                    <div className="flex items-center gap-3.5 text-right shrink-0">
                      <div className="space-y-0.5 font-mono">
                        <p className="text-xs font-bold text-[#1A1A1A]">
                          {log.amount}ml
                        </p>
                        <p className={`text-[9px] font-bold ${isDehydrating ? 'text-red-650 text-red-650' : 'text-[#1A1A1A]/50'}`}>
                          {isDehydrating ? '-' : '+'}{Math.abs(Math.round(log.netHydration))}ml Net
                        </p>
                      </div>

                      {/* Simple click deletion */}
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="text-[#1A1A1A]/30 hover:text-red-500 hover:bg-[#1A1A1A]/5 p-1.5 rounded-md transition-colors cursor-pointer"
                        title="Delete log"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Mini informative helper */}
      <div className="mt-4 p-4 bg-[#E8E4D9]/40 border border-[#1A1A1A]/10 rounded-xl flex items-start gap-2.5">
        <HelpCircle size={14} className="text-[#1A1A1A]/60 shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#1A1A1A]/70 leading-relaxed font-sans font-medium">
          <strong>Relative factors apply:</strong> Caffeinated fluids and alcohol carry diuretic factor coefficients that subtract from net cellular water content. Log honestly to maintain systemic performance.
        </p>
      </div>
    </div>
  );
}
