"use client";

import React, { useEffect, useState } from 'react';
import { ChatMessage } from '@/types';
import { CompanyCard } from './CompanyCard';
import { CompetitorCard } from './CompetitorCard';
import { DiscordConfig } from './DiscordSettings';
import { User, Bot, Loader2, Send, Check, ShieldAlert, FileDown } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from './ui/button';

interface ChatBubbleProps {
  message: ChatMessage;
  discordConfig: DiscordConfig;
  onPostToDiscord: (messageId: string, pdfBase64: string) => Promise<void>;
  discordStatus?: 'idle' | 'sending' | 'success' | 'error';
  isLatestMessage?: boolean;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  discordConfig,
  onPostToDiscord,
  discordStatus = 'idle',
  isLatestMessage = false,
}) => {
  const isUser = message.role === 'user';
  const [downloading, setDownloading] = useState(false);

  // Auto-post to Discord on success if configured
  useEffect(() => {
    if (
      !isUser &&
      message.pdfBase64 &&
      discordConfig.botToken &&
      discordConfig.channelId &&
      discordStatus === 'idle'
    ) {
      onPostToDiscord(message.id, message.pdfBase64);
    }
  }, [message.pdfBase64, discordConfig, discordStatus, isUser]);

  const handleDownloadPdf = () => {
    if (!message.pdfBase64 || !message.companyInfo) return;
    
    try {
      setDownloading(true);
      console.log('Downloading pre-rendered server PDF...');

      const byteCharacters = atob(message.pdfBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const safeName = message.companyInfo.name.value.replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `${safeName}_Business_Report.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to download base64 PDF:', e);
    } finally {
      setDownloading(false);
    }
  };

  const handleManualDiscordPost = () => {
    if (message.pdfBase64) {
      onPostToDiscord(message.id, message.pdfBase64);
    }
  };

  const hasDiscordSetup = !!(discordConfig.botToken && discordConfig.channelId);

  return (
    <div className={`flex w-full gap-4 p-4 md:p-6 border-b border-slate-900 ${isUser ? 'bg-slate-950/20' : 'bg-slate-900/10'}`}>
      {/* Avatar */}
      <div className={`flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg border text-sm font-medium shadow-sm ${
        isUser
          ? 'bg-blue-600/10 border-blue-500/20 text-blue-400'
          : 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400'
      }`}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content Container */}
      <div className="flex-1 space-y-4 overflow-hidden">
        {/* Text Markdown */}
        {message.content && (
          <div className="prose prose-invert prose-sm text-slate-350 leading-relaxed">
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                code: ({ children }) => <code className="bg-slate-900 border border-slate-800 py-0.5 px-1.5 rounded text-slate-200 font-mono text-xs">{children}</code>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Skeleton Loader during streaming */}
        {message.isStreaming && (
          <div className="space-y-3 animate-pulse py-2">
            <div className="h-4 bg-slate-800 rounded-md w-3/4" />
            <div className="h-4 bg-slate-800 rounded-md w-5/6" />
            <div className="h-4 bg-slate-800 rounded-md w-2/3" />
          </div>
        )}

        {/* Audit Report display */}
        {message.companyInfo && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pt-2">
            <CompanyCard data={message.companyInfo} sources={message.sources} />
            <CompetitorCard competitors={message.companyInfo.competitors} />

            {/* Actions Dashboard */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                onClick={handleDownloadPdf}
                disabled={downloading || !message.pdfBase64}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md shadow-blue-500/20 transition-all rounded-lg py-2 px-4 cursor-pointer"
              >
                <FileDown className="h-4 w-4" />
                <span>Download PDF Report</span>
              </Button>

              {/* Discord Badges */}
              {hasDiscordSetup ? (
                discordStatus === 'sending' ? (
                  <Button disabled className="bg-slate-800 text-slate-400 border border-slate-700/60 rounded-lg py-2 px-4 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Syncing Discord...</span>
                  </Button>
                ) : discordStatus === 'success' ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 py-2 px-4 rounded-lg">
                    <Check className="h-4 w-4" />
                    <span>PDF Sent to Discord Bot!</span>
                  </div>
                ) : discordStatus === 'error' ? (
                  <Button
                    onClick={handleManualDiscordPost}
                    className="bg-rose-900/20 hover:bg-rose-900/35 border border-rose-500/30 text-rose-350 rounded-lg py-2 px-4 flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    <span>Discord failed. Click to Retry</span>
                  </Button>
                ) : (
                  <Button
                    onClick={handleManualDiscordPost}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-350 border border-slate-700/80 rounded-lg py-2 px-4 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send PDF to Discord</span>
                  </Button>
                )
              ) : (
                <div className="text-[10px] text-slate-500 bg-slate-900/40 border border-slate-850 px-3 py-2 rounded-lg italic">
                  💡 Setup Discord in Sidebar to automatically send report
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
