"use client";

import React, { useState } from 'react';
import { ModelSelector } from './ModelSelector';
import { DiscordSettings, DiscordConfig } from './DiscordSettings';
import { ResearchHistoryItem } from '@/types';
import {
  Menu,
  X,
  History,
  Building,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { Button } from './ui/button';

interface SidebarProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  history: ResearchHistoryItem[];
  onHistoryItemClick: (item: ResearchHistoryItem) => void;
  onClearHistory: () => void;
  onNewSearch: () => void;
  onDiscordConfigChange: (config: DiscordConfig) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedModel,
  onModelChange,
  history,
  onHistoryItemClick,
  onClearHistory,
  onNewSearch,
  onDiscordConfigChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Backdrop for mobile drawer */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Sidebar Drawer */}
      <div
        className={`fixed top-0 bottom-0 left-0 z-50 md:z-30 w-72 bg-slate-950 border-r border-slate-900 flex flex-col justify-between transition-transform duration-350 ease-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:relative'
        }`}
      >
        {/* Top Header & Navigation */}
        <div className="flex flex-col flex-1 overflow-hidden p-4 space-y-6">
          <div className="flex items-center justify-between">
            {/* Branding Logo */}
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-blue-500/10">
                R
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-100 text-sm tracking-wide">Relu Consultancy</span>
                <span className="text-[9px] text-slate-500 tracking-wider uppercase font-semibold">
                  Research Engine
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden p-1.5 text-slate-500 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* New Research Button */}
          <Button
            onClick={() => {
              onNewSearch();
              setIsOpen(false);
            }}
            className="w-full bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/15 rounded-xl py-2 flex items-center gap-2 justify-center font-semibold text-xs transition-all tracking-wide"
          >
            <Plus className="h-4 w-4" />
            <span>New Research Query</span>
          </Button>

          {/* Configuration Settings Box */}
          <div className="space-y-4">
            <ModelSelector selectedModel={selectedModel} onModelChange={onModelChange} />
            <DiscordSettings onConfigChange={onDiscordConfigChange} />
          </div>

          {/* History List */}
          <div className="flex-1 flex flex-col min-h-0 pt-2 border-t border-slate-900">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <History className="h-3 w-3" />
                <span>Recent Audits</span>
              </span>
              {history.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="text-slate-650 hover:text-rose-450 p-1 rounded transition-colors"
                  title="Clear history"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              {history.length > 0 ? (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onHistoryItemClick(item);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 p-2 bg-slate-900/25 hover:bg-slate-900/60 border border-slate-900 hover:border-slate-800/80 rounded-lg text-left transition-all truncate text-xs text-slate-400 hover:text-slate-200"
                  >
                    <Building className="h-3.5 w-3.5 text-slate-550 shrink-0" />
                    <span className="truncate flex-1 font-medium">{item.companyName}</span>
                  </button>
                ))
              ) : (
                <div className="h-20 flex flex-col items-center justify-center text-slate-600 italic text-[11px] border border-dashed border-slate-900 rounded-lg">
                  <span>No research history</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Candidate Info */}
        <div className="p-4 border-t border-slate-900/80 bg-slate-950 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
              <User className="h-4 w-4" />
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-slate-300">Fathima Vafiya</span>
              <span className="text-[10px] text-slate-500 truncate">fathima.vafiya@lead.ac.in</span>
            </div>
          </div>
          <span className="text-[8px] text-slate-600 text-center pt-1 border-t border-slate-900/60">
            Relu Consultancy Developer Hackathon
          </span>
        </div>
      </div>
    </>
  );
};
