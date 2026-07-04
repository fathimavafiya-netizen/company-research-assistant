"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ResearchProgress } from '@/types';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

interface ProgressCardProps {
  progress: ResearchProgress;
}

interface StepItem {
  step: ResearchProgress['step'];
  label: string;
  percentage: number;
}

// Exact steps and percentages aligned with the research execution pipeline
const STEPS: StepItem[] = [
  { step: 'searching', label: 'Input validated', percentage: 5 },
  { step: 'finding_website', label: 'Official website found', percentage: 15 },
  { step: 'crawling', label: 'Public search complete', percentage: 30 },
  { step: 'extracting', label: 'Website crawling complete', percentage: 50 },
  { step: 'analyzing', label: 'AI analysis complete', percentage: 70 },
  { step: 'competitors', label: 'Competitor analysis complete', percentage: 85 },
  { step: 'generating_pdf', label: 'PDF generated', percentage: 95 },
  { step: 'done', label: 'Report ready', percentage: 100 },
];

export const ProgressCard: React.FC<ProgressCardProps> = ({ progress }) => {
  const currentStepIndex = STEPS.findIndex((step) => step.step === progress.step);
  
  // Calculate percentage dynamically from the current step's threshold
  const displayPercentage = progress.step === 'done' 
    ? 100 
    : progress.step === 'error' 
      ? 100 
      : progress.percentage || (currentStepIndex !== -1 ? STEPS[currentStepIndex].percentage : 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-xl p-6 shadow-2xl relative overflow-hidden"
    >
      {/* Visual background glows */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
      <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-200">Executing Corporate Audit...</h3>
            <p className="text-xs text-slate-400">{progress.message}</p>
          </div>
          <span className="text-lg font-bold text-blue-400 font-mono">
            {displayPercentage}%
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-1.5 bg-slate-800/60 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${displayPercentage}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              progress.step === 'error' 
                ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
            }`}
          />
        </div>

        {/* Dynamic step checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {STEPS.map((step, idx) => {
            const isCompleted = currentStepIndex > idx || progress.step === 'done';
            const isActive = step.step === progress.step && progress.step !== 'done' && progress.step !== 'error';
            const isFailed = progress.step === 'error' && step.step === progress.step;

            return (
              <div key={idx} className="flex items-center gap-2.5 text-xs">
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : isActive ? (
                  <Loader2 className="h-4 w-4 text-blue-400 animate-spin shrink-0" />
                ) : isFailed ? (
                  <span className="text-rose-500 font-bold shrink-0">✕</span>
                ) : (
                  <Circle className="h-4 w-4 text-slate-700 shrink-0" />
                )}
                <span
                  className={`${
                    isCompleted
                      ? 'text-slate-450 line-through decoration-slate-800/60'
                      : isActive
                      ? 'text-blue-400 font-semibold'
                      : 'text-slate-600'
                  }`}
                >
                  {step.percentage}%: {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
