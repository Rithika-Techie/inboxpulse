// ABOUTME: Sidebar component managing generative art styles and team sentiment display.
// ABOUTME: Calculates overall Work IQ email vibe percentages and renders responsive gauge indicators.

'use client';

import React from 'react';
import { useCanvasStore } from '../lib/store';
import { calculateVibeScore } from '../lib/data-utils';
import { Sparkles, Star, LayoutGrid, Heart } from 'lucide-react';

export default function StylePicker() {
  const { artStyle, setArtStyle, currentDataset } = useCanvasStore();

  // Dynamic Vibe Score calculation
  const vibeScore = calculateVibeScore(currentDataset.workIQ.emails);

  // Vibe meter display parameters
  const strokeDasharray = 2 * Math.PI * 45; // Circumference of circle with r=45
  const strokeDashoffset = strokeDasharray - (vibeScore / 100) * strokeDasharray;

  // Determine Vibe text and color
  let vibeLabel = 'Stable';
  let vibeColorClass = 'text-amber-400';
  let vibeBgClass = 'from-amber-500/20 to-transparent';
  let vibeCircleColor = '#eab308'; // Amber

  if (vibeScore > 70) {
    vibeLabel = 'Excellent';
    vibeColorClass = 'text-emerald-400';
    vibeBgClass = 'from-emerald-500/20 to-transparent';
    vibeCircleColor = '#10b981'; // Emerald
  } else if (vibeScore < 45) {
    vibeLabel = 'Stressed';
    vibeColorClass = 'text-red-400';
    vibeBgClass = 'from-red-500/20 to-transparent';
    vibeCircleColor = '#ef4444'; // Red
  }

  const styles = [
    {
      id: 'neon' as const,
      name: 'Neon City',
      icon: Sparkles,
      desc: 'Cyberpunk glow, perspective digital grid lines, and laser particle pathways.',
      colors: 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/30',
      activeColors: 'border-[#10b981] bg-[#10b981]/20 shadow-[#10b981]/25 text-emerald-400',
    },
    {
      id: 'starry' as const,
      name: 'Starry Night',
      icon: Star,
      desc: 'Post-impressionist constellation lines, celestial stars, and glowing gold streams.',
      colors: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
      activeColors: 'border-sky-400 bg-sky-500/25 shadow-sky-500/25 text-sky-300',
    },
    {
      id: 'bauhaus' as const,
      name: 'Bauhaus Balance',
      icon: LayoutGrid,
      desc: 'Modernist geometric frames, solid primary shapes, and bold black structural links.',
      colors: 'bg-zinc-700/15 text-zinc-300 border-zinc-700/30',
      activeColors: 'border-zinc-400 bg-zinc-700/30 shadow-zinc-500/10 text-white',
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Visual Sentiment Team Vibe Section */}
      <div className={`p-5 rounded-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md overflow-hidden relative bg-gradient-to-b ${vibeBgClass}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Team Vibe Indicator</h3>
          <Heart className={`w-4 h-4 ${vibeColorClass} fill-current`} />
        </div>

        <div className="flex items-center gap-6">
          {/* Circular Progress Gauge */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              {/* Back track */}
              <circle
                cx="48"
                cy="48"
                r="42"
                className="stroke-slate-800"
                strokeWidth="7"
                fill="none"
              />
              {/* Progress track */}
              <circle
                cx="48"
                cy="48"
                r="42"
                stroke={vibeCircleColor}
                strokeWidth="7"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-mono text-white leading-none">
                {vibeScore}%
              </span>
              <span className="text-[8px] text-slate-500 mt-0.5 uppercase tracking-wide">Vibe</span>
            </div>
          </div>

          <div className="flex-grow">
            <div className="text-slate-400 text-xs">Calculated state:</div>
            <div className={`text-lg font-extrabold ${vibeColorClass} leading-tight`}>{vibeLabel}</div>
            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
              Derived from simulated Work IQ emails. Blockers drop the score; positive sprints elevate it.
            </p>
          </div>
        </div>
      </div>

      {/* Art Style Picker Section */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Aesthetic Universe</h3>

        <div className="flex flex-col gap-3">
          {styles.map((style) => {
            const Icon = style.icon;
            const isActive = artStyle === style.id;
            return (
              <button
                key={style.id}
                onClick={() => setArtStyle(style.id)}
                className={`w-full p-4 text-left rounded-2xl border transition-all active:scale-[0.98] flex gap-3.5 group cursor-pointer ${
                  isActive
                    ? `${style.activeColors} shadow-lg shadow-black/40`
                    : 'border-slate-800/60 bg-slate-900/30 hover:bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`p-2.5 rounded-xl border flex items-center justify-center h-fit transition-transform group-hover:scale-110 ${
                  isActive ? 'bg-black/30 border-white/10' : 'bg-slate-950 border-slate-800/80'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-grow">
                  <div className="text-xs font-bold text-white transition-colors group-hover:text-indigo-400">
                    {style.name}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                    {style.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
