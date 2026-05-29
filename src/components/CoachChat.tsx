import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Sparkles, MessageCircle, RefreshCw, HelpCircle, 
  ChevronRight, Smile, Briefcase, Zap, Moon, AlertOctagon 
} from 'lucide-react';
import { ChatMessage, CoachPersonality, PERSONALITIES, UserProfile, WaterLog } from '../types';

interface CoachChatProps {
  profile: UserProfile;
  currentLogs: WaterLog[];
  targetGoal: number;
  selectedPersonality: CoachPersonality;
  onSetSelectedPersonality: (p: CoachPersonality) => void;
}

export function CoachChat({ profile, currentLogs, targetGoal, selectedPersonality, onSetSelectedPersonality }: CoachChatProps) {
  const [messages, setMessages] = useState<Record<CoachPersonality, ChatMessage[]>>({
    buddy: [],
    expert: [],
    trainer: [],
    zen: []
  });
  const [inputValue, setInputValue] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const activeCoach = PERSONALITIES[selectedPersonality];
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Suggestion chips based on personality
  const getSuggestions = (p: CoachPersonality) => {
    switch (p) {
      case 'buddy': return [
        'How can I build a solid water habit?',
        'Are there fun hydration challenges we can try?',
        'Does tea count as water?'
      ];
      case 'expert': return [
        'How does dehydration affect my mental focus?',
        'Tell me about electrolyte osmolality.',
        'What are early signposts of chronic cell dehydration?'
      ];
      case 'trainer': return [
        'How do I calculate hydration for high heat?',
        'Tell me about muscle performance and hydration.',
        'Is sports drink better than water after sweat?'
      ];
      case 'zen': return [
        'How can I make drinking water a mindful ritual?',
        'Can hydration help relieve anxiety?',
        'Explain water clearance and inner flow.'
      ];
    }
  };

  const currentCoachChat = messages[selectedPersonality];

  // Initialize coach with standard profile greeting
  useEffect(() => {
    if (messages[selectedPersonality].length === 0) {
      setMessages(prev => ({
        ...prev,
        [selectedPersonality]: [
          {
            id: 'greeting',
            role: 'model',
            text: PERSONALITIES[selectedPersonality].greeting,
            timestamp: new Date().toISOString()
          }
        ]
      }));
    }
  }, [selectedPersonality]);

  // Scroll to bottom when messages changes
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentCoachChat, isSending]);

  // Calculate stats to pass to the API
  const totalLogged = currentLogs.reduce((sum, log) => sum + log.amount, 0);
  const netLogged = currentLogs.reduce((sum, log) => sum + log.netHydration, 0);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;

    setErrorText(null);
    const userMessage: ChatMessage = {
      id: Math.random().toString(),
      role: 'user',
      text: text,
      timestamp: new Date().toISOString()
    };

    // Update state to render user's message immediately
    const updatedMessages = [...currentCoachChat, userMessage];
    setMessages(prev => ({
      ...prev,
      [selectedPersonality]: updatedMessages
    }));

    setInputValue('');
    setIsSending(true);

    try {
      // Map to Gemini roles
      const apiHistory = updatedMessages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        text: msg.text
      }));

      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: apiHistory,
          profile,
          currentLogs,
          targetGoal,
          totalLogged,
          netLogged,
          personality: activeCoach
        })
      });

      const data = await res.json();
      if (data.error) {
        setErrorText(data.error);
      } else if (data.text) {
        const coachMessage: ChatMessage = {
          id: Math.random().toString(),
          role: 'model',
          text: data.text,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => ({
          ...prev,
          [selectedPersonality]: [...updatedMessages, coachMessage]
        }));
      }
    } catch (err: any) {
      setErrorText("Oops, I lost connection to the server. Please verify your internet and check if your Gemini keys are loaded under Settings.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSuggestClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const getCoachAvatarColor = (p: CoachPersonality) => {
    switch (p) {
      case 'buddy': return 'bg-amber-100/50 border-amber-200 text-[#1A1A1A]';
      case 'expert': return 'bg-blue-100/50 border-blue-200 text-[#1A1A1A]';
      case 'trainer': return 'bg-rose-100/50 border-rose-200 text-[#1A1A1A]';
      case 'zen': return 'bg-emerald-100/50 border-emerald-200 text-[#1A1A1A]';
    }
  };

  return (
    <div id="ai-coach-chat-card" className="bg-white/45 border border-[#1A1A1A]/10 rounded-2xl p-6 h-full flex flex-col justify-between relative overflow-hidden">
      <div className="space-y-4 flex-1 flex flex-col justify-between min-h-[450px]">
        {/* Coach Character Selector Header */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <MessageCircle size={14} className="text-[#1A1A1A]/70" />
              <h2 className="text-base font-serif italic font-bold text-[#1A1A1A]">AI Hydration Coach</h2>
            </div>
            <span className="text-[9px] bg-[#1A1A1A]/5 border border-[#1A1A1A]/10 px-2 py-0.5 rounded-md font-mono font-bold uppercase text-[#1A1A1A]/50">
              Personalities
            </span>
          </div>

          {/* Coach Buttons Selector Grid */}
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(PERSONALITIES) as CoachPersonality[]).map((key) => {
              const coach = PERSONALITIES[key];
              const isSelected = selectedPersonality === key;
              return (
                <button
                  key={key}
                  onClick={() => {
                    onSetSelectedPersonality(key);
                    setErrorText(null);
                  }}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A1A1A] text-white border-transparent font-bold'
                      : 'bg-white/50 border-[#1A1A1A]/10 text-slate-500 hover:bg-white'
                  }`}
                >
                  <span className="text-base mb-0.5">{coach.avatar}</span>
                  <span className="text-[9px] font-mono tracking-wider text-center leading-normal truncate w-full uppercase">
                    {coach.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Persona Card */}
          <div className="p-3 bg-[#E8E4D9]/40 rounded-xl border border-[#1A1A1A]/5 flex items-center gap-2.5">
            <span className={`text-xl p-1.5 rounded-lg border shrink-0 ${getCoachAvatarColor(selectedPersonality)}`}>
              {activeCoach.avatar}
            </span>
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-serif font-bold text-[#1A1A1A] leading-none">{activeCoach.name}</p>
              <p className="text-[9px] text-[#1A1A1A]/70 uppercase tracking-widest font-mono font-bold leading-none">{activeCoach.tagline}</p>
              <p className="text-[11px] text-[#1A1A1A]/60 italic font-serif leading-none truncate mt-1">{activeCoach.description}</p>
            </div>
          </div>
        </div>

        {/* Messaging Box Panel */}
        <div className="flex-1 bg-white/40 border border-[#1A1A1A]/10 rounded-xl my-3 p-4 overflow-y-auto max-h-[350px] min-h-[220px] flex flex-col gap-3 relative">
          {currentCoachChat.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
              }`}
            >
              {/* Sender Tag */}
              <span className="text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold mb-0.5 font-mono">
                {msg.role === 'user' ? 'Telemetry Node' : activeCoach.name}
              </span>

              {/* Message bubble */}
              <div
                className={`text-xs p-3 rounded-lg leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#1A1A1A] text-[#F9F7F2]'
                    : 'bg-[#E8E4D9]/50 border border-[#1A1A1A]/5 text-[#1A1A1A] font-medium'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Loader when thinking */}
          {isSending && (
            <div className="mr-auto items-start flex flex-col">
              <span className="text-[9px] text-[#1A1A1A]/40 font-mono tracking-widest uppercase mb-1">
                {activeCoach.name} is synthesizing...
              </span>
              <div className="bg-[#E8E4D9]/50 border border-[#1A1A1A]/5 p-2 rounded-lg flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-[#1A1A1A]/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-[#1A1A1A]/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-[#1A1A1A]/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          {/* Scroll bottom helper anchor */}
          <div ref={chatBottomRef} />
        </div>

        {/* Error Warning display */}
        {errorText && (
          <div className="text-xs text-red-800 bg-red-50 border border-red-100 rounded-lg p-3 flex gap-2 mb-3">
            <AlertOctagon size={14} className="text-red-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{errorText}</p>
          </div>
        )}

        {/* Suggestion Chips and Custom Input Forms */}
        <div className="space-y-3">
          {/* Suggestions row */}
          <div className="space-y-1">
            <p className="text-[9px] font-bold text-[#1A1A1A]/40 uppercase tracking-[0.2em] font-mono">Suggested Inquiries:</p>
            <div className="flex flex-wrap gap-1">
              {getSuggestions(selectedPersonality).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSuggestClick(opt)}
                  disabled={isSending}
                  className="bg-[#F9F7F2]/60 hover:bg-[#F9F7F2]/90 text-[10px] font-bold text-[#1A1A1A]/70 px-3 py-1.5 rounded-lg border border-[#1A1A1A]/10 text-left transition-colors cursor-pointer leading-tight max-w-full truncate"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat text box */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={`Synthesize dynamic prompt to ${activeCoach.name.split(' ')[0]}...`}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage(inputValue);
              }}
              disabled={isSending}
              className="flex-1 text-xs px-3 py-2 border border-[#1A1A1A]/10 focus:outline-hidden focus:border-[#1A1A1A] rounded-lg bg-white/40 text-[#1A1A1A] placeholder:text-slate-400"
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              disabled={isSending || !inputValue.trim()}
              className="bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 disabled:opacity-40 text-white p-2 px-3 rounded-lg transition-all cursor-pointer"
            >
              <Send size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
