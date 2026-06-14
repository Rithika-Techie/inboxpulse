// ABOUTME: Contact card component rendering individual team member details and interaction status.
// ABOUTME: Features custom pulsing CSS shadows mapping to calculated Work IQ relationship states.

'use client';

import React from 'react';
import { Contact } from '../lib/types';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus, extractActionItems } from '../lib/work-iq-utils';
import { CheckSquare, Square, Calendar, Mail } from 'lucide-react';

interface ContactCardProps {
  contact: Contact;
}

export function ContactCard({ contact }: ContactCardProps) {
  const {
    emails,
    meetings,
    resolvedActionItems,
    customActionItems,
    setActiveContactId,
    toggleActionItem
  } = useWorkspaceStore();

  const status = calculateStatus(contact, emails, meetings, resolvedActionItems);
  
  // Combine core action items and custom added action items
  const baseItems = extractActionItems(contact, emails, meetings, resolvedActionItems);
  const customItemsForContact = customActionItems
    .filter((item) => item.contactId === contact.id && !resolvedActionItems.includes(item.task))
    .map((item) => item.task);
  
  const allActionItems = [...new Set([...baseItems, ...customItemsForContact])];

  // Helper to determine last interaction description
  const getLastInteraction = () => {
    const contactEmails = emails.filter(
      (e) => (e.senderId === contact.id && e.recipientId === 'user') || (e.senderId === 'user' && e.recipientId === contact.id)
    );
    const contactMeetings = meetings.filter((m) => m.participants.includes(contact.id));

    let latestTime = 0;
    let desc = 'No recent interactions';
    let iconType: 'email' | 'meeting' | null = null;

    contactEmails.forEach((email) => {
      const t = new Date(email.timestamp).getTime();
      if (t > latestTime) {
        latestTime = t;
        desc = `Email: "${email.subject.substring(0, 20)}${email.subject.length > 20 ? '...' : ''}"`;
        iconType = 'email';
      }
    });

    contactMeetings.forEach((meeting) => {
      const t = new Date(meeting.startTime).getTime();
      if (t > latestTime) {
        latestTime = t;
        desc = `Sync: "${meeting.title.substring(0, 20)}${meeting.title.length > 20 ? '...' : ''}"`;
        iconType = 'meeting';
      }
    });

    return { desc, iconType };
  };

  const { desc: lastInteractionText, iconType: interactionIcon } = getLastInteraction();

  // Status Ring visual tokens
  const statusStyles = {
    red: {
      cardBorder: 'border-rose-500/35 hover:border-rose-450/70',
      ringGlow: 'animate-breath-red',
      avatarRing: 'ring-2 ring-rose-500/50 ring-offset-2 ring-offset-slate-950',
      badgeBg: 'bg-rose-500/10 text-rose-350 border border-rose-500/20',
      statusLabel: 'Needs Reply'
    },
    yellow: {
      cardBorder: 'border-amber-500/30 hover:border-amber-450/60',
      ringGlow: 'animate-breath-yellow',
      avatarRing: 'ring-2 ring-amber-500/45 ring-offset-2 ring-offset-slate-950',
      badgeBg: 'bg-amber-500/10 text-amber-350 border border-amber-500/20',
      statusLabel: 'Waiting on response'
    },
    green: {
      cardBorder: 'border-white/5 hover:border-emerald-500/40',
      ringGlow: 'hover:shadow-[0_0_22px_rgba(16,185,129,0.1)]',
      avatarRing: 'border border-slate-700/60',
      badgeBg: 'bg-emerald-500/10 text-emerald-350 border border-emerald-500/25',
      statusLabel: 'All clear'
    }
  }[status];

  return (
    <div
      onClick={() => setActiveContactId(contact.id)}
      className={`group relative flex flex-col justify-between p-6 rounded-2xl glass-panel ${statusStyles.cardBorder} ${statusStyles.ringGlow} cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:bg-slate-900/80 shadow-[0_4px_20px_rgba(0,0,0,0.15)]`}
    >
      <div>
        {/* Header containing Profile and Status */}
        <div className="flex items-start justify-between pb-4">
          <div className="flex items-center gap-3.5">
            <img
              src={contact.avatar}
              alt={contact.name}
              className={`w-12 h-12 rounded-full bg-slate-950 transition-transform duration-300 group-hover:scale-105 ${statusStyles.avatarRing}`}
            />
            <div>
              <h3 className="font-bold text-slate-100 group-hover:text-white transition-colors duration-200">
                {contact.name}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">{contact.role}</p>
            </div>
          </div>
          <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold tracking-wide uppercase ${statusStyles.badgeBg}`}>
            {statusStyles.statusLabel}
          </span>
        </div>

        {/* Project Badges */}
        <div className="flex flex-wrap gap-1.5 py-2.5">
          {contact.projects.map((proj) => (
            <span
              key={proj}
              className="text-[9px] px-2.5 py-0.5 rounded-lg font-semibold bg-indigo-500/5 text-indigo-300 border border-indigo-500/15"
            >
              {proj}
            </span>
          ))}
        </div>

        {/* Action Items List */}
        <div className="py-4">
          <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3">
            Action Items ({allActionItems.length})
          </h4>
          {allActionItems.length === 0 ? (
            <p className="text-xs text-slate-500 italic pl-1">No pending action items.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {allActionItems.slice(0, 2).map((item, idx) => (
                <div
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation(); // Don't open drawer when clicking checkbox
                    toggleActionItem(item);
                  }}
                  className="flex items-start gap-2.5 group/item hover:bg-white/5 p-2 rounded-xl transition-all duration-200 border border-transparent hover:border-white/5"
                >
                  <button className="text-slate-500 hover:text-indigo-400 transition-colors pt-0.5">
                    <Square className="w-4 h-4 transition-transform group-hover/item:scale-110" />
                  </button>
                  <span className="text-xs text-slate-350 group-hover/item:text-slate-250 transition-colors line-clamp-2 leading-relaxed">{item}</span>
                </div>
              ))}
              {allActionItems.length > 2 && (
                <p className="text-[10px] text-indigo-400 font-bold pl-7 pt-1 group-hover:underline">
                  + {allActionItems.length - 2} more items in details
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer detailing last interaction */}
      <div className="flex items-center gap-2 pt-3.5 border-t border-white/5 text-[10px] text-slate-400 font-semibold mt-2">
        {interactionIcon === 'email' && <Mail className="w-3.5 h-3.5 text-indigo-400/70" />}
        {interactionIcon === 'meeting' && <Calendar className="w-3.5 h-3.5 text-emerald-450/70" />}
        <span className="truncate group-hover:text-slate-305 transition-colors">{lastInteractionText}</span>
      </div>
    </div>
  );
}
