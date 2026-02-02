
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Difficulty, TutorPersonality, ChatSession } from './types';
import { getTutorResponse } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import SettingsOverlay from './components/SettingsOverlay';
import Sidebar from './components/Sidebar';
import NewChatOverlay from './components/NewChatOverlay';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('fluent_ai_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    const savedId = localStorage.getItem('fluent_ai_current_id');
    return savedId || '';
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('fluent_ai_sessions', JSON.stringify(sessions));
    localStorage.setItem('fluent_ai_current_id', currentSessionId);
  }, [sessions, currentSessionId]);

  useEffect(() => {
    if (sessions.length === 0) {
      setIsNewChatModalOpen(true);
    } else if (!currentSessionId) {
      setCurrentSessionId(sessions[0].id);
    }
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentSession?.messages, isTyping]);

  const handleCreateNewChat = (title: string, topic: string) => {
    if (sessions.length >= 10) return;

    const newSession: ChatSession = {
      id: Date.now().toString(),
      title,
      topic,
      messages: [{
        id: 'welcome',
        role: 'assistant',
        content: `Hi! I'm your AI English coach. Let's talk about ${topic}. Ready to begin?`,
        timestamp: Date.now(),
      }],
      difficulty: Difficulty.INTERMEDIATE,
      personality: TutorPersonality.FRIENDLY,
      lastUpdate: Date.now(),
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setIsNewChatModalOpen(false);
  };

  const handleDeleteSession = (id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      return filtered;
    });
    if (currentSessionId === id) {
      setCurrentSessionId('');
    }
  };

  const updateSession = (updates: Partial<ChatSession>) => {
    setSessions(prev => prev.map(s => 
      s.id === currentSessionId ? { ...s, ...updates, lastUpdate: Date.now() } : s
    ));
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping || !currentSession) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...currentSession.messages, userMessage];
    updateSession({ messages: updatedMessages });
    
    setInputValue('');
    setIsTyping(true);

    const history = updatedMessages.map(m => ({ role: m.role, content: m.content }));
    const aiResult = await getTutorResponse(
      userMessage.content, 
      history, 
      currentSession.difficulty, 
      currentSession.personality,
      currentSession.topic
    );

    const correctedMessages = updatedMessages.map(m => 
      m.id === userMessage.id && aiResult.correction
        ? { ...m, correction: aiResult.correction, explanation: aiResult.explanation! } 
        : m
    );

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: aiResult.response,
      timestamp: Date.now(),
    };

    setIsTyping(false);
    updateSession({ messages: [...correctedMessages, assistantMessage] });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-screen w-full flex bg-[#F2F2F7] text-[#1C1C1E] relative overflow-hidden">
      <Sidebar 
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelect={setCurrentSessionId}
        onDelete={handleDeleteSession}
        onOpenNewChatModal={() => setIsNewChatModalOpen(true)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col h-full bg-white lg:rounded-l-[32px] lg:shadow-2xl lg:my-2 lg:mr-2 border border-black/5 overflow-hidden">
        {currentSession ? (
          <>
            <header className="ios-blur sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b border-[#E5E5EA] bg-white/80 safe-top">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="lg:hidden p-2 -ml-2 hover:bg-[#F2F2F7] rounded-full transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#87A96B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                  </svg>
                </button>
                <div className="w-10 h-10 bg-[#87A96B] rounded-full flex items-center justify-center shadow-md animate-float">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-base font-bold tracking-tight truncate max-w-[120px] sm:max-w-none">
                    {currentSession.title}
                  </h1>
                  <p className="text-[9px] text-black/40 uppercase tracking-widest font-bold">
                    Topic: {currentSession.topic}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-2.5 bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-all active:scale-95 border border-black/5 shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#87A96B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </button>
            </header>

            <main 
              ref={scrollRef}
              className="flex-1 overflow-y-auto chat-container p-6 pb-24 space-y-1 bg-white"
            >
              {currentSession.messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isTyping && (
                <div className="flex items-center gap-1 px-4 py-3 bg-[#F2F2F7] w-fit rounded-2xl rounded-tl-none border border-[#E5E5EA]">
                  <div className="w-1.5 h-1.5 bg-[#87A96B]/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#87A96B]/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#87A96B]/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </main>

            <footer className="px-4 py-4 safe-bottom border-t border-[#E5E5EA] bg-white">
              <div className="flex items-center gap-2 max-w-4xl mx-auto">
                <div className="flex-1 relative">
                  <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Say something in English..."
                    rows={1}
                    className="w-full bg-[#F2F2F7] text-[#1C1C1E] border border-[#E5E5EA] rounded-[24px] px-5 py-3.5 pr-12 focus:outline-none focus:ring-2 focus:ring-[#87A96B]/20 transition-all text-[15px] resize-none overflow-hidden max-h-32"
                    style={{ minHeight: '52px' }}
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isTyping}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      inputValue.trim() && !isTyping ? 'bg-[#87A96B] text-white shadow-md' : 'bg-black/5 text-black/10'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 safe-top">
            <div className="w-20 h-20 bg-[#87A96B]/10 rounded-full flex items-center justify-center text-[#87A96B]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold">Start Learning</h3>
            <p className="text-black/40 text-sm max-w-xs">Create a new session to begin practicing your English with custom topics.</p>
            <button 
              onClick={() => setIsNewChatModalOpen(true)}
              className="bg-[#87A96B] text-white px-8 py-3 rounded-2xl font-bold shadow-md active:scale-95 transition-all"
            >
              New Chat
            </button>
          </div>
        )}
      </div>

      <NewChatOverlay 
        isOpen={isNewChatModalOpen}
        onClose={() => setIsNewChatModalOpen(false)}
        onCreate={handleCreateNewChat}
      />

      {currentSession && (
        <SettingsOverlay
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          difficulty={currentSession.difficulty}
          setDifficulty={(d) => updateSession({ difficulty: d })}
          personality={currentSession.personality}
          setPersonality={(p) => updateSession({ personality: p })}
        />
      )}
    </div>
  );
};

export default App;
