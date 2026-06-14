// ABOUTME: Unit test suite for Work IQ processing utilities.
// ABOUTME: Validates status ring rules, action item parsing, and reply drafting.

import { describe, it, expect } from 'vitest';
import { Contact, Email, Meeting } from '../types';
import { calculateStatus, extractActionItems, generateDraft } from '../work-iq-utils';
import { useWorkspaceStore } from '../store';

const mockContact: Contact = {
  id: 'c1',
  name: 'Alice Smith',
  email: 'alice@company.com',
  avatar: '/avatars/alice.png',
  role: 'DevOps Engineer',
  department: 'Engineering',
  projects: ['p1']
};

describe('Work IQ Utilities', () => {
  describe('extractActionItems', () => {
    it('should extract action items from meeting summaries and scan email bodies for directives', () => {
      const emails: Email[] = [
        {
          id: 'e1',
          senderId: 'c1',
          recipientId: 'user',
          subject: 'Database Schema',
          body: 'Hi, can you send the schema files by today?',
          timestamp: '2026-06-14T09:00:00Z',
          isRead: false,
          isReplied: false
        }
      ];

      const meetings: Meeting[] = [
        {
          id: 'm1',
          title: 'Infrastructure Sync',
          participants: ['c1', 'user'],
          startTime: '2026-06-13T10:00:00Z',
          endTime: '2026-06-13T11:00:00Z',
          summary: 'Discussed deployment options.',
          actionItems: ['Sunny: set up staging server config']
        }
      ];

      const items = extractActionItems(mockContact, emails, meetings, []);
      expect(items).toContain('set up staging server config');
      expect(items).toContain('send the schema files by today');
    });

    it('should ignore resolved action items', () => {
      const emails: Email[] = [];
      const meetings: Meeting[] = [
        {
          id: 'm1',
          title: 'Infrastructure Sync',
          participants: ['c1', 'user'],
          startTime: '2026-06-13T10:00:00Z',
          endTime: '2026-06-13T11:00:00Z',
          summary: 'Discussed deployment options.',
          actionItems: ['Sunny: set up staging server config']
        }
      ];

      const items = extractActionItems(mockContact, emails, meetings, ['set up staging server config']);
      expect(items).not.toContain('set up staging server config');
    });
  });

  describe('calculateStatus', () => {
    it('should return RED if there are unresolved action items', () => {
      const emails: Email[] = [];
      const meetings: Meeting[] = [
        {
          id: 'm1',
          title: 'Infrastructure Sync',
          participants: ['c1', 'user'],
          startTime: '2026-06-13T10:00:00Z',
          endTime: '2026-06-13T11:00:00Z',
          summary: 'Discussed deployment.',
          actionItems: ['Sunny: update credentials']
        }
      ];

      const status = calculateStatus(mockContact, emails, meetings, []);
      expect(status).toBe('red');
    });

    it('should return RED if there is an unanswered email with a question from the contact', () => {
      const emails: Email[] = [
        {
          id: 'e1',
          senderId: 'c1',
          recipientId: 'user',
          subject: 'Quick question',
          body: 'Do you have the link to the dashboard?',
          timestamp: '2026-06-14T10:00:00Z',
          isRead: false,
          isReplied: false
        }
      ];
      const meetings: Meeting[] = [];

      const status = calculateStatus(mockContact, emails, meetings, []);
      expect(status).toBe('red');
    });

    it('should return YELLOW if user sent a question and contact has not replied yet', () => {
      const emails: Email[] = [
        {
          id: 'e2',
          senderId: 'user',
          recipientId: 'c1',
          subject: 'Status update?',
          body: 'Are we good for release?',
          timestamp: '2026-06-14T08:00:00Z',
          isRead: true,
          isReplied: false
        }
      ];
      const meetings: Meeting[] = [];

      const status = calculateStatus(mockContact, emails, meetings, []);
      expect(status).toBe('yellow');
    });

    it('should return GREEN if all communication is answered and tasks resolved', () => {
      const emails: Email[] = [
        {
          id: 'e2',
          senderId: 'user',
          recipientId: 'c1',
          subject: 'Status update?',
          body: 'Are we good for release?',
          timestamp: '2026-06-14T08:00:00Z',
          isRead: true,
          isReplied: false
        },
        {
          id: 'e3',
          senderId: 'c1',
          recipientId: 'user',
          subject: 'RE: Status update?',
          body: 'Yes, we are all green.',
          timestamp: '2026-06-14T09:00:00Z',
          isRead: true,
          isReplied: false
        }
      ];
      const meetings: Meeting[] = [];

      const status = calculateStatus(mockContact, emails, meetings, []);
      expect(status).toBe('green');
    });
  });

  describe('generateDraft', () => {
    const triggerEmail: Email = {
      id: 'e1',
      senderId: 'c1',
      recipientId: 'user',
      subject: 'Database access request',
      body: 'Can you set me up?',
      timestamp: '2026-06-14T09:00:00Z',
      isRead: false,
      isReplied: false
    };

    it('should generate draft response referencing email subject (professional tone)', () => {
      const draft = generateDraft(mockContact, triggerEmail, null, 'professional');
      expect(draft).toContain('Alice Smith');
      expect(draft).toContain("request to 'set me up'");
      expect(draft).toContain('Best regards');
    });

    it('should generate draft response referencing meeting task (casual tone)', () => {
      const draft = generateDraft(mockContact, null, 'set up staging server config', 'casual');
      expect(draft).toContain('Alice Smith');
      expect(draft).toContain('set up staging server config');
      expect(draft).toContain('Cheers');
    });

    it('should generate draft response referencing meeting task (urgent tone)', () => {
      const draft = generateDraft(mockContact, null, 'set up staging server config', 'urgent');
      expect(draft).toContain('Alice Smith');
      expect(draft).toContain('set up staging server config');
      expect(draft).toContain('prioritizing this now');
    });
  });

  describe('Workspace Zustand Store', () => {
    it('should initialize copilotEnabled as true and toggle correctly', () => {
      const store = useWorkspaceStore.getState();
      expect(store.copilotEnabled).toBe(true);
      
      useWorkspaceStore.getState().toggleCopilot();
      expect(useWorkspaceStore.getState().copilotEnabled).toBe(false);
      
      useWorkspaceStore.getState().toggleCopilot();
      expect(useWorkspaceStore.getState().copilotEnabled).toBe(true);
    });

    it('should initialize activeTheme as obsidian and update correctly', () => {
      const store = useWorkspaceStore.getState();
      expect(store.activeTheme).toBe('obsidian');

      useWorkspaceStore.getState().setTheme('cyberpunk');
      expect(useWorkspaceStore.getState().activeTheme).toBe('cyberpunk');

      useWorkspaceStore.getState().setTheme('neon');
      expect(useWorkspaceStore.getState().activeTheme).toBe('neon');

      useWorkspaceStore.getState().resetStore();
      expect(useWorkspaceStore.getState().activeTheme).toBe('obsidian');
    });
  });
});
