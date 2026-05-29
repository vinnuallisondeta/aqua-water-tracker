import { useState, useEffect } from 'react';
import { UserProfile, WaterLog, FluidType, FLUIDS_CONFIG, CoachPersonality } from './types';
import { GlassVisualizer } from './components/GlassVisualizer';
import { IntakeForm } from './components/IntakeForm';
import { SettingsPanel, calculateSuggestedIntake } from './components/SettingsPanel';
import { HistoryLogs } from './components/HistoryLogs';
import { CoachChat } from './components/CoachChat';
import { HydrationAnalytics } from './components/HydrationAnalytics';
import { RemindersHub } from './components/RemindersHub';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Droplet, Activity, Sparkles, Sliders, Calendar, ArrowUpRight, 
  BookOpen, Compass, CheckCircle2, TrendingUp, RefreshCw 
} from 'lucide-react';

// Default mock initial logs for pristine first impressions
const INITIAL_LOGS: WaterLog[] = [
  {
    id: 'log-1',
    amount: 500,
    type: 'water',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
    notes: 'Morning pure mineral glass',
    netHydration: 500
  },
  {
    id: 'log-2',
    amount: 250,
    type: 'coffee',
    timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(), // 2.5h ago
    notes: 'Brewed double espresso',
    netHydration: 200 // 250 * 0.8
  },
  {
    id: 'log-3',
    amount: 330,
    type: 'sports_drink',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1h ago
    notes: 'Electrolyte powder post-workout',
    netHydration: 330
  }
];

const DEFAULT_PROFILE: UserProfile = {
  weight: 68,
  age: 27,
  gender: 'female',
  activityLevel: 'moderate',
  climate: 'moderate',
  customGoal: null
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('aqua_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [logs, setLogs] = useState<WaterLog[]>(() => {
    const saved = localStorage.getItem('aqua_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [activeTab, setActiveTab] = useState<'monitor' | 'patterns' | 'settings'>('monitor');

  const [selectedPersonality, setSelectedPersonality] = useState<CoachPersonality>(() => {
    const saved = localStorage.getItem('aqua_personality');
    return (saved as CoachPersonality) || 'buddy';
  });

  useEffect(() => {
    localStorage.setItem('aqua_personality', selectedPersonality);
  }, [selectedPersonality]);

  // Save to local storage on changes
  useEffect(() => {
    localStorage.setItem('aqua_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('aqua_logs', JSON.stringify(logs));
  }, [logs]);

  // Calculate targets
  const targetGoal = profile.customGoal !== null 
    ? profile.customGoal 
    : calculateSuggestedIntake(profile.weight, profile.age, profile.activityLevel, profile.climate, profile.gender);

  const totalLogged = logs.reduce((sum, log) => sum + log.amount, 0);
  const netLogged = Math.max(0, logs.reduce((sum, log) => sum + log.netHydration, 0));
  const progressPercent = Math.min(100, Math.round((netLogged / targetGoal) * 100));

  const handleAddLog = (amount: number, type: FluidType, notes?: string) => {
    const config = FLUIDS_CONFIG[type];
    const netHydration = amount * config.hydrationFactor;
    
    const newLog: WaterLog = {
      id: Math.random().toString(36).substring(2, 9),
      amount,
      type,
      timestamp: new Date().toISOString(),
      notes: notes || `${config.label} log`,
      netHydration
    };

    setLogs(prev => [newLog, ...prev]);
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
  };

  const handleResetLogs = () => {
    if (confirm("Are you sure you want to reset all fluids logged for today?")) {
      setLogs([]);
    }
  };

  return (
    <div id="aqua-app-container" className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] font-sans flex flex-col justify-between selection:bg-[#1A1A1A]/10">
      
      {/* Top Navigation */}
      <nav className="px-6 md:px-12 py-6 md:py-8 flex flex-col sm:flex-row justify-between items-center border-b border-[#1A1A1A]/10 gap-4">
        <div className="flex items-center gap-3">
          <Droplet className="text-[#1A1A1A] fill-[#1A1A1A]/10" size={24} />
          <span className="text-[11px] font-bold tracking-[0.25em] uppercase font-mono text-[#1A1A1A]/70">Hydration coach</span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-serif italic tracking-tighter select-none">Aqua.</h1>
        
        <div className="flex gap-6 md:gap-8 text-xs font-bold tracking-[0.15em] uppercase font-mono">
          <button 
            onClick={() => setActiveTab('monitor')}
            className={`transition-all relative pb-1 cursor-pointer ${
              activeTab === 'monitor' 
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A]' 
                : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]/80'
            }`}
          >
            Monitor
          </button>
          <button 
            onClick={() => setActiveTab('patterns')}
            className={`transition-all relative pb-1 cursor-pointer ${
              activeTab === 'patterns' 
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A]' 
                : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]/80'
            }`}
          >
            Patterns
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`transition-all relative pb-1 cursor-pointer ${
              activeTab === 'settings' 
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A]' 
                : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]/80'
            }`}
          >
            Settings
          </button>
        </div>
      </nav>

      {/* Main Content View with Slide Fade transitions */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'monitor' && (
            <motion.div 
              key="monitor"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: Big Metrics Display & Intake Logger */}
              <div className="lg:col-span-7 space-y-8">
                
                {/* Large Display Panel */}
                <div className="border border-[#1A1A1A]/10 rounded-2xl p-8 md:p-10 bg-white/45 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 font-mono text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-bold">
                    Homeostatic Index
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-8xl md:text-[130px] font-serif leading-none tracking-tighter text-[#1A1A1A] font-light">
                        {(netLogged / 1000).toFixed(1)}
                      </span>
                      <span className="text-3xl md:text-4xl font-serif italic text-[#1A1A1A]/40 font-light">Liters</span>
                    </div>
                    <h2 className="text-lg md:text-xl font-medium text-[#1A1A1A]/70 max-w-xl leading-relaxed mt-4">
                      You have reached <span className="text-[#1A1A1A] font-bold underline font-serif">{progressPercent}%</span> of your biological daily baseline limit. Your dynamic body cellular state is performing perfectly.
                    </h2>
                  </div>

                  {/* Summary Bar progress */}
                  <div className="space-y-2 mt-8">
                    <div className="flex justify-between items-baseline text-xs uppercase tracking-widest font-mono text-[#1A1A1A]/60 font-medium">
                      <span>Daily Threshold: {targetGoal}ml</span>
                      <span>Progress State</span>
                    </div>
                    <div className="w-full h-[6px] bg-[#1A1A1A]/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#1A1A1A] rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Grid of quick submetrics */}
                  <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#1A1A1A]/10">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/40 font-mono">Net Logged</span>
                      <p className="text-xl md:text-2xl font-serif">{Math.round(netLogged)}ml</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/40 font-mono">Remaining</span>
                      <p className="text-xl md:text-2xl font-serif italic text-amber-900/80">
                        {Math.max(0, targetGoal - Math.round(netLogged))}ml
                      </p>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]/40 font-mono font-bold">Status</span>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A] font-mono mt-1">
                        {progressPercent >= 100 ? "OPTIMAL ✓" : "ACTIVE ⟳"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Intelligent Fluid Logging Entry */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline px-1">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-[#1A1A1A]/50 font-bold">Intelligent Log Inputs</span>
                    <button 
                      onClick={handleResetLogs}
                      className="text-[10px] uppercase tracking-widest font-mono text-red-500 hover:text-red-700 font-bold transition-colors cursor-pointer"
                    >
                      Clear Log Timeline
                    </button>
                  </div>
                  <IntakeForm onAddLog={handleAddLog} />
                </div>

                {/* Timeline and History items list */}
                <HistoryLogs logs={logs} onDeleteLog={handleDeleteLog} />
              </div>

              {/* Right Column: Coach & Action & 3D Visual Flask */}
              <div className="lg:col-span-5 space-y-8">
                
                {/* Elegantly styled Glass Visualizer */}
                <GlassVisualizer currentNet={netLogged} targetGoal={targetGoal} logs={logs} />

                {/* AI Chat Coach */}
                <CoachChat profile={profile} currentLogs={logs} targetGoal={targetGoal} selectedPersonality={selectedPersonality} onSetSelectedPersonality={setSelectedPersonality} />
              </div>
            </motion.div>
          )}

          {activeTab === 'patterns' && (
            <motion.div 
              key="patterns"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <HydrationAnalytics logs={logs} profile={profile} targetGoal={targetGoal} />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <SettingsPanel profile={profile} onUpdateProfile={handleUpdateProfile} />
              <RemindersHub logs={logs} personalityKey={selectedPersonality} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Bar */}
      <footer className="px-6 md:px-12 py-8 bg-white/40 border-t border-[#1A1A1A]/10 flex flex-col sm:flex-row justify-between items-center text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 font-mono gap-4">
        <span>Version 2.4.0 (Stable)</span>
        <div className="flex gap-6 md:gap-8">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>© 2026 Aqua Labs</span>
        </div>
      </footer>
    </div>
  );
}
