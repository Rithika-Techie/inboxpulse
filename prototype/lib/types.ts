// ABOUTME: Type definitions for the Work IQ and Fabric IQ simulated datasets.
// ABOUTME: Centralizes the schema definitions used across components and utilities.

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

export interface CanvasWorkspaceDataset {
  workspaceName: string;
  updatedAt: string;
  workIQ: WorkIQState;
  fabricIQ: FabricIQState;
}
