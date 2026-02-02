
import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex flex-col mb-4 ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm border ${
          isUser
            ? 'bg-[#87A96B] text-white border-[#76945D] rounded-tr-none'
            : 'bg-white text-[#1C1C1E] border-[#E5E5EA] rounded-tl-none'
        }`}
      >
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{message.content}</p>
      </div>

      {message.correction && (
        <div className="mt-2 ml-1 mr-1 max-w-[85%] animate-in fade-in slide-in-from-top-1 duration-300">
          <div className="bg-[#87A96B]/10 border border-[#87A96B]/20 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-bold text-[#6D8A56] uppercase tracking-tighter">Correction</span>
            </div>
            <p className="text-sm text-[#4A5D3A] italic font-semibold">"{message.correction}"</p>
            {message.explanation && (
              <p className="text-[11px] text-[#1C1C1E]/60 mt-1 leading-tight">{message.explanation}</p>
            )}
          </div>
        </div>
      )}

      <span className="text-[9px] text-black/30 mt-1 px-1 font-medium">
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  );
};

export default ChatMessage;
