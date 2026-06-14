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
      cardBorder: 'border-rose-500/50 hover:border-rose-450/70',
      ringGlow: 'shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse',
      badgeBg: 'bg-rose-500/10 text-rose-300 border border-rose-500/20',
      statusLabel: 'Needs Reply'
    },
    yellow: {
      cardBorder: 'border-amber-500/40 hover:border-amber-450/60',
      ringGlow: 'shadow-[0_0_15px_rgba(245,158,11,0.1)]',
      badgeBg: 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
      statusLabel: 'Waiting on response'
    },
    green: {
      cardBorder: 'border-slate-800 hover:border-emerald-500/40',
      ringGlow: 'shadow-none hover:shadow-[0_0_15px_rgba(16,185,129,0.05)]',
      badgeBg: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/25',
      statusLabel: 'All clear'
    }
  }[status];

  return (
    <div
      onClick={() => setActiveContactId(contact.id)}
      className={`group relative flex flex-col justify-between p-5 rounded-2xl bg-slate-900/60 backdrop-blur-xl border ${statusStyles.cardBorder} ${statusStyles.ringGlow} cursor-pointer transition-all duration-300 transform hover:-translate-y-1`}
    >
      <div>
        {/* Header containing Profile and Status */}
        <div className="flex items-start justify-between pb-3">
          <div className="flex items-center gap-3">
            <img
              src={contact.avatar}
              alt={contact.name}
              className="w-12 h-12 rounded-full border border-slate-700/60 bg-slate-800"
            />
            <div>
              <h3 className="font-semibold text-slate-100 group-hover:text-white transition-colors duration-200">
                {contact.name}
              </h3>
              <p className="text-xs text-slate-400 font-medium">{contact.role}</p>
            </div>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusStyles.badgeBg}`}>
            {statusStyles.statusLabel}
          </span>
        </div>

        {/* Project Badges */}
        <div className="flex flex-wrap gap-1.5 py-2">
          {contact.projects.map((proj) => (
            <span
              key={proj}
              className="text-[10px] px-2 py-0.5 rounded-md font-medium bg-slate-800/85 text-indigo-300 border border-indigo-900/30"
            >
              {proj}
            </span>
          ))}
        </div>

        {/* Action Items List */}
        <div className="py-3">
          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Action Items ({allActionItems.length})
          </h4>
          {allActionItems.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No pending action items.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {allActionItems.slice(0, 2).map((item, idx) => (
                <div
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation(); // Don't open drawer when clicking checkbox
                    toggleActionItem(item);
                  }}
                  className="flex items-start gap-2 group/item hover:bg-slate-800/30 p-1.5 rounded-lg transition-colors duration-200"
                >
                  <button className="text-slate-400 hover:text-indigo-400 transition-colors pt-0.5">
                    <Square className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-300 line-clamp-2">{item}</span>
                </div>
              ))}
              {allActionItems.length > 2 && (
                <p className="text-[11px] text-indigo-400 font-medium pl-6 pt-1">
                  + {allActionItems.length - 2} more items in details
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer detailing last interaction */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-800/70 text-[10px] text-slate-500 font-medium">
        {interactionIcon === 'email' && <Mail className="w-3 h-3 text-slate-600" />}
        {interactionIcon === 'meeting' && <Calendar className="w-3 h-3 text-slate-600" />}
        <span className="truncate">{lastInteractionText}</span>
      </div>
    </div>
  );
}
