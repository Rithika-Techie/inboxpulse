// ABOUTME: Main Dashboard layout component assembling the Data Canvas interface.
// ABOUTME: Combines the style controller, canvas rendering pane, and workspace editor.

'use client';

import React from 'react';
import { useCanvasStore } from '../lib/store';
import StylePicker from '../components/style-picker';
import CanvasViewer from '../components/canvas-viewer';
import DataEditor from '../components/data-editor';
import { Database, Zap, BookOpen } from 'lucide-react';

export default function Home() {
  const { currentDataset, artStyle } = useCanvasStore();

  // Determine wrapping dashboard colors based on art style
  const isBauhaus = artStyle === 'bauhaus';
  const themeBg = isBauhaus ? 'bg-[#ebe8de]' : 'bg-[#060309]';
  const themeHeaderBorder = isBauhaus ? 'border-zinc-300' : 'border-slate-800';
  const themeTitleColor = isBauhaus ? 'text-zinc-900' : 'text-white';
  const themeSubtitleColor = isBauhaus ? 'text-zinc-600' : 'text-slate-400';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 font-sans ${themeBg} text-slate-100 pb-8`}>
      {/* Premium Header */}
      <header className={`px-6 py-4 border-b transition-colors duration-500 ${themeHeaderBorder} backdrop-blur-md bg-opacity-70 flex flex-col md:flex-row items-start md:items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center">
            <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h1 className={`text-base font-black uppercase tracking-wider ${themeTitleColor} flex items-center gap-2`}>
              The Data Canvas
              <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Hackathon Prototype
              </span>
            </h1>
            <p className={`text-[10px] ${themeSubtitleColor} mt-0.5 font-medium`}>
              Procedural Generative Art representing Microsoft Work IQ & Fabric IQ feeds
            </p>
          </div>
        </div>

        {/* Live status telemetry panel */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/40 border border-slate-800/60 backdrop-blur-sm">
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[10px] text-slate-400 font-medium">
              Workspace: <strong className="text-white">{currentDataset.workspaceName}</strong>
            </span>
          </div>

          <a
            href="https://github.com/features/copilot"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-white transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Copilot Assisted
          </a>
        </div>
      </header>

      {/* Main Column Grid */}
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 pt-6 max-w-[1600px] w-full mx-auto">
        {/* Column 1: Style Picker & Vibe Gauge (Left) */}
        <section className="lg:col-span-3 flex flex-col">
          <StylePicker />
        </section>

        {/* Column 2: Central Canvas (Middle) */}
        <section className={`lg:col-span-6 flex flex-col rounded-2xl border overflow-hidden transition-all duration-500 bg-opacity-40 backdrop-blur-md relative ${
          isBauhaus 
            ? 'border-zinc-300 bg-[#fbf9f3] shadow-inner' 
            : 'border-slate-800 bg-slate-950/40'
        }`}>
          <CanvasViewer />
        </section>

        {/* Column 3: Data Editor & Simulator (Right) */}
        <section className="lg:col-span-3 flex flex-col">
          <DataEditor />
        </section>
      </main>
    </div>
  );
}
