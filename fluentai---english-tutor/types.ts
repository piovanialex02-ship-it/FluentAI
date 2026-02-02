
export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum TutorPersonality {
  FRIENDLY = 'Friendly',
  STRICT = 'Strict',
  PROFESSIONAL = 'Professional',
  CHILL = 'Chill'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  correction?: string;
  explanation?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  topic: string;
  messages: Message[];
  difficulty: Difficulty;
  personality: TutorPersonality;
  lastUpdate: number;
}

export interface AIResponse {
  response: string;
  correction: string | null;
  explanation: string | null;
}
