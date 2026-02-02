
import React, { useState } from 'react';

interface NewChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, topic: string) => void;
}

const PRESET_TOPICS = [
  "Travel & Tourism",
  "Job Interview Prep",
  "Technology & Future",
  "Hobbies & Interests",
  "Literature & Arts",
  "Daily Life & Routines"
];

const NewChatOverlay: React.FC<NewChatOverlayProps> = ({ isOpen, onClose, onCreate }) => {
  const [title, setTitle] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  if (!isOpen) return null;

  const handleCreate = () => {
    const finalTopic = isCustom ? customTopic : selectedTopic;
    const finalTitle = title.trim() || (finalTopic || 'New Conversation');
    onCreate(finalTitle, finalTopic || 'General Conversation');
    setTitle('');
    setSelectedTopic('');
    setCustomTopic('');
    setIsCustom(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-black/5 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-[#1C1C1E]">New Chat</h2>
          <button onClick={onClose} className="p-2 bg-[#F2F2F7] rounded-full hover:bg-[#E5E5EA]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#1C1C1E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-[11px] font-bold text-black/40 uppercase tracking-widest mb-2 block">Chat Title</label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My London Trip Prep"
              className="w-full bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#87A96B]/20"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-black/40 uppercase tracking-widest mb-2 block">Choose a Topic</label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {PRESET_TOPICS.map((topic) => (
                <button
                  key={topic}
                  onClick={() => { setSelectedTopic(topic); setIsCustom(false); }}
                  className={`py-3 px-3 rounded-xl text-xs font-bold text-left transition-all ${
                    !isCustom && selectedTopic === topic ? 'bg-[#87A96B] text-white shadow-md' : 'bg-[#F2F2F7] text-[#1C1C1E]/60 hover:bg-[#E5E5EA]'
                  }`}
                >
                  {topic}
                </button>
              ))}
              <button
                onClick={() => setIsCustom(true)}
                className={`py-3 px-3 rounded-xl text-xs font-bold text-left transition-all ${
                  isCustom ? 'bg-[#87A96B] text-white shadow-md' : 'bg-[#F2F2F7] text-[#1C1C1E]/60 hover:bg-[#E5E5EA]'
                }`}
              >
                Custom Topic...
              </button>
            </div>

            {isCustom && (
              <textarea
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Describe what you want to talk about..."
                className="w-full bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#87A96B]/20 h-24 resize-none"
              />
            )}
          </div>
        </div>

        <button
          onClick={handleCreate}
          disabled={(!selectedTopic && !isCustom) || (isCustom && !customTopic.trim())}
          className="w-full mt-8 py-4 bg-[#87A96B] text-white font-bold rounded-2xl hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-30 disabled:scale-100"
        >
          Start Conversation
        </button>
        <div className="h-4 sm:hidden" />
      </div>
    </div>
  );
};

export default NewChatOverlay;
