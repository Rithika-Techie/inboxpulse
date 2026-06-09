<!--
ABOUTME: Root-level GEMINI.md file containing the project vision, objectives, and directory structure.
ABOUTME: It serves as the primary entry point and guide for AI agents working in this workspace.
-->

# The Data Canvas - Generative Art Gallery of Enterprise Data

## Project Overview
The Data Canvas is an innovative creative dashboard that transforms dry enterprise datasets, organizational relationship graphs, and real-time collaboration streams into living, interactive generative art. By translating semantic ontologies (Microsoft Fabric IQ) and collaboration signals (Microsoft Work IQ) into visual aesthetics, particle simulations, and environmental dynamics, it turns daily office data into museum-worthy digital paintings.

## Core Vision
To break the monotony of text-heavy enterprise dashboards and data grids, replacing them with a responsive, emotional, and visual representation of a company's heartbeat. We aim to show that enterprise intelligence and high fine art can merge seamlessly to create premium, engaging developer and business experiences.

## Key Objectives
- **Business Goal:** Showcase how Microsoft IQ Series (Fabric & Work IQ) data can be creatively leveraged outside of traditional tabular reports to boost team morale and visual dashboard engagement.
- **User Goal:** Provide developers and teams with a delightful, relaxing, and "wow-inducing" interactive visual landscape that reflects their hard work.
- **System Goal:** Deliver a high-performance rendering canvas in the browser that responds dynamically to simulated real-time data inputs and configuration changes.

## Target Users
1. **Sarah (Software Engineer):** Needs to feel connected to the team's work, wants a calming visual dashboard to display on a secondary monitor showing system health and completed tasks as a beautiful ecosystem.
2. **Sunny (Hackathon Judge / Tech Lead):** Wants to see a premium, highly creative application of AI-assisted development (GitHub Copilot) and Microsoft IQ series integration that looks outstanding and has premium styling.

## Technology Stack
### Frontend & UI
- **Framework:** Next.js (app router) + TypeScript
- **Styling:** Tailwind CSS + Vanilla CSS (highly polished custom gradients and micro-animations)
- **State Management:** Zustand (for central reactive mock-data feeding and style options)
- **Rendering Engine:** HTML5 Canvas API (custom lightweight organic particle and physics simulator)

## Project Structure
```
Creativeapp/
├── GEMINI.md                    # Project vision & tech stack
├── docs/                        # Feature Requirements (FRDs)
│   ├── GEMINI.md                # How to use docs
│   ├── 00-INDEX.md              # Master navigation index
│   ├── 01-core-data-models.md   # Schemas for Work/Fabric IQ
│   ├── 02-generative-art-mapping.md # Particle and color physics mapping
│   ├── 03-dashboard-ui.md       # Interactive dashboard details
│   └── 10-prototype-specifications.md # Phase 1 prototype boundaries
└── prototype/                   # Phase 1 Clickable Prototype
    ├── package.json
    ├── tailwind.config.js
    ├── app/                     # Next.js App Router
    ├── components/              # Canvas, Sidebar, and Style editors
    └── lib/                     # Mock store, TDD helper modules
```

## Directory Guide
- **`docs/`**: Holds all our Feature Requirement Documents (FRDs) as part of our Spec-to-FRD-to-Prototype philosophy. Must be completed before code implementation.
- **`prototype/`**: The Next.js workspace containing the clickable mock prototype with rich, beautiful UI styling.

## Getting Started with GEMINI Code
### Phase 1: Build Clickable Prototype
1. Scaffolding Next.js in `prototype/`.
2. Running tests: `npm run test` inside `prototype/`.
3. Running dev server: `npm run dev` inside `prototype/`.

## Notes
- Author: Jarvis & Sunny
- Version: 1.0
- Date: 2026-06-09
