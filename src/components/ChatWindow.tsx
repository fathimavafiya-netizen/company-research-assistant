"use client";

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, ResearchProgress } from '@/types';
import { ChatBubble } from './ChatBubble';
import { ProgressCard } from './ProgressCard';
import { DiscordConfig } from './DiscordSettings';
import { ArrowUp, Building2, Terminal, Copy, Check } from 'lucide-react';

interface ChatWindowProps {
  messages: ChatMessage[];
  progress: ResearchProgress;
  onSearch: (query: string) => void;
  discordConfig: DiscordConfig;
  onPostToDiscord: (messageId: string, pdfBase64: string) => Promise<void>;
  discordStatuses: Record<string, 'idle' | 'sending' | 'success' | 'error'>;
}

const SUGGESTIONS = [
  { name: 'Stripe', label: 'Stripe Payments' },
  { name: 'Tesla', label: 'Tesla Motors' },
  { name: 'https://microsoft.com', label: 'Microsoft Cloud' },
  { name: 'https://airbnb.com', label: 'Airbnb Rentals' },
];

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  progress,
  onSearch,
  discordConfig,
  onPostToDiscord,
  discordStatuses,
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, progress]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || progress.step !== 'idle') return;
    onSearch(input.trim());
    setInput('');
  };

  const isResearching = progress.step !== 'idle';

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900/10 text-slate-100 relative">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar md:pt-4 pb-32">
        <div className="max-w-4xl mx-auto w-full">
          <AnimatePresence mode="popLayout">
            {messages.length === 0 ? (
              // Welcome Screen
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 space-y-8 pt-12"
              >
                {/* Visual Accent */}
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full scale-125" />
                  <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Building2 className="h-7 w-7 text-white" />
                  </div>
                </div>

                <div className="space-y-2 max-w-lg">
                  <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">
                    Company Research Engine
                  </h1>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Provide a company name or website URL. The engine crawls the target site, aggregates Serper searches, and runs AI diagnostics on OpenRouter to compile audit reports.
                  </p>
                </div>

                {/* Suggestions Cards */}
                <div className="grid grid-cols-2 gap-3 w-full max-w-md pt-4">
                  {SUGGESTIONS.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSearch(sug.name)}
                      disabled={isResearching}
                      className="p-3 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800 hover:border-slate-700/60 rounded-xl text-left text-xs font-semibold text-slate-400 hover:text-slate-200 transition-all flex flex-col gap-1 cursor-pointer"
                    >
                      <span className="text-[10px] text-blue-400 font-bold tracking-wide uppercase font-mono">
                        example
                      </span>
                      <span className="truncate">{sug.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              // Chat Thread
              <div className="divide-y divide-slate-900/50">
                {messages.map((message) => (
                  <ChatBubble
                    key={message.id}
                    message={message}
                    discordConfig={discordConfig}
                    onPostToDiscord={onPostToDiscord}
                    discordStatus={discordStatuses[message.id] || 'idle'}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Active Research Progress Indicator */}
          {isResearching && (
            <div className="p-4 md:p-6 max-w-4xl mx-auto w-full border-t border-slate-900/20">
              <ProgressCard progress={progress} />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Overlay Container */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pt-6 pb-6 px-4 z-20">
        <div className="max-w-3xl mx-auto w-full">
          <form
            onSubmit={handleSubmit}
            className="relative flex items-center bg-slate-900/70 border border-slate-800/80 hover:border-slate-750 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/25 rounded-2xl p-1.5 transition-all shadow-2xl backdrop-blur-md"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isResearching ? 'Engine is auditing a company...' : 'Enter company name (e.g. Tesla) or URL...'}
              disabled={isResearching}
              className="flex-1 bg-transparent border-0 outline-none text-slate-200 placeholder-slate-500 text-sm py-2.5 px-4 focus:ring-0 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isResearching}
              className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all ${
                input.trim() && !isResearching
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-lg shadow-blue-500/20'
                  : 'bg-slate-800 text-slate-650 cursor-not-allowed'
              }`}
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
          <div className="flex justify-center mt-2 text-[10px] text-slate-600 font-medium">
            <span>Core Engines: Next.js 15 • Serper.dev • OpenRouter API</span>
          </div>
        </div>
      </div>
    </div>
  );
};
