
export type StudentLevel = 'elementary' | 'middle' | 'high' | 'expert';

export interface GrammarError {
  original: string;
  correction: string;
  explanation: string;
  rule: string;
  type: 'spelling' | 'punctuation' | 'grammar' | 'style';
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WordOfTheDay {
  word: string;
  meaning: string;
  example: string;
  etymology: string;
}

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export type AppView = 'home' | 'checker' | 'quiz' | 'tutor' | 'stats' | 'library' | 'profile';
