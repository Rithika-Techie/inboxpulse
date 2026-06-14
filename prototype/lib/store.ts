// ABOUTME: Zustand store managing application-wide reactive state for InboxPulse.
// ABOUTME: Handles mock updates to email list, action item completion, and contact selection.

import { create } from 'zustand';
import { Contact, Email, Meeting } from './types';
import { mockContacts, mockEmails, mockMeetings } from './mock-data';
import { calculateStatus, extractActionItems } from './work-iq-utils';

interface WorkspaceState {
  contacts: Contact[];
  emails: Email[];
  meetings: Meeting[];
  activeContactId: string | null;
  filterProject: string;
  resolvedActionItems: string[];
  customActionItems: { id: string; contactId: string; task: string }[];
  copilotEnabled: boolean;
  activeTheme: 'obsidian' | 'cyberpunk' | 'neon';
  
  // Actions
  setActiveContactId: (id: string | null) => void;
  setFilterProject: (project: string) => void;
  toggleActionItem: (task: string) => void;
  addActionItem: (contactId: string, task: string) => void;
  approveDraft: (contactId: string, subject: string, body: string) => void;
  toggleCopilot: () => void;
  setTheme: (theme: 'obsidian' | 'cyberpunk' | 'neon') => void;
  resetStore: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  contacts: mockContacts,
  emails: mockEmails,
  meetings: mockMeetings,
  activeContactId: null,
  filterProject: 'All',
  resolvedActionItems: [],
  customActionItems: [],
  copilotEnabled: true,
  activeTheme: 'obsidian',

  setActiveContactId: (id) => set({ activeContactId: id }),
  
  setFilterProject: (project) => set({ filterProject: project }),
  
  toggleActionItem: (task) => set((state) => {
    const isResolved = state.resolvedActionItems.includes(task);
    const resolvedActionItems = isResolved
      ? state.resolvedActionItems.filter((t) => t !== task)
      : [...state.resolvedActionItems, task];
    return { resolvedActionItems };
  }),

  addActionItem: (contactId, task) => set((state) => {
    const newCustomItem = {
      id: `custom-${Date.now()}`,
      contactId,
      task
    };
    return {
      customActionItems: [...state.customActionItems, newCustomItem]
    };
  }),

  approveDraft: (contactId, subject, body) => set((state) => {
    // 1. Create a new sent email from user
    const newEmail: Email = {
      id: `sent-${Date.now()}`,
      senderId: 'user',
      recipientId: contactId,
      subject,
      body,
      timestamp: new Date().toISOString(),
      isRead: true,
      isReplied: true
    };

    // 2. Mark incoming unanswered emails from this contact as replied
    const updatedEmails = state.emails.map((email) => {
      if (email.senderId === contactId && email.recipientId === 'user' && !email.isReplied) {
        return { ...email, isReplied: true };
      }
      return email;
    });

    // 3. Gather any action items that were triggered by this contact
    // and automatically add them to resolved list when draft is approved
    const activeContact = state.contacts.find((c) => c.id === contactId);
    let updatedResolvedItems = [...state.resolvedActionItems];
    if (activeContact) {
      // Find all current pending items for this contact
      const pendingItems = extractActionItems(
        activeContact,
        state.emails,
        state.meetings,
        state.resolvedActionItems
      );
      // We automatically resolve them as they are addressed by our quick reply
      pendingItems.forEach((item) => {
        if (!updatedResolvedItems.includes(item)) {
          updatedResolvedItems.push(item);
        }
      });
    }

    return {
      emails: [...updatedEmails, newEmail],
      resolvedActionItems: updatedResolvedItems
    };
  }),

  toggleCopilot: () => set((state) => ({ copilotEnabled: !state.copilotEnabled })),

  setTheme: (theme) => set({ activeTheme: theme }),

  resetStore: () => set({
    contacts: mockContacts,
    emails: mockEmails,
    meetings: mockMeetings,
    activeContactId: null,
    filterProject: 'All',
    resolvedActionItems: [],
    customActionItems: [],
    copilotEnabled: true,
    activeTheme: 'obsidian'
  })
}));
