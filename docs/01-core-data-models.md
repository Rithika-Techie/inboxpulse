<!--
ABOUTME: FRD-01: Core Data Models.
ABOUTME: Outlines schemas and typescript interfaces for the simulated Work IQ and Fabric IQ datasets.
-->

# FRD-01: Core Data Models

**Feature:** Core Work & Fabric IQ Data Schemas  
**Version:** 1.0  
**Last Updated:** 2026-06-09  
**Status:** Active  
**Priority:** P0  

---

## Overview
To drive "The Data Canvas" visual rendering engine, we must represent organizational state and metrics. This FRD outlines the TypeScript schemas for simulated Microsoft Work IQ context (emails, calendar meetings, and chats) and Fabric IQ context (business ontologies, semantic nodes, and system statuses).

## User Stories
- As a narrative rendering system, I want structured data schemas for Work and Fabric events so that I can map text properties (sentiment, volume, status) to canvas parameters (velocities, sizes, color hues).
- As a developer, I want a defined TypeScript interface for all mock data inputs so that I can validate incoming datasets easily.

## Technical Specifications

### 1. Work IQ Interfaces

```typescript
export interface WorkEmail {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  timestamp: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  category: 'deployment' | 'blocker' | 'general' | 'critical';
}

export interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  timestamp: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface CalendarMeeting {
  id: string;
  title: string;
  organizer: string;
  attendees: string[];
  startTime: string;
  durationMinutes: number;
  urgency: 'low' | 'medium' | 'high';
}

export interface WorkIQState {
  emails: WorkEmail[];
  chats: ChatMessage[];
  meetings: CalendarMeeting[];
}
```

### 2. Fabric IQ Interfaces

```typescript
export interface FabricEntity {
  id: string;
  name: string;
  type: 'database' | 'pipeline' | 'report' | 'compute' | 'storage';
  status: 'healthy' | 'warning' | 'error';
  relationships: string[]; // List of FabricEntity IDs it links to
  lastUpdated: string;
}

export interface FabricMetrics {
  entityId: string;
  transactionCount: number;
  dataProcessedGb: number;
  errorRate: number; // 0.0 to 1.0
}

export interface FabricIQState {
  entities: FabricEntity[];
  metrics: FabricMetrics[];
}
```

### 3. Integrated Dataset Schema
The wrapper object that represents the combined context fed into the generative canvas:

```typescript
export interface CanvasWorkspaceDataset {
  workspaceName: string;
  updatedAt: string;
  workIQ: WorkIQState;
  fabricIQ: FabricIQState;
}
```

## Prototype Scope

### Include (For Prototype)
- TypeScript interfaces of the above types.
- A pre-loaded list of 3 distinct mock workspace datasets representing:
  1. **"The Tranquil Sprint"**: Highly positive emails, few quick meetings, healthy databases, high pipeline success rate.
  2. **"The Launch Day Storm"**: High volume of chat messages, urgent calendar syncs, storage nodes at warning/error limits, huge transaction volumes.
  3. **"The Siloed Desert"**: Isolated Fabric nodes, no relationships, low volumes, mostly neutral emails.
- An in-memory Zustand store allowing custom additions to these arrays.

### Exclude (Post-Prototype)
- Connection to Microsoft 365 Graph APIs or Fabric SQL endpoints.
- Real-time OAuth authentication.

## Acceptance Criteria
- [ ] TypeScript interfaces compile without any syntax or type check errors.
- [ ] A mock store contains the 3 pre-defined workspaces loadable by the user.
- [ ] Store state changes cause corresponding visual rerenders on the canvas.
