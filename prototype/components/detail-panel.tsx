// ABOUTME: Slide-out panel detail drawer showing collaboration timeline and AI reply draft editor.
// ABOUTME: Supports task checklists, timeline tracking, and context-grounded email drafting actions.

'use client';

import React, { useState, useEffect } from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus, extractActionItems, generateDraft } from '../lib/work-iq-utils';
import { X, Send, Plus, Calendar, Mail, CheckSquare, Square, AlertCircle, RefreshCw, Layers } from 'lucide-react';

const themeColors = {
  obsidian: {
    accentText: 'text-indigo-400',
    accentTextHover: 'hover:text-indigo-400',
    accentBorder: 'border-indigo-500',
    accentBg: 'bg-indigo-600',
    accentBgHover: 'hover:bg-indigo-600',
    accentBorderHover: 'hover:border-indigo-500',
    accentFocus: 'focus:border-indigo-500',
    accentFocusGlow: 'focus:border-indigo-500/70',
    accentBorderBox: 'border-indigo-950/40',
    pingBg: 'bg-indigo-500',
    accentButton: 'bg-indigo-600/90 hover:bg-indigo-600 border-indigo-500 text-indigo-100 hover:text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]',
    timelineIcon: 'border-indigo-500/50 text-indigo-400',
    timelineText: 'text-indigo-400'
  },
  cyberpunk: {
    accentText: 'text-cyan-400',
    accentTextHover: 'hover:text-cyan-400',
    accentBorder: 'border-cyan-500',
    accentBg: 'bg-cyan-600',
    accentBgHover: 'hover:bg-cyan-600',
    accentBorderHover: 'hover:border-cyan-500',
    accentFocus: 'focus:border-cyan-500',
    accentFocusGlow: 'focus:border-cyan-500/70',
    accentBorderBox: 'border-cyan-950/40',
    pingBg: 'bg-cyan-500',
    accentButton: 'bg-cyan-600/90 hover:bg-cyan-650 border-cyan-500 text-cyan-100 hover:text-white shadow-[0_0_15px_rgba(6,182,212,0.15)]',
    timelineIcon: 'border-cyan-500/50 text-cyan-400',
    timelineText: 'text-cyan-400'
  },
  neon: {
    accentText: 'text-fuchsia-400',
    accentTextHover: 'hover:text-fuchsia-400',
    accentBorder: 'border-fuchsia-500',
    accentBg: 'bg-fuchsia-600',
    accentBgHover: 'hover:bg-fuchsia-600',
    accentBorderHover: 'hover:border-fuchsia-500',
    accentFocus: 'focus:border-fuchsia-500',
    accentFocusGlow: 'focus:border-fuchsia-500/70',
    accentBorderBox: 'border-fuchsia-950/40',
    pingBg: 'bg-fuchsia-500',
    accentButton: 'bg-fuchsia-600/90 hover:bg-fuchsia-650 border-fuchsia-500 text-fuchsia-100 hover:text-white shadow-[0_0_15px_rgba(217,70,239,0.15)]',
    timelineIcon: 'border-fuchsia-500/50 text-fuchsia-400',
    timelineText: 'text-fuchsia-400'
  }
};

export function DetailPanel() {
  const {
    contacts,
    emails,
    meetings,
    resolvedActionItems,
    customActionItems,
    activeContactId,
    setActiveContactId,
    toggleActionItem,
    addActionItem,
    approveDraft,
    copilotEnabled,
    activeTheme
  } = useWorkspaceStore();

  const [newTaskText, setNewTaskText] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [tone, setTone] = useState<'professional' | 'casual' | 'urgent'>('professional');

  const colors = themeColors[activeTheme];

  // Retrieve current active contact
  const contact = contacts.find((c) => c.id === activeContactId);

  // Retrieve core and custom action items (safe checks if contact exists)
  const baseItems = contact ? extractActionItems(contact, emails, meetings, resolvedActionItems) : [];
  const customItems = contact
    ? customActionItems.filter((item) => item.contactId === contact.id).map((item) => item.task)
    : [];
  
  const allActionItems = [...new Set([...baseItems, ...customItems])];
  const pendingItems = allActionItems.filter((item) => !resolvedActionItems.includes(item));
  const completedItems = allActionItems.filter((item) => resolvedActionItems.includes(item));

  // Determine trigger context for draft generation
  const unansweredEmails = contact
    ? emails.filter((e) => e.senderId === contact.id && e.recipientId === 'user' && !e.isReplied)
    : [];
  const triggerEmail = unansweredEmails.find((e) => e.body.includes('?')) || unansweredEmails[0] || null;
  const triggerTask = pendingItems[0] || null;

  // Generate initial draft when contact changes
  useEffect(() => {
    if (contact) {
      const draft = generateDraft(contact, triggerEmail, triggerTask, tone);
      setDraftContent(draft);
      setSendSuccess(false);
    }
  }, [activeContactId, triggerEmail, triggerTask, contact, tone]);

  // Determine subject for the draft
  const getDraftSubject = () => {
    if (triggerEmail) {
      return triggerEmail.subject.startsWith('RE:') ? triggerEmail.subject : `RE: ${triggerEmail.subject}`;
    }
    if (triggerTask) {
      return `Follow-up: ${triggerTask.substring(0, 30)}${triggerTask.length > 30 ? '...' : ''}`;
    }
    return 'Project coordination catch-up';
  };

  const draftSubject = getDraftSubject();

  // Status and color mappings
  const status = contact ? calculateStatus(contact, emails, meetings, resolvedActionItems) : 'green';
  const statusStyles = {
    red: {
      text: 'Action Needed from You',
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/20'
    },
    yellow: {
      text: 'Waiting on response',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20'
    },
    green: {
      text: 'All Caught Up',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20'
    }
  }[status];

  // Collate communication timeline (newest first)
  const timelineEvents = contact
    ? [
        ...emails
          .filter((e) => (e.senderId === contact.id && e.recipientId === 'user') || (e.senderId === 'user' && e.recipientId === contact.id))
          .map((e) => ({
            type: 'email' as const,
            id: e.id,
            title: e.senderId === 'user' ? 'You Sent Email' : `${contact.name} Sent Email`,
            subtitle: e.subject,
            body: e.body,
            time: new Date(e.timestamp),
            highlight: e.senderId === contact.id && !e.isReplied && e.body.includes('?')
          })),
        ...meetings
          .filter((m) => m.participants.includes(contact.id))
          .map((m) => ({
            type: 'meeting' as const,
            id: m.id,
            title: `Teams Sync: "${m.title}"`,
            subtitle: m.summary,
            body: m.actionItems && m.actionItems.length > 0 ? `Action Items: ${m.actionItems.join(', ')}` : '',
            time: new Date(m.startTime),
            highlight: false
          }))
      ].sort((a, b) => b.time.getTime() - a.time.getTime())
    : [];

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim() || !contact) return;
    addActionItem(contact.id, newTaskText.trim());
    setNewTaskText('');
  };

  const handleApproveAndSend = () => {
    if (!contact) return;
    setIsSending(true);
    // Simulate sending network latency
    setTimeout(() => {
      approveDraft(contact.id, draftSubject, draftContent);
      setIsSending(false);
      setSendSuccess(true);
      setTimeout(() => {
        setSendSuccess(false);
      }, 3000);
    }, 800);
  };

  // If no contact selected, hide drawer
  if (!contact) return null;

  return (
    <div className="flex flex-col h-[520px] rounded-2xl glass-panel border border-white/5 bg-[#000000]/85 shadow-lg overflow-hidden animate-fade-in">
      
      {/* Drawer Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-slate-950/45">
        <div className="flex items-center gap-3.5">
          <img
            src={contact.avatar}
            alt={contact.name}
            className="w-9 h-9 rounded-full border border-slate-700 bg-slate-800"
          />
          <div>
            <h2 className="font-bold text-slate-100 text-xs">{contact.name}</h2>
            <p className="text-[10px] text-slate-450 mt-0.5">{contact.role}</p>
          </div>
        </div>
        <button
          onClick={() => setActiveContactId(null)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          title="Return to Global Copilot"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Status Alert Badge */}
          <div className={`flex items-center gap-2.5 p-3 rounded-xl border ${statusStyles.bg}`}>
            <AlertCircle className={`w-5 h-5 ${statusStyles.color}`} />
            <div className="text-xs font-semibold">
              Status: <span className={statusStyles.color}>{statusStyles.text}</span>
            </div>
          </div>

          {/* Action Items Checklist */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Action Items & Deliverables
            </h3>
            
            {/* Checklist items */}
            <div className="space-y-1.5">
              {pendingItems.map((item, idx) => (
                <div
                  key={`pending-${idx}`}
                  onClick={() => toggleActionItem(item)}
                  className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-950/20 border border-slate-850 hover:bg-slate-800/20 cursor-pointer transition-colors"
                >
                  <Square className="w-4 h-4 text-slate-500 pt-0.5" />
                  <span className="text-xs text-slate-200">{item}</span>
                </div>
              ))}

              {completedItems.map((item, idx) => (
                <div
                  key={`completed-${idx}`}
                  onClick={() => toggleActionItem(item)}
                  className="flex items-start gap-2.5 p-2 rounded-lg bg-emerald-950/10 border border-emerald-900/10 hover:bg-slate-800/20 cursor-pointer transition-colors"
                >
                  <CheckSquare className="w-4 h-4 text-emerald-500 pt-0.5" />
                  <span className="text-xs text-slate-400 line-through">{item}</span>
                </div>
              ))}

              {allActionItems.length === 0 && (
                <p className="text-xs text-slate-500 italic">No action items assigned.</p>
              )}
            </div>

            {/* Form to insert custom action items */}
            <form onSubmit={handleAddCustomTask} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add new custom deliverable..."
                className={`flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-950/40 border border-slate-800 focus:outline-none ${colors.accentFocus} text-slate-200`}
              />
              <button
                type="submit"
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:text-white border border-slate-700 ${colors.accentBgHover} ${colors.accentBorderHover} transition-all text-slate-300`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* AI Drafting Area */}
          {copilotEnabled ? (
            <div className={`p-4 rounded-xl bg-slate-950/35 border ${colors.accentBorderBox} shadow-inner space-y-3.5 animate-fade-in`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${colors.pingBg} animate-ping`} />
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Work IQ Quick-Reply Draft
                    </h3>
                  </div>
                  <button
                    onClick={() => setDraftContent(generateDraft(contact, triggerEmail, triggerTask, tone))}
                    className={`p-1 rounded text-slate-500 ${colors.accentTextHover} transition-colors cursor-pointer`}
                    title="Reset Draft Template"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* AI Draft Tone Selector */}
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Draft Tone:</span>
                  <div className="flex gap-1.5 p-1 rounded-xl bg-slate-900/60 border border-slate-800 text-[10px] font-bold">
                    {(['professional', 'casual', 'urgent'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTone(t)}
                        className={`flex-1 py-1.5 rounded-lg transition-all capitalize cursor-pointer ${
                          tone === t
                            ? `${colors.accentBg} text-white shadow-md`
                            : 'text-slate-400 hover:text-slate-205'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-500">Subject:</span> {draftSubject}
                </div>
                <textarea
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  rows={5}
                  className={`w-full p-3 text-xs rounded-xl bg-slate-900 border border-slate-800 focus:outline-none ${colors.accentFocusGlow} text-slate-200 resize-none font-sans leading-relaxed`}
                />
              </div>

              <button
                onClick={handleApproveAndSend}
                disabled={isSending || sendSuccess}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all duration-300 ${
                  sendSuccess
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : colors.accentButton
                }`}
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Preparing Email...</span>
                  </>
                ) : sendSuccess ? (
                  <span>Email Approved & Sent!</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Approve & Send Draft</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-slate-950/15 border border-slate-900/60 text-center space-y-2.5 select-none animate-fade-in">
              <Layers className="w-6 h-6 text-slate-600 mx-auto" />
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Copilot Assist is Disabled
              </h3>
              <p className="text-[10px] text-slate-500 leading-relaxed max-w-[280px] mx-auto font-medium">
                Enable Copilot in the dashboard header toolbar to generate automated quick-reply email drafts grounded in your Work IQ signals.
              </p>
            </div>
          )}

          {/* Timeline of interactions */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Communication Timeline
            </h3>
            
            <div className="relative pl-5 border-l border-white/5 space-y-5">
              {timelineEvents.map((evt) => (
                <div key={`${evt.type}-${evt.id}`} className="relative space-y-1">
                  
                  {/* Timeline point icon indicator */}
                  <div className={`absolute -left-[27px] top-0.5 p-1 rounded-full border bg-slate-950 transition-colors duration-300 ${
                    evt.highlight 
                      ? 'border-rose-500 text-rose-450 shadow-[0_0_8px_rgba(244,63,94,0.3)]' 
                      : evt.type === 'email' 
                        ? `${colors.timelineIcon}` 
                        : 'border-emerald-550/50 text-emerald-400'
                  }`}>
                    {evt.type === 'email' ? <Mail className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                  </div>
 
                  {/* Details of Event */}
                  <div className={`p-4 rounded-xl border transition-colors duration-200 ${
                    evt.highlight 
                      ? 'bg-rose-500/5 border-rose-500/20' 
                      : 'bg-slate-950/30 border-white/5 hover:bg-slate-950/50'
                  }`}>
                    <div className="flex items-center justify-between text-[10px] font-semibold mb-1">
                      <span className={evt.type === 'email' ? `${colors.timelineText}` : 'text-emerald-355'}>
                        {evt.type === 'email' ? 'Outlook Email' : 'Teams Sync'}
                      </span>
                      <span className="text-slate-500">{evt.time.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="text-xs font-extrabold text-slate-105">{evt.subtitle}</div>
                    {evt.body && (
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-sans">{evt.body}</p>
                    )}
                    {evt.highlight && (
                      <span className="inline-block mt-2.5 text-[9px] font-extrabold uppercase tracking-wider text-rose-450 bg-rose-500/10 px-2.5 py-0.5 rounded-md border border-rose-500/20">
                        Awaiting your response
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

      </div>
    </div>
  );
}
