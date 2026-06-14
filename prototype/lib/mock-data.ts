// ABOUTME: Mock database containing realistic emails, meetings, and contacts for Work IQ simulation.
// ABOUTME: Drives the state initialization and provides content for testing and UI display.

import { Contact, Email, Meeting } from './types';

export const mockContacts: Contact[] = [
  {
    id: 'c1',
    name: 'Alice Smith',
    email: 'alice.smith@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    role: 'DevOps Lead',
    department: 'Infrastructure',
    projects: ['Cloud Deployment']
  },
  {
    id: 'c2',
    name: 'Bob Jones',
    email: 'bob.jones@client.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    role: 'Product Owner',
    department: 'Client Group',
    projects: ['Client Portal']
  },
  {
    id: 'c3',
    name: 'Charlie Green',
    email: 'charlie.green@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
    role: 'Product Manager',
    department: 'Product',
    projects: ['Core API']
  },
  {
    id: 'c4',
    name: 'Diana Prince',
    email: 'diana.prince@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana',
    role: 'Senior QA Engineer',
    department: 'Quality Assurance',
    projects: ['Core API', 'Client Portal']
  },
  {
    id: 'c5',
    name: 'Evan Wright',
    email: 'evan.wright@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Evan',
    role: 'UI/UX Designer',
    department: 'Design',
    projects: ['Brand Identity']
  }
];

export const mockEmails: Email[] = [
  // Alice Smith (c1) - Red Status: Question unanswered
  {
    id: 'e1',
    senderId: 'c1',
    recipientId: 'user',
    subject: 'Deployment block on staging',
    body: 'Hi Sunny, I tried deploying the last bundle but it keeps crashing. Can you send the updated staging environment variables config by today?',
    timestamp: '2026-06-14T08:15:00Z',
    isRead: false,
    isReplied: false
  },
  // Bob Jones (c2) - Yellow Status: User sent question, no response yet
  {
    id: 'e2',
    senderId: 'user',
    recipientId: 'c2',
    subject: 'Client portal feedback review',
    body: 'Hi Bob, did you get a chance to review the dashboard layout mockups? Let me know if we can sign off.',
    timestamp: '2026-06-13T16:30:00Z',
    isRead: true,
    isReplied: false
  },
  // Charlie Green (c3) - Red Status: Unresolved meeting action item
  {
    id: 'e3',
    senderId: 'c3',
    recipientId: 'user',
    subject: 'Notes from API refinement',
    body: 'Hi Sunny, thanks for joining the sync. Please review the Swagger schema updates we discussed when you get a chance.',
    timestamp: '2026-06-14T09:00:00Z',
    isRead: true,
    isReplied: false
  },
  // Diana Prince (c4) - Green Status: All caught up
  {
    id: 'e4',
    senderId: 'c4',
    recipientId: 'user',
    subject: 'QA Automation runs completed',
    body: 'Hey Sunny, just wanted to let you know that the regression suite ran clean on the latest build. No blockers found!',
    timestamp: '2026-06-14T07:00:00Z',
    isRead: true,
    isReplied: false
  },
  {
    id: 'e5',
    senderId: 'user',
    recipientId: 'c4',
    subject: 'RE: QA Automation runs completed',
    body: 'Awesome news Diana! Thanks for the quick feedback.',
    timestamp: '2026-06-14T07:30:00Z',
    isRead: true,
    isReplied: true
  },
  // Evan Wright (c5) - Green Status: Caught up
  {
    id: 'e6',
    senderId: 'c5',
    recipientId: 'user',
    subject: 'Moodboard for brand redesign',
    body: 'Hello Sunny, here is the new moodboard link. Let me know what you think.',
    timestamp: '2026-06-12T10:00:00Z',
    isRead: true,
    isReplied: true
  }
];

export const mockMeetings: Meeting[] = [
  // Meeting creating Red task for Charlie (c3)
  {
    id: 'm1',
    title: 'API Refinement Sync',
    participants: ['c3', 'user'],
    startTime: '2026-06-14T08:00:00Z',
    endTime: '2026-06-14T08:45:00Z',
    summary: 'Refined core endpoints for project setup.',
    actionItems: ['Sunny: update swagger documentation for user login']
  },
  // Meeting creating Red task for Alice (c1)
  {
    id: 'm2',
    title: 'Staging Infrastructure Sync',
    participants: ['c1', 'user'],
    startTime: '2026-06-14T10:00:00Z',
    endTime: '2026-06-14T10:30:00Z',
    summary: 'Troubleshooting environment configurations.',
    actionItems: ['Sunny: set up staging server config']
  },
  // Past meeting with Bob (c2)
  {
    id: 'm3',
    title: 'Client Portal Kickoff',
    participants: ['c2', 'user'],
    startTime: '2026-06-12T14:00:00Z',
    endTime: '2026-06-12T15:00:00Z',
    summary: 'Discussed goals and milestones.',
    actionItems: ['Bob: provide brand color palette']
  }
];
