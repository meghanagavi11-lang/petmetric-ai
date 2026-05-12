import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AssistantContextType {
  isOpen: boolean;
  openAssistant: (query?: string) => void;
  closeAssistant: () => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  clearMessages: () => void;
  initialQuery: string;
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined);

const STORAGE_KEY = 'petmetric_chat_history';

const loadMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
    }
  } catch {}
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm PetMetric AI 🐾 Your intelligent pet care companion. Ask me anything about your pet's health, behavior, mood, nutrition, or wellness!",
      timestamp: new Date(),
    }
  ];
};

export const AssistantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>(loadMessages);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  const openAssistant = useCallback((query?: string) => {
    if (query) setInitialQuery(query);
    setIsOpen(true);
  }, []);

  const closeAssistant = useCallback(() => {
    setIsOpen(false);
    setInitialQuery('');
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hi! I'm PetMetric AI 🐾 Your intelligent pet care companion. Ask me anything about your pet's health, behavior, mood, nutrition, or wellness!",
        timestamp: new Date(),
      }
    ]);
  }, []);

  return (
    <AssistantContext.Provider value={{
      isOpen,
      openAssistant,
      closeAssistant,
      messages,
      setMessages,
      clearMessages,
      initialQuery
    }}>
      {children}
    </AssistantContext.Provider>
  );
};

export const useAssistant = () => {
  const context = useContext(AssistantContext);
  if (context === undefined) {
    throw new Error('useAssistant must be used within an AssistantProvider');
  }
  return context;
};
