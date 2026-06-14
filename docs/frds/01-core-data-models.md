<!--
ABOUTME: FRD-01 detailing core data models and TypeScript schema types.
ABOUTME: Represents the semantic ontology and contract for the data layer.
-->

# FRD-01: Core Data Models

**Feature:** Core Data Models & Schemas
**Version:** 1.0
**Last Updated:** 2026-06-14
**Status:** Active
**Priority:** P0

---

## Overview
This document specifies the TypeScript interfaces and mock structures representing Microsoft Work IQ data signals, including corporate contacts, email threads, calendar meetings, and calculated relationship states.

## Data Schema Contracts

### 1. Contact Interface
Represents a team member or client contact.
```typescript
interface Contact {
  id: string;          // Unique identifier
  name: string;        // Full name
  email: string;       // Email address
  avatar: string;      // URL or placeholder representation
  role: string;        // Corporate role (e.g. "DevOps Engineer")
  department: string;  // Department (e.g. "Engineering", "Sales")
  projects: string[];  // Project identifiers associated with this contact
}
```

### 2. Email Interface
Represents a mock corporate email message.
```typescript
interface Email {
  id: string;
  senderId: string;    // Contact ID or 'user' (current user)
  recipientId: string; // Contact ID or 'user'
  subject: string;
  body: string;
  timestamp: string;   // ISO Date string
  isRead: boolean;
  isReplied: boolean;  // Tracks if the user answered a question asked by sender
  requiresAction: boolean; // Computed or flags if thread needs response
}
```

### 3. Meeting Interface
Represents a calendar meeting.
```typescript
interface Meeting {
  id: string;
  title: string;
  participants: string[]; // List of Contact IDs (includes 'user')
  startTime: string;      // ISO Date string
  endTime: string;        // ISO Date string
  summary: string;        // Brief notes from the sync
  actionItems: string[];  // List of parsed task strings assigned to user
}
```

### 4. RelationshipState Interface
Represents the computed relationship status displayed on contact cards.
```typescript
interface RelationshipState {
  contactId: string;
  statusColor: 'red' | 'yellow' | 'green';
  actionItems: string[];      // Tasks the user owes to this contact
  waitingForReply: boolean;   // User is waiting on this contact
  lastInteraction: string;    // Title and time of last event (email/meeting)
}
```

## Acceptance Criteria
- [ ] TypeScript compiler verifies all models compile without warnings.
- [ ] Mock data structure matches these schemas.
- [ ] Relationships can be uniquely identified by contact ID.
