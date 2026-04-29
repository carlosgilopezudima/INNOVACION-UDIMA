import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message } from '../types';
import { sendMessageToMateo } from '../services/geminiService';

interface ChatProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isMateoTyping: boolean;
}

export default function Chat({ messages, onSendMessage, isMateoTyping }: ChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isMateoTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isMateoTyping) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div id="chat-container" className="flex flex-col h-full bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gray-50 border-bottom border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center border border-slate-300">
            <User className="w-6 h-6 text-slate-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Mateo R.</h3>
            <p className="text-xs text-green-600 font-medium flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              En línea - Teleconsulta
            </p>
          </div>
        </div>
        <div className="text-xs text-gray-400 font-mono italic">
          ID: MR-1992-ARC
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
            <AlertCircle className="w-12 h-12 text-slate-400" />
            <div className="max-w-xs">
              <p className="text-sm font-medium">Inicia la sesión presentándote.</p>
              <p className="text-xs">Recuerda que Mateo es escéptico y su ex-pareja lo ha forzado a venir.</p>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] flex gap-3 ${
                  m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    m.role === 'user' ? 'bg-green-100' : 'bg-slate-100'
                  }`}
                >
                  {m.role === 'user' ? (
                    <User className="w-4 h-4 text-brand-light" />
                  ) : (
                    <Bot className="w-4 h-4 text-slate-600" />
                  )}
                </div>
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-brand-light text-white rounded-tr-none'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm font-sans'
                  }`}
                >
                  {m.text}
                  <div
                    className={`mt-1 text-[10px] ${
                      m.role === 'user' ? 'text-green-100' : 'text-gray-400'
                    }`}
                  >
                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isMateoTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex gap-3 items-center text-gray-400">
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <span className="text-xs italic">Mateo está pensando...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu intervención como terapeuta..."
            disabled={isMateoTyping}
            className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-brand-light focus:bg-white transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isMateoTyping}
            className="absolute right-2 p-2 bg-brand-light text-white rounded-full hover:bg-brand-dark disabled:opacity-50 disabled:bg-gray-400 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-center text-gray-400">
          Esta es una simulación académica. El paciente es una inteligencia artificial.
        </p>
      </form>
    </div>
  );
}
