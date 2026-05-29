import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Save, RefreshCw, Info, Settings, User } from 'lucide-react';

interface SettingsPanelProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

// Compute water algorithm based on medical baseline factors
export function calculateSuggestedIntake(weight: number, age: number, activityLevel: 'sedentary' | 'moderate' | 'active', climate: 'cold' | 'moderate' | 'hot', gender: 'male' | 'female' | 'other'): number {
  if (weight <= 0) return 2000; // fallback standard

  // Base requirement: 35ml per kg of body weight
  let target = weight * 35;

  // Age based metabolic demand adjustments
  if (age < 30) {
    target += 100; // slightly higher
  } else if (age > 55) {
    target -= 150; // lower metabolic cellular hydration baseline
  }

  // Activity level sweat rate calculations
  if (activityLevel === 'moderate') {
    target += 350; // extra fluids for light movement
  } else if (activityLevel === 'active') {
    target += 750; // extra sweat replenishment
  }

  // Hot indices & climate sweat loss
  if (climate === 'hot') {
    target += 500; // hot weather sweating
  } else if (climate === 'cold') {
    target -= 150; // less respiratory/sweat water loss
  }

  // Gender baseline
  if (gender === 'male') {
    target += 200; // larger average muscle / cell mass
  }

  // Round into increments of 50ml
  return Math.round(target / 50) * 50;
}

export function SettingsPanel({ profile, onUpdateProfile }: SettingsPanelProps) {
  const [weight, setWeight] = useState<number>(profile.weight);
  const [age, setAge] = useState<number>(profile.age);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(profile.gender);
  const [activityLevel, setActivityLevel] = useState<'sedentary' | 'moderate' | 'active'>(profile.activityLevel);
  const [climate, setClimate] = useState<'cold' | 'moderate' | 'hot'>(profile.climate);
  const [customGoal, setCustomGoal] = useState<string>(profile.customGoal ? String(profile.customGoal) : '');

  const [suggested, setSuggested] = useState<number>(2000);
  const [useCustom, setUseCustom] = useState<boolean>(profile.customGoal !== null);

  useEffect(() => {
    const calculated = calculateSuggestedIntake(weight, age, activityLevel, climate, gender);
    setSuggested(calculated);
  }, [weight, age, activityLevel, climate, gender]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCustom = useCustom && customGoal ? Number(customGoal) : null;
    
    onUpdateProfile({
      weight,
      age,
      gender,
      activityLevel,
      climate,
      customGoal: parsedCustom,
    });
  };

  return (
    <div id="settings-panel-form" className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-8 flex flex-col justify-between">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A]">Biometric Profile</h2>
        </div>

        {/* Input variables */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Weight (kg)</label>
            <input 
              type="number"
              min={25}
              max={250}
              value={weight}
              onChange={(e) => setWeight(Math.max(1, Number(e.target.value)))}
              className="w-full text-xs px-3.5 py-2 border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/20 focus:border-[#1A1A1A] focus:outline-hidden rounded-xl bg-white/40 font-medium text-[#1A1A1A]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Age (years)</label>
            <input 
              type="number"
              min={5}
              max={110}
              value={age}
              onChange={(e) => setAge(Math.max(1, Number(e.target.value)))}
              className="w-full text-xs px-3.5 py-2 border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/20 focus:border-[#1A1A1A] focus:outline-hidden rounded-xl bg-white/40 font-medium text-[#1A1A1A]"
            />
          </div>
        </div>

        {/* Gender selector */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Biological Profile</label>
          <div className="grid grid-cols-3 gap-2">
            {(['male', 'female', 'other'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-2 text-[11px] font-mono font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                  gender === g 
                    ? 'bg-[#1A1A1A] text-white border-transparent' 
                    : 'bg-white/50 border-[#1A1A1A]/10 text-slate-700 hover:bg-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Level selection */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Daily Activity level</label>
          <div className="grid grid-cols-3 gap-2">
            {(['sedentary', 'moderate', 'active'] as const).map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActivityLevel(act)}
                className={`py-2 text-[11px] font-mono font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                  activityLevel === act 
                    ? 'bg-[#1A1A1A] text-white border-transparent' 
                    : 'bg-white/50 border-[#1A1A1A]/10 text-slate-700 hover:bg-white'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        {/* Climate level */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Environment climate</label>
          <div className="grid grid-cols-3 gap-2">
            {(['cold', 'moderate', 'hot'] as const).map((cl) => (
              <button
                key={cl}
                type="button"
                onClick={() => setClimate(cl)}
                className={`py-2 text-[11px] font-mono font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                  climate === cl 
                    ? 'bg-[#1A1A1A] text-white border-transparent' 
                    : 'bg-white/50 border-[#1A1A1A]/10 text-slate-700 hover:bg-white'
                }`}
              >
                {cl}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#1A1A1A]/10 my-4" />

        {/* Custom Target Switcher */}
        <div className="space-y-3 bg-[#E8E4D9]/60 p-4 rounded-xl border border-[#1A1A1A]/5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-[#1A1A1A] flex items-center gap-1.5">
              <User size={12} />
              Goal Override?
            </span>
            <input 
              type="checkbox"
              checked={useCustom}
              onChange={(e) => setUseCustom(e.target.checked)}
              className="accent-[#1A1A1A] w-4 h-4 cursor-pointer"
            />
          </div>

          {useCustom ? (
            <div className="space-y-1">
              <label className="text-[8px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono block">Custom volume goal (ml)</label>
              <input 
                type="number"
                min={500}
                max={10000}
                placeholder="2500"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                className="w-full text-xs px-3.5 py-1.5 border border-[#1A1A1A]/15 focus:border-[#1A1A1A] focus:outline-hidden rounded-lg bg-white font-mono font-bold text-[#1A1A1A]"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs py-1 text-[#1A1A1A]/80">
              <span className="font-serif italic font-medium">Suggested clinical dynamic target:</span>
              <span className="font-bold font-serif text-sm text-[#1A1A1A] underline">{suggested} ml / day</span>
            </div>
          )}
        </div>

        <button 
          type="submit"
          className="w-full mt-2 flex items-center justify-center gap-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 active:scale-98 text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer text-xs font-mono uppercase tracking-widest"
        >
          <Save size={14} /> Update Hydration Model
        </button>
      </form>
    </div>
  );
}
