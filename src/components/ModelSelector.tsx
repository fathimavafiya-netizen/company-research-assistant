"use client";

import React, { useEffect, useState } from 'react';
import { OpenRouterModel } from '@/lib/ai';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { HelpCircle, Loader2 } from 'lucide-react';

// Global cache variable to store model list within the client tab session
let clientCachedModels: OpenRouterModel[] | null = null;

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onModelChange,
}) => {
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCustom, setIsCustom] = useState(false);
  const [customModel, setCustomModel] = useState('');

  useEffect(() => {
    async function fetchModels() {
      // Use client cached list if available
      if (clientCachedModels) {
        setModels(clientCachedModels);
        setLoading(false);
        
        const found = clientCachedModels.find((m: OpenRouterModel) => m.id === selectedModel);
        if (!found && selectedModel) {
          setIsCustom(true);
          setCustomModel(selectedModel);
        }
        return;
      }

      try {
        setLoading(true);
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          clientCachedModels = data; // Cache globally on client
          setModels(data);
          
          const found = data.find((m: OpenRouterModel) => m.id === selectedModel);
          if (!found && selectedModel) {
            setIsCustom(true);
            setCustomModel(selectedModel);
          }
        }
      } catch (e) {
        console.error('Failed to load models:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchModels();
  }, [selectedModel]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'custom') {
      setIsCustom(true);
      onModelChange(customModel || 'google/gemini-2.5-flash');
    } else {
      setIsCustom(false);
      onModelChange(val);
    }
  };

  const handleCustomSubmit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomModel(val);
    onModelChange(val);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="model-select" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          AI Reasoning Model
        </Label>
        {loading && <Loader2 className="h-3 w-3 animate-spin text-slate-400" />}
      </div>

      <div className="relative">
        <select
          id="model-select"
          value={isCustom ? 'custom' : selectedModel}
          onChange={handleSelectChange}
          className="w-full bg-slate-900/60 border border-slate-700/80 rounded-lg py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all cursor-pointer shadow-inner appearance-none"
        >
          {models.length > 0 ? (
            models.map((model) => (
              <option key={model.id} value={model.id} className="bg-slate-950 text-slate-200">
                {model.name}
              </option>
            ))
          ) : (
            <>
              <option value="google/gemini-2.5-flash">Google: Gemini 2.5 Flash</option>
              <option value="google/gemini-2.5-pro">Google: Gemini 2.5 Pro</option>
              <option value="meta-llama/llama-3.1-8b-instruct:free">Llama 3.1 8B Instruct (Free)</option>
              <option value="deepseek/deepseek-chat">DeepSeek: DeepSeek V3</option>
              <option value="anthropic/claude-3.5-sonnet">Anthropic: Claude 3.5 Sonnet</option>
            </>
          )}
          <option value="custom" className="bg-slate-950 text-blue-400 font-semibold">
            ✨ Enter Custom Model ID...
          </option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>

      {isCustom && (
        <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-1">
            <Label htmlFor="custom-model-id" className="text-xs text-slate-400">
              OpenRouter Model ID
            </Label>
            <div className="group relative">
              <HelpCircle className="h-3.5 w-3.5 text-slate-500 cursor-help hover:text-slate-400" />
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 hidden group-hover:block w-48 bg-slate-950 border border-slate-800 text-[10px] text-slate-400 p-2 rounded shadow-xl z-20">
                Type any valid model slug from openrouter.ai (e.g. `openai/gpt-4o`).
              </div>
            </div>
          </div>
          <Input
            id="custom-model-id"
            type="text"
            placeholder="e.g. openai/gpt-4o"
            value={customModel}
            onChange={handleCustomSubmit}
            className="w-full bg-slate-900/60 border border-slate-700/80 rounded-lg py-2 px-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
          />
        </div>
      )}
    </div>
  );
};
