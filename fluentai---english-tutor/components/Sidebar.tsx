
import React from 'react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenNewChatModal: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  sessions, currentSessionId, onSelect, onDelete, onOpenNewChatModal, isOpen, onClose
}) => {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed top-0 left-0 h-full w-72 bg-[#F2F2F7] border-r border-[#E5E5EA] z-[70] transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-6 pt-2 px-2">
            <h2 className="text-xl font-bold text-[#1C1C1E]">History</h2>
            <button onClick={onClose} className="lg:hidden p-1">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => { onOpenNewChatModal(); if (window.innerWidth < 1024 && sessions.length < 10) onClose(); }}
            disabled={sessions.length >= 10}
            className={`w-full py-3.5 mb-6 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all active:scale-[0.98] shadow-sm ${
              sessions.length >= 10 
              ? 'bg-[#E5E5EA] text-black/20 cursor-not-allowed' 
              : 'bg-[#87A96B] text-white hover:opacity-90'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Session {sessions.length}/10
          </button>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {sessions.map((session) => (
              <div 
                key={session.id}
                className={`group relative flex items-center p-3 rounded-xl transition-all cursor-pointer ${
                  currentSessionId === session.id 
                  ? 'bg-white shadow-sm ring-1 ring-black/5' 
                  : 'hover:bg-[#E5E5EA]/60'
                }`}
                onClick={() => { onSelect(session.id); if (window.innerWidth < 1024) onClose(); }}
              >
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${
                    currentSessionId === session.id ? 'text-[#1C1C1E]' : 'text-[#1C1C1E]/60'
                  }`}>
                    {session.title || 'Untitled Session'}
                  </p>
                  <p className="text-[9px] text-black/30 mt-0.5 truncate">
                    {session.topic}
                  </p>
                </div>
                
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(session.id); }}
                  className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E5EA] px-2 text-center">
            <p className="text-[10px] text-black/30 uppercase tracking-widest font-bold">Fluent AI Tutor</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
