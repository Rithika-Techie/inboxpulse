<!--
ABOUTME: Directory-level GEMINI.md file for the prototype/ directory.
ABOUTME: Explains the scope, tech stack, and key commands for the Phase 1 web application.
-->

# Prototype Directory Guide

**Purpose:** Clickable web prototype for UX validation of The Data Canvas.

## Scope

### Include
- Next.js frontend with mock data and custom Canvas interactive rendering.
- State management store (Zustand) simulating Work IQ and Fabric IQ structures.
- Three visual art styles (Neon City, Starry Night, Bauhaus Balance) using direct HTML5 Canvas 2D drawings.
- Interactive widgets (sentiment analyzer, workspace switcher, and mock event simulator).
- Custom PNG exporter for canvas.

### Exclude
- Real Go backend services or database integrations (data is managed fully in-memory).
- Active authentication screens (uses preloaded mock user sessions).
- Cloud storage integration (downloads are processed directly in-browser).

## Tech Stack
- **Framework:** Next.js + TypeScript
- **State Management:** Zustand
- **Styling:** Tailwind CSS + custom glassmorphic utilities
- **Icons:** Lucide React
- **Testing:** Jest / Vitest for math/parsing helpers

## Key Commands
- `npm run dev`: Boot development server.
- `npm run build`: Verify production compilation.
- `npm run test`: Run automated test suites.

## Related Directories
- [Root](file:///c:/Nivetti/Microsoft%20hackathon%2026/Creativeapp/GEMINI.md)
- [Docs](file:///c:/Nivetti/Microsoft%20hackathon%2026/Creativeapp/docs)
