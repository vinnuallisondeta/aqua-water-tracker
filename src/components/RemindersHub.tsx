import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, BellOff, Hourglass, Sparkles, Volume2, ShieldAlert, CheckCircle2, 
  Send, HelpCircle, AlertCircle, Coffee, Clock, Compass 
} from 'lucide-react';
import { WaterLog, CoachPersonalityConfig, PERSONALITIES } from '../types';
import { identifyLapseWindows } from '../utils/historyGenerator';

interface RemindersHubProps {
  logs: WaterLog[];
  personalityKey: string;
  onSimulateNudge?: (text: string) => void;
}

export interface ReminderConfig {
  enabled: boolean;
  frequencyHours: number; // e.g., 1, 1.5, 2, 3
  startHour: number; // e.g., 8 (8 AM)
  endHour: number; // e.g., 22 (10 PM)
  adaptiveMode: boolean; // schedule learning mode
  soundEnabled: boolean;
}

const DEFAULT_REMINDER_CONFIG: ReminderConfig = {
  enabled: true,
  frequencyHours: 2,
  startHour: 8,
  endHour: 22,
  adaptiveMode: true,
  soundEnabled: false,
};

export function RemindersHub({ logs, personalityKey, onSimulateNudge }: RemindersHubProps) {
  const [config, setConfig] = useState<ReminderConfig>(() => {
    const saved = localStorage.getItem('aqua_reminders');
    return saved ? JSON.parse(saved) : DEFAULT_REMINDER_CONFIG;
  });

  const [testNotification, setTestNotification] = useState<string | null>(null);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('aqua_reminders', JSON.stringify(config));
  }, [config]);

  // Analyze silent dehydration lapse hours actively using current state
  const lapseIndex = useMemo(() => {
    return identifyLapseWindows(logs);
  }, [logs]);

  const activeCoach = PERSONALITIES[personalityKey as any] || PERSONALITIES.buddy;

  // Custom nudge phrases according to personality
  const getNudgeText = (coach: CoachPersonalityConfig) => {
    switch (coach.id) {
      case 'buddy':
        return "Hey! Sam here. Just checking in! Time for a quick splash of pure water to keep that energy metric up! 😊🥤";
      case 'expert':
        return "Nudge: Cellular Osmotic warning. Interstitial fluid volume is dropping slightly below homeostatic index. Replenish with 250ml water now. 🩺";
      case 'trainer':
        return "LET'S WORK! Grab that shaker bottle right now! Hydro-fuel your muscles for peak aerobic clearing. Stay locked in! Boom! ⚡";
      case 'zen':
        return "Take a deep breath and clear your mind. Let a glass of Cool Water flow through you, washing away fatigue as a peaceful morning ritual. 🍃";
      default:
        return "Aqua Reminder: Keep track of your daily hydrationbaseline limit!";
    }
  };

  const handleToggleEnable = () => {
    setConfig(prev => ({ ...prev, enabled: !prev.enabled }));
  };

  const handleChangeFrequency = (f: number) => {
    setConfig(prev => ({ ...prev, frequencyHours: f }));
  };

  const handleToggleAdaptive = () => {
    setConfig(prev => ({ ...prev, adaptiveMode: !prev.adaptiveMode }));
  };

  const handleToggleSound = () => {
    setConfig(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  // Triggers visual sliding nudge emulator
  const triggerTestNudge = () => {
    const text = getNudgeText(activeCoach);
    setTestNotification(text);
    if (onSimulateNudge) {
      onSimulateNudge(text);
    }

    // Play slight simulated chime sound using web audio synth if sound is enabled
    if (config.soundEnabled) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Chime sound node creation
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5 point
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5 point
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5 point

        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      } catch (err) {
        // audio play permission blocked or not supported
      }
    }

    setTimeout(() => {
      setTestNotification(null);
    }, 5000);
  };

  return (
    <div id="smart-reminders-panel" className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-8 relative overflow-hidden">
      
      {/* Visual background atmospheric elements */}
      <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-[#E8E4D9]/40 blur-3xl opacity-30 pointer-events-none" />

      {/* Title block */}
      <div className="flex justify-between items-start border-b border-[#1A1A1A]/10 pb-6 mb-6">
        <div className="space-y-1">
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase font-mono text-[#1A1A1A]/50 flex items-center gap-1.5">
            <Volume2 size={12} className="text-[#1A1A1A]/60" />
            Homeostatic Metronomes
          </span>
          <h2 className="text-xl font-serif italic font-bold">Smart Reminder System</h2>
          <p className="text-xs text-[#1A1A1A]/50">Customized scheduling with neural habit learning models</p>
        </div>

        {/* Master Active Status Selector */}
        <button
          onClick={handleToggleEnable}
          className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-widest font-mono uppercase transition-all cursor-pointer border ${
            config.enabled 
              ? 'bg-[#1A1A1A] text-white border-transparent' 
              : 'bg-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A] border-[#1A1A1A]/20'
          }`}
        >
          {config.enabled ? 'Reminders Active' : 'Muted'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Left Column Settings */}
        <div className="space-y-6">
          
          {/* Custom Frequency selectors */}
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Custom Frequency</label>
              <span className="text-xs font-mono font-bold text-[#1A1A1A]">Every {config.frequencyHours} hrs</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {[1, 1.5, 2, 3].map((f) => (
                <button
                  key={f}
                  type="button"
                  disabled={!config.enabled}
                  onClick={() => handleChangeFrequency(f)}
                  className={`py-2 px-1.5 text-xs font-mono rounded-lg border text-center transition-all cursor-pointer ${
                    config.frequencyHours === f && config.enabled
                      ? 'bg-[#1A1A1A] text-white border-transparent font-bold' 
                      : 'bg-white/40 border-[#1A1A1A]/10 text-[#1A1A1A]/80 hover:bg-white disabled:opacity-30'
                  }`}
                >
                  {f}h
                </button>
              ))}
            </div>
          </div>

          {/* Active daylight waking window selectors */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Wake Hour</label>
              <select
                disabled={!config.enabled}
                value={config.startHour}
                onChange={(e) => setConfig(prev => ({ ...prev, startHour: Number(e.target.value) }))}
                className="w-full text-xs p-2 border border-[#1A1A1A]/10 bg-white/40 rounded-lg text-[#1A1A1A] focus:outline-hidden focus:border-[#1A1A1A] disabled:opacity-30 font-medium font-mono"
              >
                {Array.from({ length: 12 }, (_, i) => i + 5).map(h => (
                  <option key={h} value={h}>{h < 12 ? `${h}:00 AM` : `${h - 12 || 12}:00 PM`}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Sleep Hour</label>
              <select
                disabled={!config.enabled}
                value={config.endHour}
                onChange={(e) => setConfig(prev => ({ ...prev, endHour: Number(e.target.value) }))}
                className="w-full text-xs p-2 border border-[#1A1A1A]/10 bg-white/40 rounded-lg text-[#1A1A1A] focus:outline-hidden focus:border-[#1A1A1A] disabled:opacity-30 font-medium font-mono"
              >
                {Array.from({ length: 10 }, (_, i) => i + 17).map(h => (
                  <option key={h} value={h}>{h === 24 ? '12:00 AM (Mid)' : `${h - 12}:00 PM`}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggle elements */}
          <div className="space-y-3 pt-2">
            {/* Sound switch */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans font-semibold text-[#1A1A1A]/80 flex flex-col">
                <span>Sound Chime alerts</span>
                <span className="text-[10px] text-[#1A1A1A]/40 font-mono">Play gentle chime tone</span>
              </span>
              <input 
                type="checkbox"
                disabled={!config.enabled}
                checked={config.soundEnabled}
                onChange={handleToggleSound}
                className="accent-[#1A1A1A] w-4 h-4 cursor-pointer disabled:opacity-30"
              />
            </div>

            {/* AI Learning toggle */}
            <div className="flex items-center justify-between border-t border-[#1A1A1A]/5 pt-3">
              <span className="text-xs font-sans font-semibold text-[#1A1A1A]/80 flex flex-col">
                <span className="flex items-center gap-1">
                  AI Schedule Adjustment
                  <Sparkles size={11} className="text-[#1A1A1A]/60" />
                </span>
                <span className="text-[10px] text-[#1A1A1A]/40 font-mono">Auto shift scheduling to cover gaps</span>
              </span>
              <input 
                type="checkbox"
                disabled={!config.enabled}
                checked={config.adaptiveMode}
                onChange={handleToggleAdaptive}
                className="accent-[#1A1A1A] w-4 h-4 cursor-pointer disabled:opacity-30"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={triggerTestNudge}
            className="w-full flex items-center justify-center gap-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/95 active:scale-98 text-[#F9F7F2] py-2.5 rounded-xl text-[10px] font-mono uppercase tracking-widest cursor-pointer border border-transparent shadow-xs transition-all"
          >
            Test Visual Nudge Now
          </button>

        </div>

        {/* Right Column Custom Machine Learning & Simulated Nudge Analysis */}
        <div className="space-y-4">
          
          {/* AI schedule analysis status block */}
          <div className="p-5 rounded-xl border border-[#1A1A1A]/15 bg-[#E8E4D9]/60 flex flex-col justify-between space-y-4">
            <div className="flex gap-2.5 items-start">
              <Sparkles className="text-[#1A1A1A]/70 shrink-0 mt-0.5" size={14} />
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1A1A1A]">AI Bio-Schedule Analysis</h4>
                <p className="text-[11px] text-[#1A1A1A]/70 leading-relaxed font-sans font-medium">
                  By reviewing your consumption telemetry over time, we estimate your homeostatic retention rates relative to current clock hours.
                </p>
              </div>
            </div>

            {/* Results */}
            {config.adaptiveMode && config.enabled ? (
              <div className="space-y-3 pt-3 border-t border-[#1A1A1A]/10">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-900 bg-amber-900/5 p-2 rounded-lg border border-amber-950/10">
                  <AlertCircle size={13} className="shrink-0" />
                  <div>
                    <span className="font-bold uppercase text-[9px]">Lapse warning: </span>
                    <span>{lapseIndex.startHour}:00 - {lapseIndex.endHour}:00</span>
                  </div>
                </div>
                
                <p className="text-[10.5px] italic text-[#1A1A1A]/60 leading-snug">
                  "Our smart estimator notes you barely record water logs in this diurnal slot. Reminders have been shifted to prioritize gentle nudges in this post-lunch lapse zone."
                </p>
              </div>
            ) : (
              <div className="text-[10.5px] text-[#1A1A1A]/40 text-center py-2 font-mono italic">
                Enable AI Adaptive Adjustment to unlock telemetry learning
              </div>
            )}
          </div>

          {/* Quick FAQ info block */}
          <div className="p-4 rounded-lg bg-white/40 border border-[#1A1A1A]/10 text-[10px] leading-relaxed text-[#1A1A1A]/70 font-sans font-medium flex items-start gap-2">
            <HelpCircle size={14} className="text-[#1A1A1A]/50 shrink-0 mt-0.5" />
            <p>
              <strong>System Logic:</strong> When Active Daylight schedules are met, we queue reminder tasks. The intelligent scheduler checks that you didn't drink during that period. If you did, standard clocks reset automatically!
            </p>
          </div>

        </div>

      </div>

      {/* Floating sliding toast notification display */}
      <AnimatePresence>
        {testNotification && (
          <motion.div
            initial={{ opacity: 0, x: 50, y: 50 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-white/95 backdrop-blur-md border border-[#1A1A1A]/20 shadow-xl rounded-xl p-4 flex gap-3.5 items-start pointer-events-auto"
          >
            <span className="text-2xl p-2 bg-[#F9F7F2] border border-[#1A1A1A]/10 rounded-lg shadow-inner shrink-0 leading-none">
              {activeCoach.avatar}
            </span>
            <div className="space-y-1">
              <div className="flex justify-between items-baseline">
                <p className="text-xs font-serif font-bold text-[#1A1A1A]">{activeCoach.name}</p>
                <span className="text-[8px] font-mono uppercase bg-[#1A1A1A] text-[#F9F7F2] px-1 rounded-sm">Coach alert</span>
              </div>
              <p className="text-xs text-[#1A1A1A]/80 leading-relaxed">
                {testNotification}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
