"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { AttributedValue, Competitor } from '@/types';
import { ExternalLink, Layers, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface CompetitorCardProps {
  competitors: AttributedValue<Competitor[]>;
}

const cardVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: (idx: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: idx * 0.08,
      duration: 0.4,
      ease: 'easeOut',
    },
  }),
};

export const CompetitorCard: React.FC<CompetitorCardProps> = ({ competitors }) => {
  if (!competitors || !competitors.value || competitors.value.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
            Key Industry Competitors
          </h3>
        </div>
        <span className="text-[9px] text-slate-500 italic">Source: {competitors.source}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {competitors.value.map((competitor, idx) => {
          const displayUrl = competitor.website
            ? competitor.website.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]
            : 'Link not available';

          return (
            <motion.div
              key={idx}
              custom={idx}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-20px' }}
              variants={cardVariants as any}
              whileHover={{ y: -4, borderColor: 'rgba(59, 130, 246, 0.35)', backgroundColor: 'rgba(30, 41, 59, 0.4)' }}
              className="flex flex-col justify-between p-5 bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-xl hover:shadow-[0_4px_25px_rgba(59,130,246,0.05)] transition-all relative overflow-hidden group"
            >
              {/* Card top details */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors truncate">
                      {competitor.name}
                    </h4>
                    {competitor.industry && (
                      <span className="text-[9px] font-semibold text-blue-400/90 bg-blue-500/10 py-0.5 px-1.5 rounded uppercase mt-1 inline-block">
                        {competitor.industry}
                      </span>
                    )}
                  </div>
                  
                  {competitor.website && (
                    <a
                      href={competitor.website.startsWith('http') ? competitor.website : `https://${competitor.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 bg-slate-800/60 hover:bg-blue-600 border border-slate-700/60 hover:border-blue-500 text-slate-400 hover:text-white rounded-lg transition-all shrink-0 cursor-pointer"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {/* Reason Competitor */}
                {competitor.reason && (
                  <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/20 border border-slate-900/50 rounded-lg p-2.5">
                    {competitor.reason}
                  </p>
                )}
              </div>

              {/* Card footer details */}
              {competitor.website && (
                <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mt-4 border-t border-slate-800/30 pt-2.5">
                  <ExternalLink className="h-3 w-3 text-slate-650" />
                  <a
                    href={competitor.website.startsWith('http') ? competitor.website : `https://${competitor.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 hover:underline truncate"
                  >
                    {displayUrl}
                  </a>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
