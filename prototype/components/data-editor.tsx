// ABOUTME: Sidebar editor containing mock dataset injectors and preset configuration controls.
// ABOUTME: Allows the user to simulate real-time enterprise events and toggle system states.

'use client';

import React, { useState } from 'react';
import { useCanvasStore } from '../lib/store';
import { Send, Mail, Users, HardDrive, Plus, Check } from 'lucide-react';

export default function DataEditor() {
  const {
    selectedPresetIndex,
    setPresetIndex,
    currentDataset,
    addEmail,
    addMeeting,
    toggleEntityStatus,
  } = useCanvasStore();

  const [activeTab, setActiveTab] = useState<'presets' | 'nodes' | 'emails' | 'simulate'>('presets');

  // Simulation Form states
  const [emailForm, setEmailForm] = useState({
    sender: 'pete@company.com',
    subject: 'Sprint goal adjustment',
    body: 'We should adjust our timelines for next week.',
    sentiment: 'neutral' as 'positive' | 'neutral' | 'negative',
    category: 'general' as 'general' | 'deployment' | 'blocker' | 'critical',
  });

  const [meetingForm, setMeetingForm] = useState({
    title: 'Emergency Hotfix review',
    organizer: 'Alice',
    urgency: 'high' as 'low' | 'medium' | 'high',
    duration: 30,
  });

  const handleSimulateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    addEmail({
      sender: emailForm.sender,
      recipient: 'team@company.com',
      subject: emailForm.subject,
      body: emailForm.body,
      sentiment: emailForm.sentiment,
      category: emailForm.category,
    });
    // Reset form briefly
    setEmailForm((prev) => ({
      ...prev,
      subject: 'Telemetry event generated',
      body: 'Generated simulation from the web interface.',
    }));
  };

  const handleSimulateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    addMeeting({
      title: meetingForm.title,
      organizer: meetingForm.organizer,
      attendees: ['Alice', 'Bob', 'Pete'],
      startTime: '3:30 PM',
      durationMinutes: Number(meetingForm.duration),
      urgency: meetingForm.urgency,
    });
  };

  const presets = [
    { name: 'The Tranquil Sprint', desc: 'Positive workspace vibe and fully operational pipelines.' },
    { name: 'The Launch Day Storm', desc: 'High stress workload, critical outages, and alert spikes.' },
    { name: 'The Siloed Desert', desc: 'Minimal team collaboration and isolated storage nodes.' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-950/60 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
      {/* Tabs Header */}
      <div className="flex border-b border-slate-800 text-xs font-bold text-slate-400 bg-slate-950/40">
        <button
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-3.5 text-center cursor-pointer transition-all border-b-2 hover:text-white ${
            activeTab === 'presets'
              ? 'border-indigo-500 text-white bg-slate-900/40'
              : 'border-transparent'
          }`}
        >
          Workspace
        </button>
        <button
          onClick={() => setActiveTab('nodes')}
          className={`flex-1 py-3.5 text-center cursor-pointer transition-all border-b-2 hover:text-white ${
            activeTab === 'nodes'
              ? 'border-indigo-500 text-white bg-slate-900/40'
              : 'border-transparent'
          }`}
        >
          Nodes
        </button>
        <button
          onClick={() => setActiveTab('emails')}
          className={`flex-1 py-3.5 text-center cursor-pointer transition-all border-b-2 hover:text-white ${
            activeTab === 'emails'
              ? 'border-indigo-500 text-white bg-slate-900/40'
              : 'border-transparent'
          }`}
        >
          Feed
        </button>
        <button
          onClick={() => setActiveTab('simulate')}
          className={`flex-1 py-3.5 text-center cursor-pointer transition-all border-b-2 hover:text-white ${
            activeTab === 'simulate'
              ? 'border-indigo-500 text-white bg-slate-900/40'
              : 'border-transparent'
          }`}
        >
          Simulate
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-grow p-5 overflow-y-auto max-h-[380px] md:max-h-none">
        {activeTab === 'presets' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Load Scenario Preset</h3>
            <div className="flex flex-col gap-3">
              {presets.map((preset, index) => {
                const isSelected = selectedPresetIndex === index;
                return (
                  <button
                    key={preset.name}
                    onClick={() => setPresetIndex(index)}
                    className={`w-full p-4 rounded-xl text-left border cursor-pointer transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/10 text-white'
                        : 'border-slate-800/80 bg-slate-900/30 hover:bg-slate-900/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{preset.name}</span>
                      {isSelected && (
                        <span className="p-0.5 rounded-full bg-indigo-600 text-white">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">{preset.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'nodes' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Fabric IQ Telemetry</h3>
              <HardDrive className="w-4 h-4 text-slate-400" />
            </div>

            <div className="flex flex-col gap-2.5">
              {currentDataset.fabricIQ.entities.map((node) => {
                const metric = currentDataset.fabricIQ.metrics.find((m) => m.entityId === node.id);
                return (
                  <div
                    key={node.id}
                    onClick={() => toggleEntityStatus(node.id)}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-900/20 hover:bg-slate-900/60 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white transition-colors group-hover:text-indigo-400">
                        {node.name}
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5 uppercase tracking-wide">
                        {node.type} • {metric?.dataProcessedGb} GB processed
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border transition-colors ${
                        node.status === 'healthy'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : node.status === 'warning'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'emails' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Work IQ Signal Feed</h3>

            {currentDataset.workIQ.emails.length === 0 ? (
              <div className="text-center py-6 text-slate-600 text-xs">No active email signals found.</div>
            ) : (
              <div className="flex flex-col gap-3">
                {currentDataset.workIQ.emails.map((email) => (
                  <div key={email.id} className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/20 flex gap-3">
                    <div className="mt-0.5 flex items-center justify-center p-2 rounded-lg bg-slate-950 border border-slate-800 h-fit">
                      <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-slate-300 truncate">{email.sender}</span>
                        <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">{email.timestamp}</span>
                      </div>
                      <div className="text-xs font-bold text-white mt-1 truncate">{email.subject}</div>
                      <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">{email.body}</p>
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          email.sentiment === 'positive'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : email.sentiment === 'negative'
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {email.sentiment}
                        </span>
                        <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-950/40 text-indigo-400">
                          {email.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'simulate' && (
          <div className="flex flex-col gap-6">
            {/* Simulate Email Section */}
            <form onSubmit={handleSimulateEmail} className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-400" /> Simulate Work Email
              </h3>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Sender Address</label>
                <input
                  type="text"
                  required
                  value={emailForm.sender}
                  onChange={(e) => setEmailForm((prev) => ({ ...prev, sender: e.target.value }))}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Subject</label>
                <input
                  type="text"
                  required
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm((prev) => ({ ...prev, subject: e.target.value }))}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Sentiment</label>
                  <select
                    value={emailForm.sentiment}
                    onChange={(e) =>
                      setEmailForm((prev) => ({
                        ...prev,
                        sentiment: e.target.value as 'positive' | 'neutral' | 'negative',
                      }))
                    }
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="positive">Positive</option>
                    <option value="neutral">Neutral</option>
                    <option value="negative">Negative</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Category</label>
                  <select
                    value={emailForm.category}
                    onChange={(e) =>
                      setEmailForm((prev) => ({
                        ...prev,
                        category: e.target.value as 'general' | 'deployment' | 'blocker' | 'critical',
                      }))
                    }
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="general">General</option>
                    <option value="deployment">Deployment</option>
                    <option value="blocker">Blocker</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-all text-xs font-bold text-white cursor-pointer active:scale-98"
              >
                <Send className="w-3.5 h-3.5" /> Inject Email
              </button>
            </form>

            <hr className="border-slate-800" />

            {/* Simulate Calendar Meeting Section */}
            <form onSubmit={handleSimulateMeeting} className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" /> Simulate Meeting
              </h3>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Meeting Title</label>
                <input
                  type="text"
                  required
                  value={meetingForm.title}
                  onChange={(e) => setMeetingForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Urgency</label>
                  <select
                    value={meetingForm.urgency}
                    onChange={(e) =>
                      setMeetingForm((prev) => ({
                        ...prev,
                        urgency: e.target.value as 'low' | 'medium' | 'high',
                      }))
                    }
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">Low Urgency</option>
                    <option value="medium">Medium Urgency</option>
                    <option value="high">High Urgency</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Duration (mins)</label>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={meetingForm.duration}
                    onChange={(e) => setMeetingForm((prev) => ({ ...prev, duration: Number(e.target.value) }))}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-all text-xs font-bold text-slate-200 hover:text-white border border-slate-700/50 cursor-pointer active:scale-98"
              >
                <Plus className="w-3.5 h-3.5" /> Inject Meeting
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
