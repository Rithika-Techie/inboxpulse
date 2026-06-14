// ABOUTME: Defines TypeScript interfaces for InboxPulse core data schemas.
// ABOUTME: Supports data exchange and type-safety across components and utilities.

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
  projects: string[];
}

export interface Email {
  id: string;
  senderId: string;    // Contact ID or 'user'
  recipientId: string; // Contact ID or 'user'
  subject: string;
  body: string;
  timestamp: string;   // ISO Date string
  isRead: boolean;
  isReplied: boolean;
}

export interface Meeting {
  id: string;
  title: string;
  participants: string[]; // List of Contact IDs (includes 'user')
  startTime: string;      // ISO Date
  endTime: string;        // ISO Date
  summary: string;
  actionItems: string[];  // Unfinished tasks assigned to the user
}

export interface RelationshipState {
  contactId: string;
  statusColor: 'red' | 'yellow' | 'green';
  actionItems: string[];
  waitingForReply: boolean;
  lastInteraction: string; // Brief description, e.g., "Teams Meeting: 3h ago"
}
