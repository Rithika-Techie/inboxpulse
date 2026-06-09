// ABOUTME: Zustand store managing application state, datasets, and rendering controls.
// ABOUTME: Links user interface edits to the canvas animation loops in real-time.

import { create } from 'zustand';
import { CanvasWorkspaceDataset, WorkEmail, CalendarMeeting, ChatMessage } from './types';
import { PRESETS } from './presets';

interface CanvasStore {
  selectedPresetIndex: number;
  currentDataset: CanvasWorkspaceDataset;
  artStyle: 'neon' | 'starry' | 'bauhaus';
  selectedEntityId: string | null;
  setPresetIndex: (index: number) => void;
  setArtStyle: (style: 'neon' | 'starry' | 'bauhaus') => void;
  selectEntity: (id: string | null) => void;
  addEmail: (email: Omit<WorkEmail, 'id' | 'timestamp'>) => void;
  addMeeting: (meeting: Omit<CalendarMeeting, 'id'>) => void;
  addChatMessage: (chat: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  toggleEntityStatus: (entityId: string) => void;
}

export const useCanvasStore = create<CanvasStore>((set) => ({
  selectedPresetIndex: 0,
  currentDataset: JSON.parse(JSON.stringify(PRESETS[0])), // Deep copy initial preset
  artStyle: 'neon',
  selectedEntityId: null,

  setPresetIndex: (index) =>
    set({
      selectedPresetIndex: index,
      currentDataset: JSON.parse(JSON.stringify(PRESETS[index])),
      selectedEntityId: null,
    }),

  setArtStyle: (style) => set({ artStyle: style }),

  selectEntity: (id) => set({ selectedEntityId: id }),

  addEmail: (email) =>
    set((state) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newEmail: WorkEmail = {
        ...email,
        id: `email-${Date.now()}`,
        timestamp,
      };

      const updatedEmails = [...state.currentDataset.workIQ.emails, newEmail];
      return {
        currentDataset: {
          ...state.currentDataset,
          workIQ: {
            ...state.currentDataset.workIQ,
            emails: updatedEmails,
          },
        },
      };
    }),

  addMeeting: (meeting) =>
    set((state) => {
      const newMeeting: CalendarMeeting = {
        ...meeting,
        id: `meeting-${Date.now()}`,
      };

      return {
        currentDataset: {
          ...state.currentDataset,
          workIQ: {
            ...state.currentDataset.workIQ,
            meetings: [...state.currentDataset.workIQ.meetings, newMeeting],
          },
        },
      };
    }),

  addChatMessage: (chat) =>
    set((state) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newChat: ChatMessage = {
        ...chat,
        id: `chat-${Date.now()}`,
        timestamp,
      };

      return {
        currentDataset: {
          ...state.currentDataset,
          workIQ: {
            ...state.currentDataset.workIQ,
            chats: [...state.currentDataset.workIQ.chats, newChat],
          },
        },
      };
    }),

  toggleEntityStatus: (entityId) =>
    set((state) => {
      const updatedEntities = state.currentDataset.fabricIQ.entities.map((entity) => {
        if (entity.id === entityId) {
          const nextStatusMap: Record<FabricEntity['status'], FabricEntity['status']> = {
            healthy: 'warning',
            warning: 'error',
            error: 'healthy',
          };
          const nextStatus = nextStatusMap[entity.status] || 'healthy';
          return { ...entity, status: nextStatus };
        }
        return entity;
      });

      return {
        currentDataset: {
          ...state.currentDataset,
          fabricIQ: {
            ...state.currentDataset.fabricIQ,
            entities: updatedEntities,
          },
        },
      };
    }),
}));

// Quick type assertion helper for compiling
type FabricEntity = CanvasWorkspaceDataset['fabricIQ']['entities'][number];
