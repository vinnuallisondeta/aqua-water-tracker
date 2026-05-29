import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Sparkles, Coffee, Droplet, Activity, GlassWater, 
  Apple, CupSoda, Wine, Beer, Check, Info, AlertTriangle, Send 
} from 'lucide-react';
import { FluidType, FLUIDS_CONFIG } from '../types';

interface IntakeFormProps {
  onAddLog: (amount: number, type: FluidType, notes?: string) => void;
}

export function IntakeForm({ onAddLog }: IntakeFormProps) {
  // Manual tracking state
  const [selectedType, setSelectedType] = useState<FluidType>('water');
  const [customAmount, setCustomAmount] = useState<number>(250);
  const [customNote, setCustomNote] = useState<string>('');

  // AI parser state
  const [aiText, setAiText] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [parsedItems, setParsedItems] = useState<Array<{ amount: number; type: FluidType; notes: string }> | null>(null);

  const presets = [150, 250, 330, 500, 750, 1000];

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (customAmount <= 0) return;
    onAddLog(customAmount, selectedType, customNote.trim() || undefined);
    setCustomNote('');
  };

  const handleQuickPreset = (amount: number) => {
    setCustomAmount(amount);
  };

  const handleAiParse = async () => {
    if (!aiText.trim()) return;
    setIsParsing(true);
    setAiFeedback(null);
    setParsedItems(null);

    try {
      const res = await fetch('/api/coach/parse-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: aiText,
          localTime: new Date().toISOString()
        })
      });
      const data = await res.json();
      
      if (data.error) {
        setAiFeedback(data.error);
      } else {
        setAiFeedback(data.feedback);
        if (data.items && data.items.length > 0) {
          setParsedItems(data.items);
        } else {
          setAiFeedback("Hrm, I couldn't identify any beverage logs in that statement. Try saying something like: 'I drank a big glass of cold water' or 'had 2 cups of coffee'.");
        }
      }
    } catch (err: any) {
      setAiFeedback("Failed to parse language input. Make sure the server and Gemini API keys are fully loaded.");
    } finally {
      setIsParsing(false);
    }
  };

  const confirmAiAdd = () => {
    if (!parsedItems) return;
    parsedItems.forEach(item => {
      onAddLog(item.amount, item.type, item.notes);
    });
    setParsedItems(null);
    setAiFeedback(null);
    setAiText('');
  };

  const getIcon = (type: FluidType) => {
    switch (type) {
      case 'water': return <Droplet size={18} />;
      case 'sports_drink': return <Activity size={18} />;
      case 'milk': return <GlassWater size={18} />;
      case 'juice': return <Apple size={18} />;
      case 'tea': return <CupSoda size={18} />;
      case 'coffee': return <Coffee size={18} />;
      case 'soda': return <Wine size={18} />;
      case 'alcohol': return <Beer size={18} />;
    }
  };

  return (
    <div id="intake-form-section" className="grid grid-cols-1 md:grid-cols-2 gap-8">
      
      {/* Container 1: Manual Logger */}
      <div id="manual-logger-card" className="bg-[#E8E4D9]/60 border border-[#1A1A1A]/10 rounded-2xl p-6 flex flex-col justify-between">
        <form onSubmit={handleManualAdd} className="space-y-4">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A]">Manual Log</h2>
            <span className="text-[9px] font-mono font-bold tracking-widest uppercase bg-[#1A1A1A]/5 text-[#1A1A1A] py-1 px-2.5 rounded-md border border-[#1A1A1A]/5">
              {FLUIDS_CONFIG[selectedType].label} selection
            </span>
          </div>

          {/* Liquid Type Grid */}
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(FLUIDS_CONFIG) as FluidType[]).map((type) => {
              const conf = FLUIDS_CONFIG[type];
              const isSelected = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-[#1A1A1A] text-white border-transparent shadow-xs scale-102 font-bold' 
                      : 'bg-white/40 border-[#1A1A1A]/10 hover:bg-white text-slate-700'
                  }`}
                >
                  <div className="mb-0.5">{getIcon(type)}</div>
                  <span className="text-[10px] tracking-tight text-center leading-tight truncate w-full capitalize font-medium">
                    {conf.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick presets row */}
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Volume Presets</label>
            <div className="grid grid-cols-6 gap-1">
              {presets.map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => handleQuickPreset(ml)}
                  className={`py-1 text-[10px] font-bold font-mono rounded-lg border transition-all cursor-pointer ${
                    customAmount === ml 
                      ? 'bg-[#1A1A1A] border-transparent text-white' 
                      : 'bg-white/50 border-[#1A1A1A]/10 text-slate-700 hover:bg-white'
                  }`}
                >
                  {ml}
                </button>
              ))}
            </div>
          </div>

          {/* Slider for precision */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">
              <span className="font-bold">Precision Volume</span>
              <span className="font-bold text-[#1A1A1A]">{customAmount} ml</span>
            </div>
            <input 
              type="range" 
              min={50} 
              max={2000} 
              step={25}
              value={customAmount} 
              onChange={(e) => setCustomAmount(Number(e.target.value))}
              className="w-full h-1 bg-[#1A1A1A]/10 rounded-lg appearance-none cursor-pointer accent-[#1A1A1A]"
            />
          </div>

          {/* Optional Note */}
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-mono">Log Notes (Optional)</label>
            <input 
              type="text" 
              placeholder="e.g. ice water with lemon, organic drip coffee"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/20 focus:border-[#1A1A1A] focus:outline-hidden rounded-xl bg-white/40 placeholder:text-slate-400 font-medium text-[#1A1A1A]"
            />
          </div>

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 active:scale-98 text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer text-xs uppercase tracking-widest font-mono border border-transparent"
          >
            <Plus size={14} /> Log {customAmount}ml of {FLUIDS_CONFIG[selectedType].label}
          </button>
        </form>
      </div>

      {/* Container 2: AI Natural Language Logger */}
      <div id="ai-logger-card" className="bg-[#1A1A1A] text-[#F9F7F2] rounded-2xl p-6 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="text-[#E8E4D9]" size={16} />
              <h2 className="text-lg font-serif italic font-bold">Natural Language Log</h2>
            </div>
            <span className="text-[9px] bg-[#F9F7F2]/10 text-[#F9F7F2]/80 font-mono tracking-widest uppercase font-bold px-2 py-0.5 rounded-sm border border-[#F9F7F2]/10">
              AI ENGINE
            </span>
          </div>
          <p className="text-xs text-[#F9F7F2]/60 leading-relaxed font-light">
            Did you consume multiple drinks? Describe them conversationally and our coach will compute the clearance and net volumes instantly.
          </p>

          <div className="relative">
            <textarea 
              rows={3}
              placeholder="e.g. 'I had a double espresso coffee, and then logged a pint of lager beer with lunch.'"
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              className="w-full text-xs p-3 bg-black/40 border border-[#F9F7F2]/10 rounded-xl focus:outline-hidden focus:border-[#F9F7F2]/40 text-[#F9F7F2] placeholder:text-[#F9F7F2]/30 font-medium"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isParsing || !aiText.trim()}
              onClick={handleAiParse}
              className="flex items-center gap-2 bg-[#F9F7F2] hover:bg-[#F9F7F2]/90 text-[#1A1A1A] font-bold py-2 px-3.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all disabled:opacity-30 cursor-pointer"
            >
              {isParsing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-[#1A1A1A]/30 border-t-[#1A1A1A] rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Send size={10} /> Extract Fluids
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI parsing results feedback panel */}
        <AnimatePresence mode="wait">
          {(aiFeedback || parsedItems) && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="mt-4 p-4 rounded-xl bg-black/40 border border-[#F9F7F2]/10 space-y-3 relative overflow-hidden"
            >
              <div className="flex items-start gap-2 text-xs">
                <Info size={12} className="text-[#E8E4D9] shrink-0 mt-0.5" />
                <div className="space-y-2 w-full">
                  <p className="text-[#F9F7F2]/80 leading-relaxed italic text-[11px] font-serif">
                    "{aiFeedback}"
                  </p>
                  
                  {parsedItems && parsedItems.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-[#F9F7F2]/10">
                      <p className="text-[8px] font-bold text-[#F9F7F2]/40 uppercase tracking-[0.2em] font-mono">Parsed elements:</p>
                      <div className="space-y-1">
                        {parsedItems.map((item, id) => {
                          const conf = FLUIDS_CONFIG[item.type];
                          return (
                            <div key={id} className="flex items-center justify-between text-xs bg-black/25 border border-[#F9F7F2]/5 py-1 px-2.5 rounded-md text-[11px]">
                              <span className="capitalize text-[#F9F7F2]/80 font-medium">{item.notes}</span>
                              <span className="font-bold text-[#F9F7F2] font-mono">
                                {item.amount} ml
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      
                      <button
                        type="button"
                        onClick={confirmAiAdd}
                        className="w-full flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-[10px] tracking-widest font-mono uppercase transition-all cursor-pointer"
                      >
                        <Check size={12} /> Confirm Log Entries
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
