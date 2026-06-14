// ABOUTME: Main Dashboard page assembling the InboxPulse workspace interface.
// ABOUTME: Integrates filters, the contact card grid, and the slide-out detail panel.

'use client';

import React from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus } from '../lib/work-iq-utils';
import { ProjectFilter } from '../components/project-filter';
import { RelationshipGrid } from '../components/relationship-grid';
import { DetailPanel } from '../components/detail-panel';
import { Mail, Zap, RefreshCw, Layers } from 'lucide-react';

export default function Home() {
  const { contacts, emails, meetings, resolvedActionItems, resetStore } = useWorkspaceStore();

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
    <div className="min-h-screen flex flex-col bg-[#080B10] text-slate-100 pb-12 overflow-x-hidden font-sans selection:bg-indigo-500/35">
      {/* Decorative background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-950/10 blur-[120px] pointer-events-none" />

      {/* Premium Header */}
      <header className="relative z-10 px-6 py-4 border-b border-slate-850/80 bg-slate-950/25 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.08)]">
            <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
              InboxPulse
              <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Work IQ Center
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
              Transforming chronological mailboxes into relationship-first workspaces
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => resetStore()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:text-white rounded-lg text-slate-400 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Demo Data
          </button>
          <div className="hidden xs:flex items-center gap-1.5 text-[10px] font-bold text-slate-500 border border-slate-900/30 px-3 py-1.5 rounded-lg">
            <Layers className="w-3.5 h-3.5" />
            Copilot Assisted
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="relative z-10 flex-grow max-w-[1440px] w-full mx-auto px-6 pt-8 space-y-6">
        
        {/* Status Stat Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/20 border border-slate-850 backdrop-blur-md">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Action Needed</p>
              <h3 className="text-xl font-bold text-rose-400 mt-0.5">{stats.red} Contacts</h3>
            </div>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
              <Mail className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/20 border border-slate-850 backdrop-blur-md">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Waiting on Reply</p>
              <h3 className="text-xl font-bold text-amber-400 mt-0.5">{stats.yellow} Contacts</h3>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Mail className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/20 border border-slate-850 backdrop-blur-md">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">All Clear & Caught Up</p>
              <h3 className="text-xl font-bold text-emerald-400 mt-0.5">{stats.green} Contacts</h3>
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Mail className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Tab Filters */}
        <ProjectFilter />

        {/* Contact Cards Grid */}
        <RelationshipGrid />

        {/* Side Detail Overlay Panel */}
        <DetailPanel />

      </main>
    </div>
  );
}
