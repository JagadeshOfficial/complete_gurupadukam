import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { LANGUAGE_OPTIONS } from '../translations';
import { Globe, ArrowRight, Sparkles, CheckCircle2, ShieldCheck, Flame } from 'lucide-react';

export const OnboardingFlow: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { setLanguage, language } = useAppContext();
  const navigate = useNavigate();

  // Onboarding Phases: 'splash' -> 'language' -> 'done'
  const [phase, setPhase] = useState<'splash' | 'language' | 'done'>('splash');
  const [selectedLangCode, setSelectedLangCode] = useState<string>(language || 'te');
  const [progress, setProgress] = useState(0);

  // Play Sacred Solfeggio Om Chime sound on splash load
  const playSacredChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, ctx.currentTime); // 432 Hz Solfeggio Sacred Frequency
      osc.frequency.exponentialRampToValueAtTime(108, ctx.currentTime + 1.8);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.8);
    } catch (e) {
      console.warn('Audio Context failed to play chime:', e);
    }
  };

  useEffect(() => {
    if (phase === 'splash') {
      playSacredChime();

      // Smooth progress animation 0 -> 100%
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setPhase('language'), 300);
            return 100;
          }
          return prev + 4;
        });
      }, 70);

      return () => clearInterval(interval);
    }
  }, [phase]);

  const handleSelectLanguage = (code: string) => {
    setSelectedLangCode(code);
    setLanguage(code as any);
    setPhase('done');
    onComplete();
    navigate('/login');
  };

  if (phase === 'splash') {
    return (
      <div className="fixed inset-0 z-[9999] bg-gradient-to-b from-[#2E030E] via-[#5C0A20] to-[#1C0209] text-white flex flex-col items-center justify-center p-6 text-center font-sans overflow-hidden">
        
        {/* Animated Background Rays & Gold Mandala */}
        <div className="absolute w-[600px] h-[600px] border border-[#C9943A]/20 rounded-full animate-spin-slow pointer-events-none"></div>
        <div className="absolute w-[450px] h-[450px] border border-dashed border-[#E8C27A]/30 rounded-full pointer-events-none"></div>
        <div className="absolute w-96 h-96 bg-[#C9943A]/15 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

        <div className="relative z-10 space-y-8 max-w-lg mx-auto">
          
          {/* Main Consecrated Emblem */}
          <div className="relative inline-block">
            
            {/* Glowing Golden Aura Ring */}
            <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-[#C9943A] via-[#E8C27A] to-[#C9943A] opacity-40 blur-md animate-pulse"></div>

            <div className="relative w-36 h-36 bg-gradient-to-b from-[#7A1228] to-[#380311] border-4 border-[#E8C27A] rounded-full flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.6)] mx-auto overflow-hidden group">
              <span className="text-4xl transform group-hover:scale-110 transition-transform">🙏</span>
              <span className="font-cinzel text-[9px] font-bold text-[#E8C27A] tracking-widest uppercase mt-1">
                SRI GURUPADUKĀM
              </span>
            </div>

            {/* Circular Logo Badge Overlay */}
            <img 
              src={LOGO_URL} 
              alt="Sri GuruPadukam Consecrated Logo" 
              className="w-12 h-12 rounded-full border-2 border-[#E8C27A] absolute -bottom-1 -right-1 bg-white p-0.5 shadow-xl"
            />
          </div>

          {/* Calligraphy Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-[#E8C27A]">
              <Sparkles size={16} />
              <span className="text-xs font-mono tracking-[0.3em] uppercase font-bold">SACRED VEDIC PORTAL</span>
              <Sparkles size={16} />
            </div>

            <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-[#E8C27A] tracking-widest uppercase drop-shadow-md">
              నమస్కారం • NAMASKARAM
            </h1>
            
            <p className="font-garamond text-base text-white/85 italic max-w-md mx-auto leading-relaxed">
              "100% Vetted Vaidika Lineage • Organic Sourced Samagri • Real-Time Consecration Passes"
            </p>
          </div>

          {/* Progress Bar & Status Text */}
          <div className="w-full max-w-xs mx-auto space-y-2 pt-2">
            <div className="flex justify-between items-center text-[10px] font-mono text-[#E8C27A]">
              <span>Consecrating Sacred Coordinates...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-black/40 border border-[#C9943A]/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#C9943A] to-[#E8C27A] transition-all duration-100 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Manual Enter Action Button */}
          <div className="pt-2">
            <button
              onClick={() => setPhase('language')}
              className="bg-gradient-to-r from-[#C9943A] to-[#E8C27A] hover:brightness-110 text-[#380311] font-cinzel font-extrabold text-xs uppercase px-8 py-3.5 rounded-2xl shadow-xl transition-all flex items-center gap-2 mx-auto cursor-pointer"
            >
              <span>Enter Sacred Portal</span> <ArrowRight size={16} />
            </button>
          </div>

        </div>

        <div className="absolute bottom-6 inset-x-0 text-center text-[10px] font-mono text-white/50">
          Sri GuruPadukām Consecrated Ecosystem • 2026
        </div>
      </div>
    );
  }

  if (phase === 'language') {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#FAF4EE] flex flex-col items-center justify-center p-6 text-center font-sans overflow-y-auto">
        <div className="max-w-2xl w-full bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-10 shadow-2xl my-auto space-y-6 text-left relative">
          
          <div className="border-b border-[#E8DCC4] pb-4 flex items-center justify-between">
            <div>
              <span className="bg-[#FAF6F0] text-[#5C0A20] text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-[#C9943A]/30 inline-block mb-1">
                STEP 2 OF 3 • LANGUAGE SELECTION
              </span>
              <h2 className="font-cinzel text-xl font-bold text-[#5C0A20]">
                నమస్కారం! Choose Your Sacred Language
              </h2>
              <p className="text-xs text-[#1F1815]/70">
                Select your language for Paduka AI Shastra guidance, audio calls, and booking passes.
              </p>
            </div>
            <Globe size={28} className="text-[#C9943A] shrink-0" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {LANGUAGE_OPTIONS.map((lang) => {
              const isSelected = selectedLangCode === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-[#5C0A20] text-white border-[#5C0A20] shadow-md scale-105'
                      : 'bg-[#FAF6F0] text-[#1F1815] border-[#E8DCC4] hover:border-[#C9943A] hover:bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm font-cinzel">{lang.nativeName}</span>
                    {isSelected && <CheckCircle2 size={16} className="text-[#E8C27A]" />}
                  </div>
                  <span className={`text-[10px] font-mono ${isSelected ? 'text-[#E8C27A]' : 'text-[#1F1815]/60'}`}>
                    {lang.label} ({lang.code.toUpperCase()})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex justify-between items-center border-t border-[#E8DCC4] text-xs">
            <span className="text-[10px] text-[#1F1815]/60 font-mono">
              ✦ Selected: <strong>{LANGUAGE_OPTIONS.find(l => l.code === selectedLangCode)?.nativeName}</strong>
            </span>
            <button
              onClick={() => handleSelectLanguage(selectedLangCode)}
              className="bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs px-6 py-2.5 rounded-xl shadow cursor-pointer uppercase tracking-wider flex items-center gap-1.5"
            >
              <span>Continue to Login →</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return null;
};
