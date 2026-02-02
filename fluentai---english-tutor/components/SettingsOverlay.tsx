
import React from 'react';
import { Difficulty, TutorPersonality } from '../types';

interface SettingsOverlayProps {
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  personality: TutorPersonality;
  setPersonality: (p: TutorPersonality) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SettingsOverlay: React.FC<SettingsOverlayProps> = ({
  difficulty, setDifficulty, personality, setPersonality, isOpen, onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-black/5 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-[#1C1C1E]">Settings</h2>
          <button onClick={onClose} className="p-2 bg-[#F2F2F7] rounded-full hover:bg-[#E5E5EA] transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#1C1C1E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-8">
          <div>
            <label className="text-[11px] font-bold text-black/40 uppercase tracking-widest mb-3 block">Level</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(Difficulty).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`py-3 px-2 rounded-xl text-xs font-bold transition-all ${
                    difficulty === d ? 'bg-[#87A96B] text-white shadow-md' : 'bg-[#F2F2F7] text-[#1C1C1E]/60 hover:bg-[#E5E5EA]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-black/40 uppercase tracking-widest mb-3 block">Personality</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(TutorPersonality).map((p) => (
                <button
                  key={p}
                  onClick={() => setPersonality(p)}
                  className={`py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                    personality === p ? 'bg-[#87A96B] text-white shadow-md' : 'bg-[#F2F2F7] text-[#1C1C1E]/60 hover:bg-[#E5E5EA]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-10 py-4 bg-[#1C1C1E] text-white font-bold rounded-2xl hover:opacity-90 active:scale-[0.98] transition-all"
        >
          Confirm
        </button>
        <div className="h-4 sm:hidden" />
      </div>
    </div>
  );
};

export default SettingsOverlay;
