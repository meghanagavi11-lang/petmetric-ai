import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Sparkles, Loader2, Trash2 } from 'lucide-react';
import { useAssistant, type Message } from '../context/AssistantContext';
import { useDashboard } from '../context/DashboardContext';

const PET_RESPONSES: Record<string, string> = {
  anxious: "Dogs often show anxiety through panting, pacing, or destructive behavior. Common triggers include loud noises, separation, or new environments. Try creating a safe space with their favorite blanket, use calming diffusers with lavender, and maintain a consistent daily routine. If anxiety is severe, consult your vet about behavioral therapy or medication.",
  sleep: "Cats typically need 12\u201316 hours of sleep per day \u2014 this is completely normal! Cats are crepuscular, meaning they're most active at dawn and dusk. If your cat suddenly sleeps more than usual, or is lethargic and uninterested in food, it may be worth a vet visit to rule out underlying health issues.",
  bark: "Barking patterns reveal a lot about your dog's emotional state. Rapid, high-pitched barks often signal excitement or playfulness, while low-pitched or sustained barking can indicate alert or territory defense. Repetitive, monotone barking may signal boredom or anxiety. Observing the context \u2014 what triggers the bark and the body language \u2014 helps decode the message.",
  inactive: "Sudden inactivity in pets can result from fatigue after exercise, dietary changes, weather sensitivity, or emotional states like sadness. Monitor for other symptoms like loss of appetite, vomiting, or difficulty breathing. If lethargy persists beyond 24\u201348 hours or is paired with other symptoms, a vet consultation is recommended.",
  food: "A balanced pet diet includes high-quality protein as the first ingredient, moderate healthy fats, and minimal fillers or artificial additives. Avoid onions, garlic, grapes, chocolate, and xylitol for dogs. Cats are obligate carnivores and need taurine-rich foods. Portion control and feeding schedules help prevent obesity.",
  exercise: "Dogs need 30 minutes to 2 hours of exercise daily depending on breed. High-energy breeds like Labradors and Border Collies need more intense activity. Short-snout breeds (brachycephalic) should avoid strenuous exercise in heat. Cats benefit from 2 daily play sessions of 15 minutes using interactive toys to keep them mentally stimulated.",
  health: "Key wellness indicators for pets: bright, clear eyes; clean ears with no odor; a shiny coat; steady weight; regular bathroom habits; and consistent energy levels. Annual vet checkups, vaccinations, dental cleaning, and parasite prevention are foundational to long-term pet health.",
  mood: "Your pet's mood is reflected in body language. A wagging tail (mid-height) and relaxed posture indicate happiness. Tucked tail, flat ears, or whale eye suggest fear or stress. A slow blink from your cat means trust and contentment. Yawning or lip-licking in dogs is a calming signal, often indicating mild stress.",
  default: "That's a great question about your pet! As PetMetric's AI assistant, I can help with health insights, mood analysis, behavior patterns, and wellness recommendations. Based on general pet-care best practices: always ensure fresh water, regular vet visits, mental stimulation, and consistent routines. Could you share more details so I can give a more specific answer?",
};

function getSimulatedResponse(query: string): string {
  const q = query.toLowerCase();
  if (q.includes('anxi') || q.includes('stress') || q.includes('nervous') || q.includes('scared')) return PET_RESPONSES.anxious;
  if (q.includes('sleep') || q.includes('tired') || q.includes('rest') || q.includes('nap')) return PET_RESPONSES.sleep;
  if (q.includes('bark') || q.includes('sound') || q.includes('howl') || q.includes('noise')) return PET_RESPONSES.bark;
  if (q.includes('inactive') || q.includes('lazy') || q.includes('letharg') || q.includes('not moving')) return PET_RESPONSES.inactive;
  if (q.includes('food') || q.includes('eat') || q.includes('diet') || q.includes('nutrition') || q.includes('feed')) return PET_RESPONSES.food;
  if (q.includes('exercise') || q.includes('walk') || q.includes('play') || q.includes('run') || q.includes('active')) return PET_RESPONSES.exercise;
  if (q.includes('health') || q.includes('sick') || q.includes('ill') || q.includes('symptom') || q.includes('disease')) return PET_RESPONSES.health;
  if (q.includes('mood') || q.includes('happy') || q.includes('sad') || q.includes('feel') || q.includes('emotion')) return PET_RESPONSES.mood;
  return PET_RESPONSES.default;
}

const SUGGESTIONS = [
  "Why is my dog anxious?",
  "How much should my cat sleep?",
  "Best food for my pet?",
  "Why is my pet inactive today?",
];

export const AIAssistant: React.FC = () => {
  const { addAIInsight } = useDashboard();
  const { isOpen, closeAssistant, initialQuery, messages, setMessages, clearMessages } = useAssistant();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const initialQuerySent = useRef(false);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialQuery && initialQuery.trim() && !initialQuerySent.current) {
      initialQuerySent.current = true;
      sendMessage(initialQuery);
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (query?: string) => {
    const text = (query || input).trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const delay = 800 + Math.random() * 800;
    setTimeout(() => {
      const response = getSimulatedResponse(text);
      const assistantMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
      
      // Record as AI Insight if the response is specific
      if (response !== PET_RESPONSES.default) {
        addAIInsight('Health', response.slice(0, 100) + '...');
      }
    }, delay);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAssistant}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />

          <motion.div
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed top-4 right-4 bottom-4 w-full max-w-[420px] z-[70] flex flex-col"
            style={{ filter: 'drop-shadow(0 0 40px rgba(124,58,237,0.25))' }}
          >
            <div className="flex flex-col h-full rounded-3xl overflow-hidden border border-on-surface/10 bg-surface/95 backdrop-blur-3xl shadow-2xl">

              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-on-surface/10 flex-shrink-0 bg-primary/5">
                <div className="flex items-center gap-3">
                  <div className="relative">
                     <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-gradient-to-br from-primary to-primary-fixed">
                       <Bot className="w-5 h-5 text-white" />
                     </div>
                     <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success rounded-full border-2 border-surface animate-pulse" />
                  </div>
                   <div>
                     <h2 className="font-bold text-on-surface text-sm">PetMetric AI</h2>
                     <p className="text-xs text-on-surface-variant flex items-center gap-1">
                       <Sparkles className="w-3 h-3 text-primary" /> Pet Health Intelligence
                     </p>
                   </div>
                </div>
                 <div className="flex items-center gap-2">
                   <button onClick={clearMessages} title="Clear chat"
                     className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-on-surface/10 text-on-surface-variant hover:text-on-surface transition-all">
                     <Trash2 className="w-4 h-4" />
                   </button>
                   <button onClick={closeAssistant}
                     className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-on-surface/10 text-on-surface-variant hover:text-on-surface transition-all">
                     <X className="w-4 h-4" />
                   </button>
                 </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
                {messages.map(msg => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                     <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs ${
                       msg.role === 'assistant'
                         ? 'bg-gradient-to-br from-primary to-primary-fixed shadow-glow'
                         : 'bg-surface border border-on-surface/10'
                     }`}>
                       {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-white" /> : <User className="w-3.5 h-3.5 text-on-surface-variant" />}
                     </div>

                     <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                       msg.role === 'user'
                         ? 'bg-gradient-to-r from-primary to-primary-fixed text-white rounded-tr-sm shadow-glow'
                         : 'bg-surfaceElevated text-on-surface rounded-tl-sm border border-on-surface/10 shadow-sm'
                     }`}>
                       {msg.content}
                     </div>
                  </motion.div>
                ))}

                <AnimatePresence>
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="flex gap-3 items-center"
                    >
                     <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-primary to-primary-fixed">
                         <Bot className="w-4 h-4 text-white" />
                       </div>
                       <div className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1 bg-surfaceElevated border border-on-surface/10">
                         <Loader2 className="w-3 h-3 text-primary animate-spin mr-1" />
                         <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                         <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                         <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                       </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions */}
              {messages.length === 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                   {SUGGESTIONS.map(s => (
                     <button key={s} onClick={() => sendMessage(s)}
                       className="text-xs px-3 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface transition-all hover:bg-primary/10 border border-primary/20 bg-primary/5">
                       {s}
                     </button>
                   ))}
                </div>
              )}

              {/* Input */}
               <div className="px-4 py-4 border-t border-on-surface/10 flex-shrink-0">
                 <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10">
                   <input
                     ref={inputRef}
                     type="text"
                     value={input}
                     onChange={e => setInput(e.target.value)}
                     onKeyDown={handleKeyDown}
                     placeholder="Ask about your pet's health..."
                     disabled={isTyping}
                     className="flex-1 bg-transparent text-on-surface text-sm placeholder:text-on-surface-variant/40 outline-none disabled:opacity-50"
                   />
                   <motion.button
                     whileHover={{ scale: 1.1 }}
                     whileTap={{ scale: 0.9 }}
                     onClick={() => sendMessage()}
                     disabled={!input.trim() || isTyping}
                     className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                       input.trim() && !isTyping ? 'bg-gradient-to-r from-primary to-primary-fixed shadow-glow' : 'bg-on-surface/10'
                     }`}
                   >
                     <Send className={`w-4 h-4 ${input.trim() && !isTyping ? 'text-white' : 'text-on-surface-variant'}`} />
                   </motion.button>
                 </div>
                 <p className="text-center text-[10px] text-on-surface-variant/30 mt-2">
                   PetMetric AI · Powered by pet wellness intelligence
                 </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
