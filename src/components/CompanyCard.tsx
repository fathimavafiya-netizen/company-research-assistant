"use client";

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { CompanyInfo } from '@/types';
import {
  Building2,
  Globe,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  PackageCheck,
  BookOpen,
  Calendar,
  Users,
  Compass,
} from 'lucide-react';

interface CompanyCardProps {
  data: CompanyInfo;
  sources?: string[];
}

export const CompanyCard: React.FC<CompanyCardProps> = ({ data, sources = [] }) => {
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  return (
    <div className="w-full bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-2xl space-y-8 overflow-hidden relative">
      {/* Visual background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl -z-10" />

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-100 tracking-tight">{data.name.value}</h2>
              {data.industry.value && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-semibold tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full uppercase">
                    {data.industry.value}
                  </span>
                  <span className="text-[9px] text-slate-500 italic">Source: {data.industry.source}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-3 text-xs text-slate-400 min-w-[280px]">
          {data.website.value && (
            <a
              href={data.website.value}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-blue-400 transition-colors group"
            >
              <Globe className="h-4 w-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
              <span className="truncate max-w-[180px]">{data.website.value.replace(/^https?:\/\//, '')}</span>
            </a>
          )}
          {data.phone.value && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-500" />
              <span className="truncate">{data.phone.value}</span>
            </div>
          )}
          {data.address.value && (
            <div className="flex items-center gap-2 sm:col-span-2 md:col-span-1 lg:col-span-2">
              <MapPin className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="truncate max-w-[260px]" title={data.address.value}>{data.address.value}</span>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Metadata Sub-Grid (Founded, Employees, Headquarters) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/30 border border-slate-900 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Founded</span>
            <span className="text-xs font-bold text-slate-350 truncate">{data.founded.value}</span>
            <span className="text-[8px] text-slate-600 truncate italic">Src: {data.founded.source}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
            <Users className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Employees</span>
            <span className="text-xs font-bold text-slate-350 truncate">{data.employees.value}</span>
            <span className="text-[8px] text-slate-600 truncate italic">Src: {data.employees.source}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
            <Compass className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">HQ City</span>
            <span className="text-xs font-bold text-slate-350 truncate">{data.headquarters.value}</span>
            <span className="text-[8px] text-slate-600 truncate italic">Src: {data.headquarters.source}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-500" />
            Company Overview
          </h3>
          <span className="text-[9px] text-slate-500 italic">Source: {data.summary.source}</span>
        </div>
        <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed text-justify space-y-4">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="mb-4">{children}</p>,
              h1: ({ children }) => <h1 className="text-lg font-bold text-white mt-4 mb-2">{children}</h1>,
              h2: ({ children }) => <h2 className="text-base font-bold text-white mt-3 mb-2">{children}</h2>,
              ul: ({ children }) => <ul className="list-disc pl-5 mb-4">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-5 mb-4">{children}</ol>,
              li: ({ children }) => <li className="mb-1">{children}</li>,
              strong: ({ children }) => <strong className="font-bold text-blue-400">{children}</strong>,
            }}
          >
            {data.summary.value}
          </ReactMarkdown>
        </div>
      </div>

      {/* Products & Pain Points */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        {/* Products */}
        {data.products.value && data.products.value.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <PackageCheck className="h-4 w-4 text-emerald-400" />
                Key Products & Services
              </h4>
              <ul className="space-y-2.5">
                {data.products.value.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-350">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-right border-t border-slate-800/40 pt-2">
              <span className="text-[8px] text-slate-650 italic">Source: {data.products.source}</span>
            </div>
          </div>
        )}

        {/* Pain Points */}
        {data.pain_points.value && data.pain_points.value.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Identified Pain Points & Risks
              </h4>
              <ul className="space-y-2.5">
                {data.pain_points.value.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-350">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-right border-t border-slate-800/40 pt-2">
              <span className="text-[8px] text-slate-650 italic">Source: {data.pain_points.source}</span>
            </div>
          </div>
        )}
      </div>

      {/* Citations list */}
      {sources.length > 0 && (
        <div className="border-t border-slate-850 pt-5">
          <button
            onClick={() => setSourcesExpanded(!sourcesExpanded)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-400 transition-colors cursor-pointer"
          >
            <span>Source Citations & Visited Nodes ({sources.length})</span>
            {sourcesExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {sourcesExpanded && (
            <div className="mt-3 bg-slate-950/40 border border-slate-850/80 rounded-xl p-4 text-xs font-mono space-y-2.5 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-semibold border-b border-slate-900 pb-2">
                <div className="flex items-center gap-1.5">
                  <span>✓ Website Crawl</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>✓ Wikipedia API</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>✓ LinkedIn</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>✓ Crunchbase Profile</span>
                </div>
              </div>
              <p className="text-[9px] text-slate-600 mb-1">Crawl pages visited and public search citations mapped:</p>
              {sources.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2 text-slate-400 truncate">
                  <span className="text-[10px] text-slate-650">[{idx + 1}]</span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 hover:underline truncate"
                  >
                    {url}
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
