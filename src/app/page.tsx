"use client";

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { ChatMessage, ResearchProgress, ResearchHistoryItem } from '@/types';
import { DiscordConfig } from '@/components/DiscordSettings';
import { toast } from 'sonner';

// Client-side session cache mapping normalized company name to full chat messages
const clientResearchSessionCache = new Map<string, { companyInfo: any; pdfBase64: string; sources: string[] }>();

export default function Home() {
  // Config States
  const [selectedModel, setSelectedModel] = useState('google/gemini-2.5-flash');
  const [discordConfig, setDiscordConfig] = useState<DiscordConfig>({
    applicantName: '',
    applicantEmail: '',
    botToken: '',
    channelId: '',
  });

  // Chat/History States
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<ResearchHistoryItem[]>([]);
  const [discordStatuses, setDiscordStatuses] = useState<
    Record<string, 'idle' | 'sending' | 'success' | 'error'>
  >({});

  // Active progress state
  const [progress, setProgress] = useState<ResearchProgress>({
    step: 'idle',
    message: '',
    percentage: 0,
  });

  // Load state from localStorage on client-side mount
  useEffect(() => {
    const storedModel = localStorage.getItem('openrouter_selected_model');
    if (storedModel) setSelectedModel(storedModel);

    const storedHistory = localStorage.getItem('company_research_history');
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Failed to parse history from localStorage', e);
      }
    }
  }, []);

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    localStorage.setItem('openrouter_selected_model', model);
    toast.info(`Switched AI reasoning model to: ${model.split('/').pop()}`);
  };

  const handleDiscordConfigChange = (config: DiscordConfig) => {
    setDiscordConfig(config);
  };

  const handleHistoryItemClick = (item: ResearchHistoryItem) => {
    // Generate a user and assistant message showing the cached history item
    const userMsg: ChatMessage = {
      id: `user-${item.id}`,
      role: 'user',
      content: `Analyze company: ${item.companyName}`,
      timestamp: item.timestamp,
    };

    const assistantMsg: ChatMessage = {
      id: `assistant-${item.id}`,
      role: 'assistant',
      content: `Here is the loaded report for **${item.companyName}**:`,
      timestamp: item.timestamp,
      companyInfo: item.data,
      sources: [item.website],
      pdfBase64: item.pdfBase64,
    };

    setMessages([userMsg, assistantMsg]);
    toast.success(`Restored company audit for: ${item.companyName}`);
  };

  const handleClearHistory = () => {
    localStorage.removeItem('company_research_history');
    setHistory([]);
    toast.info('Research history cleared.');
  };

  const handleNewSearch = () => {
    setMessages([]);
    setProgress({ step: 'idle', message: '', percentage: 0 });
  };

  // Submit search query
  const handleSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || progress.step !== 'idle') return;

    const normalizedQuery = trimmed.toLowerCase();
    const userMessageId = `user-${Date.now()}`;
    const assistantMessageId = `assistant-${Date.now()}`;

    // Add user message to chat feed
    const userMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString(),
    };

    // Client Session Caching Check
    if (clientResearchSessionCache.has(normalizedQuery)) {
      console.log(`CLIENT CACHE HIT: Query "${trimmed}" loaded instantly`);
      const cached = clientResearchSessionCache.get(normalizedQuery)!;

      const assistantMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: `Here is the cached research report for **${cached.companyInfo.name.value}**:`,
        timestamp: new Date().toLocaleTimeString(),
        companyInfo: cached.companyInfo,
        sources: cached.sources,
        pdfBase64: cached.pdfBase64,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      toast.success(`Loaded report for "${cached.companyInfo.name.value}" instantly from session cache!`);
      return;
    }

    // Add initial assistant streaming message
    const initialAssistantMsg: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: 'Initiating company research audit...',
      timestamp: new Date().toLocaleTimeString(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);

    // Setup progressive stages linked with percentage checkpoints
    setProgress({
      step: 'searching',
      message: 'Validating input parameters...',
      percentage: 5,
    });

    let progressInterval: NodeJS.Timeout;
    let secondsElapsed = 0;

    progressInterval = setInterval(() => {
      secondsElapsed += 1;
      
      setProgress((prev) => {
        if (prev.step === 'idle' || prev.step === 'done' || prev.step === 'error') {
          clearInterval(progressInterval);
          return prev;
        }

        let nextStep = prev.step;
        let nextMessage = prev.message;
        let nextPercent = prev.percentage;

        if (secondsElapsed === 1) {
          nextStep = 'finding_website';
          nextMessage = 'Official website resolved via search engines...';
          nextPercent = 15;
        } else if (secondsElapsed === 3) {
          nextStep = 'crawling';
          nextMessage = 'Gathering phone, address, and headquarters details...';
          nextPercent = 30;
        } else if (secondsElapsed === 6) {
          nextStep = 'extracting';
          nextMessage = 'BFS web crawler extracting relevant pages and text content...';
          nextPercent = 50;
        } else if (secondsElapsed === 10) {
          nextStep = 'analyzing';
          nextMessage = `Synthesizing cleaned text payload with OpenRouter completions...`;
          nextPercent = 70;
        } else if (secondsElapsed === 15) {
          nextStep = 'competitors';
          nextMessage = 'Matching competitor metrics and details...';
          nextPercent = 85;
        } else if (secondsElapsed === 19) {
          nextStep = 'generating_pdf';
          nextMessage = 'Generating A4 PDF business report server-side...';
          nextPercent = 95;
        } else if (prev.percentage < 98) {
          nextPercent = Math.min(prev.percentage + 1, 98);
        }

        return { step: nextStep, message: nextMessage, percentage: nextPercent };
      });
    }, 1000);

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, model: selectedModel }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        const errMessage = errorData.error || 'Failed to complete research';
        clearInterval(progressInterval);
        setProgress({
          step: 'error',
          message: errMessage,
          percentage: 100,
        });
        toast.error(`Audit Failed: ${errMessage}`);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content: `❌ **Research Audit Failed**: ${errMessage}`,
                  isStreaming: false,
                }
              : msg
          )
        );
        setTimeout(() => {
          setProgress({ step: 'idle', message: '', percentage: 0 });
        }, 5000);
        return;
      }

      const data = await response.json();
      const companyInfo = data.companyInfo;
      const sources = data.sources;
      const pdfBase64 = data.pdfBase64;

      // Update progress to done
      setProgress({
        step: 'done',
        message: 'Report ready!',
        percentage: 100,
      });

      toast.success(`Research report generated for: ${companyInfo.name.value}`);

      // Update Assistant Message with Company Profile Info
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: `Here is the comprehensive research report for **${companyInfo.name.value}**:`,
                isStreaming: false,
                companyInfo,
                sources,
                pdfBase64,
              }
            : msg
        )
      );

      // Save to client-side session cache
      clientResearchSessionCache.set(normalizedQuery, { companyInfo, pdfBase64, sources });

      // Save to recent audits history
      const newHistoryItem: ResearchHistoryItem = {
        id: Date.now().toString(),
        companyName: companyInfo.name.value,
        website: companyInfo.website.value,
        timestamp: new Date().toLocaleString(),
        data: companyInfo,
        pdfBase64,
      };

      setHistory((prev) => {
        const filtered = prev.filter((item) => item.companyName.toLowerCase() !== companyInfo.name.value.toLowerCase());
        const updated = [newHistoryItem, ...filtered].slice(0, 15);
        localStorage.setItem('company_research_history', JSON.stringify(updated));
        return updated;
      });

      // Reset progress to idle after a delay
      setTimeout(() => {
        setProgress({ step: 'idle', message: '', percentage: 0 });
      }, 3000);

    } catch (err: any) {
      clearInterval(progressInterval);
      console.error(err);

      setProgress({
        step: 'error',
        message: err.message || 'An unexpected error occurred during research.',
        percentage: 100,
      });

      toast.error(`Audit Failed: ${err.message}`);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: `❌ **Research Audit Failed**: ${err.message || 'Failed to analyze company details.'}`,
                isStreaming: false,
              }
            : msg
        )
      );

      setTimeout(() => {
        setProgress({ step: 'idle', message: '', percentage: 0 });
      }, 5000);
    }
  };

  // Upload to Discord via backend API
  const handlePostToDiscord = async (messageId: string, pdfBase64: string) => {
    if (!discordConfig.botToken || !discordConfig.channelId) return;

    setDiscordStatuses((prev) => ({ ...prev, [messageId]: 'sending' }));

    try {
      const targetMsg = messages.find((msg) => msg.id === messageId);
      if (!targetMsg || !targetMsg.companyInfo) {
        toast.error('Company details not found for Discord upload.');
        setDiscordStatuses((prev) => ({ ...prev, [messageId]: 'error' }));
        return;
      }

      const company = targetMsg.companyInfo;

      const response = await fetch('/api/discord', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName: discordConfig.applicantName,
          applicantEmail: discordConfig.applicantEmail,
          companyName: company.name.value,
          companyWebsite: company.website.value,
          pdfBase64: pdfBase64,
          botToken: discordConfig.botToken,
          channelId: discordConfig.channelId,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        toast.error(errData.error || 'Failed to upload to Discord.');
        setDiscordStatuses((prev) => ({ ...prev, [messageId]: 'error' }));
        return;
      }

      setDiscordStatuses((prev) => ({ ...prev, [messageId]: 'success' }));
      toast.success(`PDF report for "${company.name.value}" sent to Discord!`);
    } catch (err: any) {
      console.error(err);
      setDiscordStatuses((prev) => ({ ...prev, [messageId]: 'error' }));
      toast.error(`Discord Sync Failed: ${err.message}`);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar
        selectedModel={selectedModel}
        onModelChange={handleModelChange}
        history={history}
        onHistoryItemClick={handleHistoryItemClick}
        onClearHistory={handleClearHistory}
        onNewSearch={handleNewSearch}
        onDiscordConfigChange={handleDiscordConfigChange}
      />
      <ChatWindow
        messages={messages}
        progress={progress}
        onSearch={handleSearch}
        discordConfig={discordConfig}
        onPostToDiscord={handlePostToDiscord}
        discordStatuses={discordStatuses}
      />
    </div>
  );
}
