"use client";

import React, { useEffect, useState } from 'react';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Check, Settings2, ShieldCheck, ShieldAlert } from 'lucide-react';

export interface DiscordConfig {
  applicantName: string;
  applicantEmail: string;
  botToken: string;
  channelId: string;
}

interface DiscordSettingsProps {
  onConfigChange?: (config: DiscordConfig) => void;
}

export const DiscordSettings: React.FC<DiscordSettingsProps> = ({ onConfigChange }) => {
  const [config, setConfig] = useState<DiscordConfig>({
    applicantName: '',
    applicantEmail: '',
    botToken: '',
    channelId: '',
  });

  const [saved, setSaved] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);

  // Load configuration from localStorage on mount
  useEffect(() => {
    const storedName = localStorage.getItem('discord_applicant_name') || '';
    const storedEmail = localStorage.getItem('discord_applicant_email') || '';
    const storedToken = localStorage.getItem('discord_bot_token') || '';
    const storedChannel = localStorage.getItem('discord_channel_id') || '';

    const loadedConfig = {
      applicantName: storedName,
      applicantEmail: storedEmail,
      botToken: storedToken,
      channelId: storedChannel,
    };

    setConfig(loadedConfig);

    const hasConfig = !!(storedToken && storedChannel);
    setIsConfigured(hasConfig);

    if (onConfigChange) {
      onConfigChange(loadedConfig);
    }
  }, []);

  const handleChange = (key: keyof DiscordConfig, value: string) => {
    const updated = { ...config, [key]: value };
    setConfig(updated);
    setSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    localStorage.setItem('discord_applicant_name', config.applicantName);
    localStorage.setItem('discord_applicant_email', config.applicantEmail);
    localStorage.setItem('discord_bot_token', config.botToken);
    localStorage.setItem('discord_channel_id', config.channelId);

    setSaved(true);
    setIsConfigured(!!(config.botToken && config.channelId));

    if (onConfigChange) {
      onConfigChange(config);
    }

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 border-t border-slate-800/80 pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Settings2 className="h-4 w-4 text-slate-400" />
          <Label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Discord Settings (Bonus)
          </Label>
        </div>
        {isConfigured ? (
          <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-500 bg-emerald-500/10 py-0.5 px-2 rounded-full border border-emerald-500/20">
            <ShieldCheck className="h-3 w-3" />
            <span>Active</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[10px] font-medium text-amber-500 bg-amber-500/10 py-0.5 px-2 rounded-full border border-amber-500/20">
            <ShieldAlert className="h-3 w-3" />
            <span>Inactive</span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="applicant-name" className="text-[10px] text-slate-400">
              Applicant Name
            </Label>
            <Input
              id="applicant-name"
              type="text"
              placeholder="Your Name"
              value={config.applicantName}
              onChange={(e) => handleChange('applicantName', e.target.value)}
              className="bg-slate-900/60 border-slate-800 text-xs text-slate-200 placeholder-slate-600 rounded-lg p-1.5 focus:border-blue-500"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="applicant-email" className="text-[10px] text-slate-400">
              Email Address
            </Label>
            <Input
              id="applicant-email"
              type="email"
              placeholder="name@email.com"
              value={config.applicantEmail}
              onChange={(e) => handleChange('applicantEmail', e.target.value)}
              className="bg-slate-900/60 border-slate-800 text-xs text-slate-200 placeholder-slate-600 rounded-lg p-1.5 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="discord-token" className="text-[10px] text-slate-400">
            Discord Bot Token
          </Label>
          <Input
            id="discord-token"
            type="password"
            placeholder="MTIx..."
            value={config.botToken}
            onChange={(e) => handleChange('botToken', e.target.value)}
            className="bg-slate-900/60 border-slate-800 text-xs text-slate-200 placeholder-slate-600 rounded-lg p-1.5 focus:border-blue-500"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="discord-channel" className="text-[10px] text-slate-400">
            Discord Channel ID
          </Label>
          <Input
            id="discord-channel"
            type="text"
            placeholder="1234567890..."
            value={config.channelId}
            onChange={(e) => handleChange('channelId', e.target.value)}
            className="bg-slate-900/60 border-slate-800 text-xs text-slate-200 placeholder-slate-600 rounded-lg p-1.5 focus:border-blue-500"
          />
        </div>

        <Button
          type="submit"
          disabled={saved}
          className={`w-full text-xs font-semibold py-1.5 rounded-lg border transition-all ${
            saved
              ? 'bg-emerald-600 border-emerald-500 hover:bg-emerald-600 text-white'
              : 'bg-slate-900 border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          {saved ? (
            <span className="flex items-center justify-center gap-1.5">
              <Check className="h-3 w-3" />
              Saved Configurations
            </span>
          ) : (
            'Save Configuration'
          )}
        </Button>
      </div>
    </form>
  );
};
