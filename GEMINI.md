<!--
ABOUTME: Root-level GEMINI.md containing the InboxPulse project vision, core stack, and directory guide.
ABOUTME: It guides AI agents on the structure and development instructions for this workspace.
-->

# InboxPulse - The Relationship-First Email & Meeting Command Center

## Project Overview
InboxPulse is a creative developer workspace and manager dashboard that transforms the traditional chronological email inbox into a relationship-first collaboration board. By leveraging Microsoft Work IQ signals (email contents, calendar meetings, and team relationships), it organizes workplace communications into a visual grid of interactive cards with real-time status rings, automated action-item tracking, and quick-response drafts.

## Core Vision
To eliminate the anxiety of cluttered, chronological email folders by organizing workspace intelligence around the people that matter. We aim to show that relationship status and actionable task tracking can merge to build a premium, visual, and highly efficient communication dashboard.

## Key Objectives
- **Business Goal:** Showcase how Microsoft Work IQ can be creatively integrated into a high-utility developer workspace to reduce email response times and prevent project bottlenecks.
- **User Goal:** Provide professionals and managers with a visual, premium dashboard to track who they owe replies to, who is blocking them, and draft context-aware follow-ups instantly.
- **System Goal:** Run a high-performance Next.js application that parses mock communication signals and updates status indicators dynamically in a glassmorphic dashboard.

## Target Users
1. **Sunny (Tech Lead / Hackathon Judge):** Needs a fast, readable overview of team status, outstanding deliverables, and context on critical meetings.
2. **Sarah (Software Engineer):** Needs to keep track of tasks assigned during sync meetings, and quickly reply to blocker emails without getting lost in her inbox.

## Technology Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS + Vanilla CSS (polished dark mode, glassmorphic cards, and custom pulsing status animations)
- **State Management:** Zustand (managing active contacts, email states, filter queries, and mock store actions)
- **Unit Testing:** Vitest (TDD validation of status logic, item parsing, and reply generators)

## Project Structure
```
Creativeapp/
├── GEMINI.md                    # Project vision & tech stack
├── docs/                        # Specifications and FRDs
│   ├── GEMINI.md                # How to use documentation
│   └── frds/                    # Feature Requirement Documents
│       ├── 00-INDEX.md          # Index of specifications
│       ├── 01-core-data-models.md # Types and mock schemas
│       ├── 02-relationship-grid-ui.md # Dashboard and contact card grid
│       ├── 03-detail-panel-ui.md # Side timeline and reply drafting panel
│       ├── 04-work-iq-service.md # Core email/meeting processing logic
│       └── 10-prototype-specifications.md # Prototype boundaries & mock setup
└── prototype/                   # Next.js interactive prototype
    ├── GEMINI.md                # Guide to Next.js workspace
    ├── package.json             # NPM dependencies and scripts
    ├── app/                     # Next.js app routes
    ├── components/              # React components (Grid, Card, Panel)
    └── lib/                     # Types, store, mock data, utility logic, and tests
```

## Directory Guide
- **`docs/frds/`**: Feature Requirement Documents outlining technical specs, contracts, and criteria.
- **`prototype/`**: Next.js workspace containing the clickable mock prototype with rich, beautiful UI styling.

## Getting Started with GEMINI Code
### Running Unit Tests
1. Navigate to `prototype/`.
2. Run test script: `npm run test`

### Running Dev Server
1. Navigate to `prototype/`.
2. Start server: `npm run dev`

## Notes
- Author: Jarvis & Sunny
- Version: 1.0
- Date: 2026-06-14
