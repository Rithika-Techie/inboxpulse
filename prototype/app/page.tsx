// ABOUTME: Main Dashboard page assembling the InboxPulse workspace interface.
// ABOUTME: Integrates filters, the contact card grid, and the slide-out detail panel.

'use client';

import React, { useState } from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus } from '../lib/work-iq-utils';
import { ProjectFilter } from '../components/project-filter';
import { RelationshipGrid } from '../components/relationship-grid';
import { RelationshipMap } from '../components/relationship-map';
import { GlobalCopilot } from '../components/global-copilot';
import { DetailPanel } from '../components/detail-panel';
import { Mail, Zap, RefreshCw, Layers } from 'lucide-react';

const themeColors = {
  obsidian: {
    accent: 'indigo',
    accentText: 'text-indigo-400',
    accentTextLight: 'text-indigo-300',
    accentBg: 'bg-indigo-500/10',
    accentBgHover: 'hover:bg-indigo-500/20',
    accentBorder: 'border-indigo-500/20',
    accentBorderStrong: 'border-indigo-500/30',
    accentBorderHover: 'hover:border-indigo-400',
    accentShadow: 'shadow-[0_0_20px_rgba(99,102,241,0.12)]',
    accentShadowButton: 'shadow-[0_0_15px_rgba(99,102,241,0.08)]',
    accentShadowActive: 'shadow-[0_0_12px_rgba(99,102,241,0.3)]',
    accentButtonBg: 'bg-indigo-600',
    glowHover: 'hover:shadow-indigo-500/5',
  },
  cyberpunk: {
    accent: 'cyan',
    accentText: 'text-cyan-400',
    accentTextLight: 'text-cyan-300',
    accentBg: 'bg-cyan-500/10',
    accentBgHover: 'hover:bg-cyan-500/20',
    accentBorder: 'border-cyan-500/20',
    accentBorderStrong: 'border-cyan-500/30',
    accentBorderHover: 'hover:border-cyan-400',
    accentShadow: 'shadow-[0_0_20px_rgba(6,182,212,0.12)]',
    accentShadowButton: 'shadow-[0_0_15px_rgba(6,182,212,0.08)]',
    accentShadowActive: 'shadow-[0_0_12px_rgba(6,182,212,0.3)]',
    accentButtonBg: 'bg-cyan-600',
    glowHover: 'hover:shadow-cyan-500/5',
  },
  neon: {
    accent: 'fuchsia',
    accentText: 'text-fuchsia-400',
    accentTextLight: 'text-fuchsia-300',
    accentBg: 'bg-fuchsia-500/10',
    accentBgHover: 'hover:bg-fuchsia-500/20',
    accentBorder: 'border-fuchsia-500/20',
    accentBorderStrong: 'border-fuchsia-500/30',
    accentBorderHover: 'hover:border-fuchsia-400',
    accentShadow: 'shadow-[0_0_20px_rgba(217,70,239,0.12)]',
    accentShadowButton: 'shadow-[0_0_15px_rgba(217,70,239,0.08)]',
    accentShadowActive: 'shadow-[0_0_12px_rgba(217,70,239,0.3)]',
    accentButtonBg: 'bg-fuchsia-600',
    glowHover: 'hover:shadow-fuchsia-500/5',
  },
};

export default function Home() {
  const { 
    contacts, 
    emails, 
    meetings, 
    resolvedActionItems, 
    resetStore, 
    copilotEnabled, 
    toggleCopilot, 
    activeContactId,
    activeTheme,
    setTheme
  } = useWorkspaceStore();
  const [dashboardView, setDashboardView] = useState<'grid' | 'network'>('grid');

  const colors = themeColors[activeTheme];

  // Compute overall statistics
  const stats = contacts.reduce(
    (acc, contact) => {
      const status = calculateStatus(contact, emails, meetings, resolvedActionItems);
      acc[status] += 1;
      return acc;
    },
    { red: 0, yellow: 0, green: 0 }
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-slate-100 pb-16 overflow-x-hidden font-sans selection:bg-indigo-500/35 relative">
      {/* Decorative background glows */}
      {activeTheme === 'obsidian' && (
        <>
          <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] rounded-full bg-indigo-950/20 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-[-15%] right-[-15%] w-[60%] h-[60%] rounded-full bg-emerald-950/15 blur-[130px] pointer-events-none" />
          <div className="absolute top-[35%] left-[20%] w-[35%] h-[35%] rounded-full bg-rose-950/10 blur-[120px] pointer-events-none" />
        </>
      )}
      {activeTheme === 'cyberpunk' && (
        <>
          <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] rounded-full bg-cyan-950/20 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-[-15%] right-[-15%] w-[60%] h-[60%] rounded-full bg-teal-950/15 blur-[130px] pointer-events-none" />
          <div className="absolute top-[35%] left-[20%] w-[35%] h-[35%] rounded-full bg-indigo-950/10 blur-[120px] pointer-events-none" />
        </>
      )}
      {activeTheme === 'neon' && (
        <>
          <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] rounded-full bg-fuchsia-950/20 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-[-15%] right-[-15%] w-[60%] h-[60%] rounded-full bg-pink-950/15 blur-[130px] pointer-events-none" />
          <div className="absolute top-[35%] left-[20%] w-[35%] h-[35%] rounded-full bg-violet-950/10 blur-[120px] pointer-events-none" />
        </>
      )}

      {/* Premium Header */}
      <header className="relative z-10 px-8 py-5 border-b border-white/5 bg-slate-950/40 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl ${colors.accentBg} ${colors.accentBorder} flex items-center justify-center ${colors.accentShadow}`}>
            <Zap className={`w-5.5 h-5.5 ${colors.accentText} animate-pulse`} />
          </div>
          <div>
            <h1 className="text-base font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              InboxPulse
              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${colors.accentBg} ${colors.accentTextLight} border ${colors.accentBorder}`}>
                Work IQ Center
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Transforming chronological mailboxes into relationship-first workspaces
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Theme Selector */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-white/5">
            {(['obsidian', 'cyberpunk', 'neon'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer select-none border border-transparent ${
                  activeTheme === t
                    ? t === 'obsidian'
                      ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                      : t === 'cyberpunk'
                      ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                      : 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30 shadow-[0_0_12px_rgba(217,70,239,0.2)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={() => resetStore()}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900/80 border border-slate-800 hover:border-slate-650 hover:text-white rounded-xl text-slate-350 transition-all cursor-pointer shadow-sm ${colors.glowHover} hover:-translate-y-0.5 active:translate-y-0 duration-200`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
          
          <button
            onClick={() => toggleCopilot()}
            className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 select-none ${
              copilotEnabled
                ? `${colors.accentBg} ${colors.accentBorderStrong} ${colors.accentTextLight} hover:bg-indigo-550/15 ${colors.accentBorderHover} ${colors.accentShadowButton}`
                : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-400 hover:bg-slate-900/75'
            }`}
          >
            <Layers className={`w-4 h-4 transition-transform duration-300 ${copilotEnabled ? `${colors.accentText} rotate-180` : 'text-slate-600'}`} />
            {copilotEnabled ? 'Copilot Enabled' : 'Copilot Disabled'}
          </button>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="relative z-10 flex-grow max-w-[1440px] w-full mx-auto px-8 pt-8 space-y-8">
        
        {/* Status Stat Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Red widget */}
          <div className="group flex items-center justify-between p-5 rounded-2xl glass-panel glass-panel-hover relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500/70" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Action Needed</p>
              <h3 className="text-2xl font-black text-rose-450 mt-1">{stats.red} Contacts</h3>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-450 border border-rose-500/20 group-hover:scale-110 transition-transform duration-300">
              <Mail className="w-5 h-5" />
            </div>
          </div>

          {/* Yellow widget */}
          <div className="group flex items-center justify-between p-5 rounded-2xl glass-panel glass-panel-hover relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500/70" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Waiting on Reply</p>
              <h3 className="text-2xl font-black text-amber-450 mt-1">{stats.yellow} Contacts</h3>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-450 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
              <Mail className="w-5 h-5" />
            </div>
          </div>

          {/* Green widget */}
          <div className="group flex items-center justify-between p-5 rounded-2xl glass-panel glass-panel-hover relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500/70" />
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">All Clear & Caught Up</p>
              <h3 className="text-2xl font-black text-emerald-450 mt-1">{stats.green} Contacts</h3>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
              <Mail className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Workspace Health Distribution Bar */}
        {(() => {
          const total = contacts.length;
          const redPercent = total > 0 ? (stats.red / total) * 100 : 0;
          const yellowPercent = total > 0 ? (stats.yellow / total) * 100 : 0;
          const greenPercent = total > 0 ? (stats.green / total) * 100 : 0;
          const operationalClear = Math.round(greenPercent);

          return (
            <div className="p-6 rounded-2xl glass-panel space-y-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-350">
                    Workspace Relationship Health index
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-semibold">
                    Real-time status allocation based on Work IQ emails and meeting tasks
                  </p>
                </div>
                <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {operationalClear}% Operational Clear
                </span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-950/50 p-0.5 border border-slate-900">
                {stats.red > 0 && (
                  <div 
                    style={{ width: `${redPercent}%` }} 
                    className="bg-gradient-to-r from-rose-500 to-rose-450 transition-all duration-500 rounded-l-full" 
                    title={`Action Needed: ${stats.red} contacts`} 
                  />
                )}
                {stats.yellow > 0 && (
                  <div 
                    style={{ width: `${yellowPercent}%` }} 
                    className="bg-gradient-to-r from-amber-500 to-amber-450 transition-all duration-500" 
                    title={`Waiting on response: ${stats.yellow} contacts`} 
                  />
                )}
                {stats.green > 0 && (
                  <div 
                    style={{ width: `${greenPercent}%` }} 
                    className="bg-gradient-to-r from-emerald-500 to-emerald-450 transition-all duration-500 rounded-r-full" 
                    title={`All clear: ${stats.green} contacts`} 
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-6 text-[10px] text-slate-400 font-semibold pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                  <span>Action Needed ({stats.red})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                  <span>Waiting on Response ({stats.yellow})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                  <span>All Clear ({stats.green})</span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Workspace Layout Control Panel */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/40 border border-white/5">
          <div className="flex p-1 rounded-xl bg-slate-950/80 border border-white/5 w-fit">
            <button
              onClick={() => setDashboardView('grid')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
                dashboardView === 'grid'
                  ? `${colors.accentButtonBg} text-white ${colors.accentShadowActive}`
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Workspace Grid
            </button>
            <button
              onClick={() => setDashboardView('network')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
                dashboardView === 'network'
                  ? `${colors.accentButtonBg} text-white ${colors.accentShadowActive}`
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Relationship Network Map
            </button>
          </div>
          <ProjectFilter />
        </div>

        {/* Split Screen Workspace Area */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Grid or Map */}
          <div className={copilotEnabled ? 'lg:col-span-8' : 'lg:col-span-12'}>
            {dashboardView === 'network' ? (
              <RelationshipMap />
            ) : (
              <RelationshipGrid />
            )}
          </div>

          {/* Right Column: Embedded Copilot or Detail Pane */}
          {copilotEnabled && (
            <div className="lg:col-span-4 animate-fade-in">
              {activeContactId ? (
                <DetailPanel />
              ) : (
                <GlobalCopilot />
              )}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
