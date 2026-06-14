<!--
ABOUTME: Guide to the prototype directory, detailing frontend scope, setup commands, and file structure.
ABOUTME: Used by developers to run tests and launch the local dev server.
-->

# Prototype Directory Guide

**Purpose:** Clickable prototype with mock data for visual and UX validation of InboxPulse.

## Scope

### Include
- Next.js frontend with mock Work IQ data.
- UI components: `ProjectFilter`, `ContactCard`, `RelationshipGrid`, and `DetailPanel`.
- Zustand store managing reactive states (selecting contacts, checking action items, approving drafts).
- Unit tests validating utility calculations in isolation.

### Exclude
- Real Microsoft Graph API connectivity.
- Live database persistence (resets on reload).
- Live email transmission.

## Tech Stack
- Next.js 16+ (App Router)
- React 19
- Zustand (in-memory state management)
- Tailwind CSS (premium styling and transitions)
- Lucide React (icons)
- Vitest (unit tests)

## Key Commands
- Run development server: `npm run dev`
- Run unit tests: `npm run test`

## Related Directories
- [docs/](file:///c:/Nivetti/Microsoft%20hackathon%2026/Creativeapp/docs) - Specification FRDs driving this implementation.
