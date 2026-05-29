import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, Award, Clock, ChevronRight, BarChart3, CalendarDays, CalendarRange, 
  Droplets, Flame, Sparkles, Filter, HelpCircle, ArrowUpRight, CheckCircle2, SlidersIcon
} from 'lucide-react';
import { WaterLog, UserProfile, FLUIDS_CONFIG, FluidType } from '../types';
import { generateMonthlyHistory, DailySummary } from '../utils/historyGenerator';

interface HydrationAnalyticsProps {
  logs: WaterLog[];
  profile: UserProfile;
  targetGoal: number;
}

export function HydrationAnalytics({ logs, profile, targetGoal }: HydrationAnalyticsProps) {
  const [viewType, setViewType] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedBar, setSelectedBar] = useState<DailySummary | null>(null);

  // Parse total monthly history
  const monthlyHistory = useMemo(() => {
    return generateMonthlyHistory(profile, targetGoal, logs);
  }, [profile, targetGoal, logs]);

  // Statistics calculation for the last 30 days
  const statistics = useMemo(() => {
    const totalDays = monthlyHistory.length;
    const totalNetSelected = monthlyHistory.reduce((sum, day) => sum + day.netHydration, 0);
    const avgIntake = Math.round(totalNetSelected / totalDays);
    const achievedDays = monthlyHistory.filter(day => day.achieved).length;
    const achievementRate = Math.round((achievedDays / totalDays) * 100);

    // Hydration index efficiency: pure water ratio
    // Count user drink types today and historic guesses
    let waterLogCount = logs.filter(l => l.type === 'water').length;
    const totalBeveragesToday = Math.max(1, logs.length);
    const waterRatioBase = Math.round((waterLogCount / totalBeveragesToday) * 100);
    // Mix with standard historic water ratio
    const hydrationEfficiency = logs.length === 0 ? 80 : Math.max(45, Math.min(100, waterRatioBase));

    return {
      avgIntake,
      achievementRate,
      achievedDays,
      totalDays,
      hydrationEfficiency
    };
  }, [monthlyHistory, logs]);

  // Get active subset for weekly view (last 7 days)
  const weeklyHistory = useMemo(() => {
    return monthlyHistory.slice(-7);
  }, [monthlyHistory]);

  // Daily Hourly distribution computation for today
  const dailyDistribution = useMemo(() => {
    const hours = new Array(24).fill(0).map((_, i) => ({
      hour: i,
      label: `${i === 0 ? 12 : i > 12 ? i - 12 : i}:00 ${i >= 12 ? 'PM' : 'AM'}`,
      amount: 0,
      beverages: [] as string[]
    }));

    logs.forEach(log => {
      const hr = new Date(log.timestamp).getHours();
      hours[hr].amount += log.amount;
      const fluidLabel = FLUIDS_CONFIG[log.type]?.label || 'Drink';
      hours[hr].beverages.push(`${Math.round(log.amount)}ml of ${fluidLabel}`);
    });

    return hours;
  }, [logs]);

  // Custom SVG line calculations for monthly view (30 days)
  const monthlySvgPoints = useMemo(() => {
    if (monthlyHistory.length === 0) return '';
    const width = 500;
    const height = 150;
    const padding = 20;

    // Scale calculations
    const maxVal = Math.max(...monthlyHistory.map(d => Math.max(d.netHydration, d.goal, 3000)));
    const minVal = 0;

    const points = monthlyHistory.map((day, i) => {
      const x = padding + (i / (monthlyHistory.length - 1)) * (width - padding * 2);
      const y = height - padding - ((day.netHydration - minVal) / (maxVal - minVal)) * (height - padding * 2);
      return { x, y, data: day };
    });

    const targetY = height - padding - ((targetGoal - minVal) / (maxVal - minVal)) * (height - padding * 2);

    const pathData = points.reduce((acc, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, '');

    return {
      pathData,
      points,
      targetY,
      width,
      height
    };
  }, [monthlyHistory, targetGoal]);

  return (
    <div id="analytics-hydration-module" className="space-y-8">
      
      {/* Visual Analytics Quick Header Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-[9px] font-bold tracking-[0.2em] font-mono text-[#1A1A1A]/40 uppercase">Retained Volume</span>
            <span className="text-amber-900 border border-amber-900/10 bg-[#E8E4D9]/40 text-[9px] font-mono rounded px-1.5 py-0.5 font-bold uppercase tracking-wider">Average</span>
          </div>
          <div>
            <p className="text-3xl font-serif text-[#1A1A1A] tracking-tighter font-light mb-0.5">
              {(statistics.avgIntake / 1000).toFixed(2)}
            </p>
            <p className="text-[10px] uppercase tracking-widest font-mono text-[#1A1A1A]/50">Liters per day</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-[9px] font-bold tracking-[0.2em] font-mono text-[#1A1A1A]/40 uppercase">Achievement Index</span>
            <Award size={14} className="text-[#1A1A1A]/40" />
          </div>
          <div>
            <p className="text-3xl font-serif text-[#1A1A1A] tracking-tighter font-light mb-0.5">
              {statistics.achievementRate}%
            </p>
            <p className="text-[10px] uppercase tracking-widest font-mono text-[#1A1A1A]/50">
              Met goals: {statistics.achievedDays} / {statistics.totalDays} days
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-[9px] font-bold tracking-[0.2em] font-mono text-[#1A1A1A]/40 uppercase">Intake Efficiency</span>
            <span className="text-emerald-700 font-mono text-[9px] font-bold">Optimal</span>
          </div>
          <div>
            <p className="text-3xl font-serif text-[#1A1A1A] tracking-tighter font-light mb-0.5">
              {statistics.hydrationEfficiency}%
            </p>
            <p className="text-[10px] uppercase tracking-widest font-mono text-[#1A1A1A]/50">Pure water ratio coefficient</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#1A1A1A] text-[#F9F7F2] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-[9px] font-bold tracking-[0.2em] font-mono text-white/45 uppercase">Hydration Rank</span>
            <Sparkles className="text-amber-200" size={14} />
          </div>
          <div>
            <p className="text-2xl font-serif italic text-white font-light mb-0.5">
              {statistics.achievementRate >= 85 ? 'Clinical Sage' : statistics.achievementRate >= 60 ? 'Active System' : 'Dehydrated Cell'}
            </p>
            <p className="text-[10px] uppercase tracking-widest font-mono text-white/50">Bio-efficiency status</p>
          </div>
        </div>

      </div>

      {/* Main Graph Card Container */}
      <div className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-8 relative overflow-hidden">
        
        {/* Toggle & Graph header */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 border-b border-[#1A1A1A]/10 pb-6 mb-8">
          <div className="space-y-1">
            <h3 className="text-xl font-serif italic font-bold">Dynamic Consumption Matrix</h3>
            <p className="text-xs text-[#1A1A1A]/50 font-medium">Explore historical metrics to comprehend clearance trends</p>
          </div>

          {/* Navigation Tab group */}
          <div className="flex bg-[#1A1A1A]/5 p-1 rounded-lg border border-[#1A1A1A]/5 self-start">
            <button
              onClick={() => { setViewType('daily'); setSelectedBar(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold tracking-widest uppercase font-mono transition-all cursor-pointer ${
                viewType === 'daily' ? 'bg-[#1A1A1A] text-white shadow-xs' : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A]'
              }`}
            >
              <Clock size={11} />
              Daily (24h)
            </button>
            <button
              onClick={() => { setViewType('weekly'); setSelectedBar(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold tracking-widest uppercase font-mono transition-all cursor-pointer ${
                viewType === 'weekly' ? 'bg-[#1A1A1A] text-white shadow-xs' : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A]'
              }`}
            >
              <BarChart3 size={11} />
              Weekly
            </button>
            <button
              onClick={() => { setViewType('monthly'); setSelectedBar(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold tracking-widest uppercase font-mono transition-all cursor-pointer ${
                viewType === 'monthly' ? 'bg-[#1A1A1A] text-white shadow-xs' : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A]'
              }`}
            >
              <CalendarDays size={11} />
              Monthly (30d)
            </button>
          </div>
        </div>

        {/* Graph Display Area */}
        <div className="min-h-[260px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            
            {/* 1. DAILY HOURLY RADAR/BARS */}
            {viewType === 'daily' && (
              <motion.div 
                key="daily"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-4"
              >
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/50 font-mono">Today's Hourly Fluctuations (ml)</span>
                  <span className="text-xs font-serif italic text-[#1A1A1A]/55">Peak metabolization happens post consumption</span>
                </div>
                
                <div className="grid grid-cols-24 gap-1 h-44 items-end pt-4 border-b border-[#1A1A1A]/10">
                  {dailyDistribution.map((item) => {
                    const hasDrinks = item.amount > 0;
                    const maxDailyVolume = Math.max(...dailyDistribution.map(h => h.amount), 500);
                    const heightPercent = Math.min(100, (item.amount / maxDailyVolume) * 100);

                    return (
                      <div key={item.hour} className="group relative flex flex-col items-center h-full justify-end">
                        {/* Hover values */}
                        <div className="absolute bottom-full mb-2 bg-[#1A1A1A] text-white text-[9px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-30 font-mono shadow-xs">
                          <p className="font-bold">{item.label}</p>
                          {hasDrinks ? (
                            <div className="space-y-0.5 mt-1 border-t border-white/15 pt-1 font-sans">
                              {item.beverages.map((b, key) => (
                                <p key={key}>{b}</p>
                              ))}
                            </div>
                          ) : (
                            <p className="text-white/40">No water logged</p>
                          )}
                        </div>

                        {/* Bar */}
                        <div 
                          className={`w-full rounded-t-sm transition-all duration-300 ${
                            hasDrinks ? 'bg-[#1A1A1A] hover:opacity-80 cursor-pointer' : 'bg-[#1A1A1A]/5 group-hover:bg-[#1A1A1A]/10'
                          }`}
                          style={{ height: `${Math.max(4, heightPercent)}%` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis labels for Daily */}
                <div className="flex justify-between text-[9px] font-mono text-[#1A1A1A]/40 pt-1">
                  <span>12:00 AM (Midnight)</span>
                  <span>06:00 AM</span>
                  <span>12:00 PM (Noon)</span>
                  <span>06:00 PM</span>
                  <span>11:00 PM</span>
                </div>
              </motion.div>
            )}

            {/* 2. WEEKLY BAR CHART */}
            {viewType === 'weekly' && (
              <motion.div 
                key="weekly"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-6"
              >
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/50 font-mono">Last 7 Days (Target vs Retained Net)</span>
                  <span className="text-xs font-serif italic text-[#1A1A1A]/55">Click any bar to analyze custom statistics</span>
                </div>

                <div className="grid grid-cols-7 gap-6 md:gap-8 h-48 items-end pt-4 border-b border-[#1A1A1A]/10">
                  {weeklyHistory.map((day) => {
                    const maxVal = Math.max(...weeklyHistory.map(d => Math.max(d.netHydration, d.goal)), 3000);
                    const netHeight = (day.netHydration / maxVal) * 100;
                    const isSelected = selectedBar?.date === day.date;

                    return (
                      <div 
                        key={day.date} 
                        onClick={() => setSelectedBar(day)}
                        className="group flex flex-col items-center h-full justify-end cursor-pointer"
                      >
                        <div className="relative w-full h-full flex items-end justify-center">
                          
                          {/* Target line guideline */}
                          <div 
                            className="absolute left-0 right-0 border-t border-dashed border-[#1A1A1A]/20 pointer-events-none"
                            style={{ bottom: `${(day.goal / maxVal) * 100}%` }}
                          />

                          {/* Hover display popup */}
                          <div className="absolute bottom-full mb-2 bg-[#1A1A1A] text-white text-[9px] px-2.5 py-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-30 font-mono shadow-xs text-center">
                            <p className="font-bold underline mb-1">{day.label}</p>
                            <p>Retained: {day.netHydration} ml</p>
                            <p className="text-white/50">Goal: {day.goal} ml</p>
                          </div>

                          {/* Main Volumetric bar container */}
                          <div className={`w-full max-w-[40px] rounded-t-md relative h-full flex flex-col justify-end overflow-visible ${
                            isSelected ? 'ring-2 ring-offset-2 ring-[#1A1A1A]/80' : ''
                          }`}>
                            
                            {/* Incomplete bar outline */}
                            <div className="absolute inset-0 bg-[#1A1A1A]/5 hover:bg-[#1A1A1A]/10 rounded-t-md" />

                            {/* Logged level filled solid */}
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: `${netHeight}%` }}
                              transition={{ duration: 0.5, ease: 'easeOut' }}
                              className={`w-full rounded-t-md relative z-10 ${
                                day.achieved ? 'bg-[#1A1A1A]' : 'bg-[#1A1A1A]/45 hover:bg-[#1A1A1A]/60'
                              }`}
                            >
                              {/* Percentage overlay text inside bar if volume high enough */}
                              {netHeight >= 18 && (
                                <span className="absolute inset-x-0 bottom-2 text-center text-[8px] font-mono text-white font-bold select-none">
                                  {Math.round((day.netHydration / day.goal) * 100)}%
                                </span>
                              )}
                            </motion.div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Week X-Axis */}
                <div className="grid grid-cols-7 gap-6 md:gap-8 text-center text-[10px] font-mono font-bold text-[#1A1A1A]/55">
                  {weeklyHistory.map((day) => (
                    <span key={day.date} className={selectedBar?.date === day.date ? 'text-[#1A1A1A] underline font-serif italic font-light text-xs' : ''}>
                      {day.label}
                    </span>
                  ))}
                </div>

                {/* Bar selected detailed overview info box */}
                <AnimatePresence mode="wait">
                  {selectedBar && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-[#E8E4D9]/40 border border-[#1A1A1A]/10 p-4 rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 size={16} className={selectedBar.achieved ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]/30'} />
                        <div>
                          <p className="text-xs font-bold text-[#1A1A1A]">Telemetry on {selectedBar.label}</p>
                          <p className="text-[11px] text-[#1A1A1A]/60 mt-0.5">
                            You consumed <span className="font-bold text-[#1A1A1A]">{selectedBar.totalVolume} ml</span> total fluids with net cellular retention of <span className="font-bold text-[#1A1A1A]">{selectedBar.netHydration} ml</span> ({Math.round(selectedBar.netHydration / selectedBar.goal * 100)}% of target).
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold tracking-widest font-mono uppercase bg-[#1A1A1A] text-[#F9F7F2] py-1 px-2.5 rounded-sm shrink-0">
                        {selectedBar.achieved ? 'Target Met ✓' : 'Lapsed'}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* 3. MONTHLY BEZIER TREND */}
            {viewType === 'monthly' && (
              <motion.div 
                key="monthly"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full space-y-4"
              >
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/50 font-mono">30-Day Physiological Trajectory</span>
                  <span className="text-xs font-serif italic text-[#1A1A1A]/55">Retained fluids trajectory is smoothly self-correcting</span>
                </div>

                {monthlySvgPoints && (
                  <div className="w-full">
                    {/* SVG Canvas */}
                    <svg 
                      viewBox={`0 0 ${monthlySvgPoints.width} ${monthlySvgPoints.height}`}
                      className="w-full h-44 overflow-visible"
                    >
                      {/* Grid background lines */}
                      <line 
                        x1="20" y1={monthlySvgPoints.height / 2} 
                        x2={monthlySvgPoints.width - 20} y2={monthlySvgPoints.height / 2} 
                        className="stroke-[#1A1A1A]/5 stroke-1"
                      />
                      
                      {/* Target line */}
                      <line 
                        x1="20" y1={monthlySvgPoints.targetY} 
                        x2={monthlySvgPoints.width - 20} y2={monthlySvgPoints.targetY} 
                        className="stroke-[#1A1A1A]/30 stroke-1 stroke-dasharray hover:stroke-amber-900 transition-colors"
                        strokeDasharray="4 3"
                      />

                      {/* Line graph background gradient fill */}
                      {monthlySvgPoints.points.length > 0 && (
                        <path
                          d={`
                            ${monthlySvgPoints.pathData} 
                            L ${monthlySvgPoints.points[monthlySvgPoints.points.length - 1].x} ${monthlySvgPoints.height - 20} 
                            L ${monthlySvgPoints.points[0].x} ${monthlySvgPoints.height - 20} Z
                          `}
                          className="fill-[#1A1A1A]/3 border-none"
                        />
                      )}

                      {/* Main graph path line */}
                      <motion.path
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, ease: 'easeInOut' }}
                        d={monthlySvgPoints.pathData}
                        className="stroke-[#1A1A1A] stroke-2 fill-none"
                      />

                      {/* Interactable circles */}
                      {monthlySvgPoints.points.map((p, i) => {
                        const isSignificant = i === 0 || i === Math.floor(monthlySvgPoints.points.length / 2) || i === monthlySvgPoints.points.length - 1 || p.data.achieved;
                        
                        return (
                          <g key={i} className="group cursor-pointer">
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={isSignificant ? 3 : 1.5}
                              className={`transition-all duration-200 ${
                                p.data.achieved ? 'fill-[#1A1A1A]' : 'fill-[#1A1A1A]/40'
                              } group-hover:r-5 group-hover:fill-amber-800`}
                            />
                            {/* Hover tooltip overlay */}
                            <title>{`${p.data.label}: ${p.data.netHydration} ml retained (${p.data.beveragesCount} logged)`}</title>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                {/* Monthly X-Axis Labels */}
                <div className="flex justify-between text-[9px] font-mono text-[#1A1A1A]/40 pt-1">
                  <span>30 Days Ago</span>
                  <span>15 Days Ago</span>
                  <span>Today ({monthlyHistory[monthlyHistory.length - 1].date})</span>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* Dynamic Health & Clearance Information Matrix */}
      <div className="bg-[#E8E4D9]/40 border border-[#1A1A1A]/10 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <span className="text-[9px] font-bold tracking-widest uppercase font-mono text-[#1A1A1A]/50 flex items-center gap-1.5">
            <Filter size={12} className="text-[#1A1A1A]/60" />
            Biological Clearance Matrix
          </span>
          <p className="text-xs text-[#1A1A1A]/70 leading-relaxed font-sans font-medium">
            Your body isn't an empty flask; cellular fluid absorption varies widely. For example, <strong>Pure mineral water</strong> is retained perfectly (100% hydration coefficient), whereas <strong>caffeine</strong> (coffee and tea) triggers moderate adrenal excretion, clearing faster. <strong>Alcohol</strong> has a negative index coefficient (<span className="text-red-700 font-bold font-mono">-60%</span>), drawing stored interstitial fluid out of brain and muscle tissues.
          </p>
        </div>

        <div className="space-y-4">
          <span className="text-[10px] font-bold tracking-widest uppercase font-mono text-[#1A1A1A]/50 block">Today's Consumption Efficiency Score</span>
          
          <div className="space-y-2">
            <div className="flex justify-between items-baseline text-xs">
              <span className="font-serif italic text-[#1A1A1A]/70 font-medium">Cellular saturation balance</span>
              <span className="font-mono font-bold text-[#1A1A1A]">{statistics.hydrationEfficiency}%</span>
            </div>
            {/* Horizontal progress representation */}
            <div className="w-full h-[6px] bg-[#1A1A1A]/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#1A1A1A] rounded-full transition-all duration-500"
                style={{ width: `${statistics.hydrationEfficiency}%` }}
              />
            </div>
            
            <p className="text-[10px] text-[#1A1A1A]/40 font-mono leading-relaxed mt-1">
              Currently performing at <span className="text-[#1A1A1A] font-bold uppercase">{statistics.hydrationEfficiency >= 75 ? 'Optimal retention' : 'Lapsed index'} state</span>. Focus on logging pure water to bolster system safety.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
