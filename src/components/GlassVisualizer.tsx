import { motion } from 'motion/react';
import { Sparkles, Trophy, Flame } from 'lucide-react';
import { FluidType } from '../types';

interface GlassVisualizerProps {
  currentNet: number;
  targetGoal: number;
  logs: Array<{ amount: number; type: FluidType }>;
}

export function GlassVisualizer({ currentNet, targetGoal, logs }: GlassVisualizerProps) {
  const rawPercentage = targetGoal > 0 ? (currentNet / targetGoal) * 100 : 0;
  // Bound percentage between 0 and 100
  const percentage = Math.min(Math.max(rawPercentage, 0), 100);

  // Find the primary liquid drank today (by volume) to customize fluid color
  const liquidVolumes = logs.reduce((acc, log) => {
    acc[log.type] = (acc[log.type] || 0) + log.amount;
    return acc;
  }, {} as Record<FluidType, number>);

  let primaryLiquid: FluidType = 'water';
  let maxVolume = 0;
  Object.entries(liquidVolumes).forEach(([type, vol]) => {
    if (vol > maxVolume) {
      maxVolume = vol;
      primaryLiquid = type as FluidType;
    }
  });

  // Get corresponding fluid visual properties
  const getFluidColor = (type: FluidType) => {
    switch (type) {
      case 'water':
        return {
          fill: '#3b82f6',
          gradientStart: '#60a5fa',
          gradientEnd: '#1d4ed8',
          bubbleColor: 'rgba(255, 255, 255, 0.4)',
        };
      case 'sports_drink':
        return {
          fill: '#10b981',
          gradientStart: '#34d399',
          gradientEnd: '#047857',
          bubbleColor: 'rgba(255, 255, 255, 0.35)',
        };
      case 'milk':
        return {
          fill: '#fef3c7',
          gradientStart: '#fffbeb',
          gradientEnd: '#f59e0b',
          bubbleColor: 'rgba(245, 158, 11, 0.2)',
        };
      case 'juice':
        return {
          fill: '#f97316',
          gradientStart: '#fb923c',
          gradientEnd: '#c2410c',
          bubbleColor: 'rgba(255, 255, 255, 0.4)',
        };
      case 'tea':
        return {
          fill: '#0d9488',
          gradientStart: '#2dd4bf',
          gradientEnd: '#0f766e',
          bubbleColor: 'rgba(255, 255, 255, 0.25)',
        };
      case 'coffee':
        return {
          fill: '#78350f',
          gradientStart: '#92400e',
          gradientEnd: '#451a03',
          bubbleColor: 'rgba(255, 255, 255, 0.15)',
        };
      case 'soda':
        return {
          fill: '#ef4444',
          gradientStart: '#f87171',
          gradientEnd: '#b91c1c',
          bubbleColor: 'rgba(255, 255, 255, 0.5)',
        };
      case 'alcohol':
        return {
          fill: '#8b5cf6',
          gradientStart: '#a78bfa',
          gradientEnd: '#5b21b6',
          bubbleColor: 'rgba(255, 255, 255, 0.3)',
        };
      default:
        return {
          fill: '#3b82f6',
          gradientStart: '#60a5fa',
          gradientEnd: '#1d4ed8',
          bubbleColor: 'rgba(255, 255, 255, 0.4)',
        };
    }
  };

  const fluidTheme = getFluidColor(primaryLiquid);

  // Calculate streak based on daily fulfillment
  const isGoalReached = currentNet >= targetGoal && targetGoal > 0;

  return (
    <div id="glass-visualizer-container" className="flex flex-col items-center justify-center p-8 bg-white/45 border border-[#1A1A1A]/10 rounded-2xl relative overflow-hidden">
      {/* Dynamic Background Light Glow */}
      <div 
        className="absolute w-64 h-64 rounded-full blur-3xl opacity-5 transition-colors duration-500"
        style={{ backgroundColor: fluidTheme.fill, top: '20%', left: '15%' }}
      />
      
      {/* Header Info */}
      <div className="text-center mb-6 z-10 w-full">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#1A1A1A]/50 font-mono">My Daily Intake</span>
          {isGoalReached && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1 bg-[#1A1A1A]/5 text-[#1A1A1A] font-bold px-2 py-0.5 rounded-md text-[9px] uppercase tracking-widest font-mono border border-[#1A1A1A]/10"
            >
              <Trophy size={10} /> Target Met!
            </motion.span>
          )}
        </div>
        <div className="flex items-baseline justify-center gap-1.5 mt-2">
          <motion.h1 
            key={currentNet}
            initial={{ scale: 0.95, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-6xl font-serif text-[#1A1A1A] tracking-tighter"
          >
            {Math.round(currentNet)}
          </motion.h1>
          <span className="text-xl font-serif text-[#1A1A1A]/30">/</span>
          <span className="text-xl font-medium font-serif italic text-[#1A1A1A]/50">{targetGoal} ml</span>
        </div>
        <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest mt-2 font-mono">
          Net Cellular Hydration: <span className="text-[#1A1A1A]/80 font-bold">{Math.round(currentNet)} ml</span>
        </p>
      </div>

      {/* 3D Glass / Flask */}
      <div className="relative w-52 h-72 my-2 z-10 flex items-center justify-center">
        {/* Outer Cylinder container */}
        <div className="relative w-44 h-[260px] border-4 border-[#1A1A1A]/70 rounded-b-[35px] rounded-t-[8px] bg-[#1A1A1A]/5 overflow-hidden flex flex-col justify-end">
          
          {/* Glass Measuring ticks */}
          <div className="absolute left-3 top-0 bottom-0 flex flex-col justify-between py-6 z-20 opacity-30 font-mono text-[8px] font-bold text-[#1A1A1A] select-none">
            <span>100% -</span>
            <span>75% -</span>
            <span>50% -</span>
            <span>25% -</span>
            <span>0% -</span>
          </div>

          {/* Liquid content wrapper */}
          <motion.div 
            className="w-full relative origin-bottom transition-all duration-75"
            style={{ height: `${percentage}%` }}
            animate={{ height: `${percentage}%` }}
            transition={{ type: 'spring', stiffness: 45, damping: 15 }}
          >
            {/* Liquid main background with vertical gradient */}
            <div 
              className="absolute inset-0 w-full h-full opacity-90 transition-all duration-500"
              style={{
                background: `linear-gradient(to top, ${fluidTheme.gradientEnd}, ${fluidTheme.gradientStart})`
              }}
            />

            {/* Rising Bubbles inside fluid */}
            {percentage > 5 && Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: `${6 + (i % 3) * 4}px`,
                  height: `${6 + (i % 3) * 4}px`,
                  backgroundColor: fluidTheme.bubbleColor,
                  left: `${15 + (i * 18) % 70}%`,
                  bottom: '0px'
                }}
                animate={{
                  y: [-10, -180 - (i * 20)],
                  x: [0, (i % 2 === 0 ? 5 : -5), 0],
                  opacity: [0, 0.8, 0.4, 0]
                }}
                transition={{
                  duration: 2.5 + (i % 2) * 1.2,
                  repeat: Infinity,
                  delay: i * 0.4,
                  ease: 'easeInOut'
                }}
              />
            ))}

            {/* Dynamic Animated Glass Fluid Wave */}
            {percentage > 0 && (
              <svg 
                className="absolute top-[-14px] left-0 w-full h-[18px] text-[#1A1A1A] pointer-events-none" 
                preserveAspectRatio="none" 
                viewBox="0 0 120 28"
                style={{ fill: fluidTheme.gradientStart }}
              >
                <path d="M0,15 C30,5 90,0 120,15 L120,28 L0,28 Z">
                  <animate 
                    attributeName="d" 
                    values="
                      M0,15 C30,5 90,0 120,15 L120,28 L0,28 Z;
                      M0,15 C30,15 90,5 120,15 L120,28 L0,28 Z;
                      M0,15 C30,5 90,0 120,15 L120,28 L0,28 Z
                    " 
                    dur="5s" 
                    repeatCount="indefinite" 
                  />
                </path>
              </svg>
            )}

            {/* Glossy reflection Highlight inside flask */}
            <div className="absolute right-2 top-0 bottom-0 w-3 bg-white/20 rounded-full blur-[1px] opacity-40 pointer-events-none" />
          </motion.div>

          {/* Top open neck reflection */}
          <div className="absolute top-0 inset-x-0 h-1 bg-white/30 border-b border-[#1A1A1A]/10 pointer-events-none opacity-40" />
        </div>
        
        {/* Floating Percentage overlay */}
        <div className="absolute z-20 pointer-events-none bg-[#1A1A1A] text-white px-3 py-1 rounded-sm text-[10px] font-mono font-bold flex items-center gap-1.5 shadow-xs uppercase tracking-widest">
          <Sparkles className="text-amber-200" size={10} />
          {Math.round(percentage)}%
        </div>
      </div>

      {/* Progress metrics and hydration rating */}
      <div className="w-full mt-2 text-center text-[#1A1A1A]/60 text-xs font-serif italic">
        {percentage === 0 ? (
          <span>Awaiting cell hydration. Add custom drinks below.</span>
        ) : percentage < 30 ? (
          <span>Beginning fluid clearance. Promising start.</span>
        ) : percentage < 60 ? (
          <span>Cell saturation rising beautifully. Keep going.</span>
        ) : percentage < 90 ? (
          <span>Systemic water volume is perfectly optimal.</span>
        ) : percentage < 100 ? (
          <span>Maximum cellular capacity within reach.</span>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-[#1A1A1A] font-bold uppercase tracking-widest font-mono text-[10px]">
            <Trophy size={12} className="text-amber-500" /> Optimal homeostatic goal met!
          </div>
        )}
      </div>

      {/* Info Capsule */}
      <div className="mt-6 flex gap-6 text-center text-xs w-full pt-4 border-t border-[#1A1A1A]/10">
        <div className="flex-1">
          <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest font-mono">Count</p>
          <p className="text-base font-serif font-bold text-[#1A1A1A] mt-1">{logs.length}</p>
        </div>
        <div className="border-l border-[#1A1A1A]/10" />
        <div className="flex-1">
          <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest font-mono">Primary fluid</p>
          <p className="text-base font-serif font-bold text-[#1A1A1A] mt-1 capitalize leading-none">{primaryLiquid.replace('_', ' ')}</p>
        </div>
      </div>
    </div>
  );
}
