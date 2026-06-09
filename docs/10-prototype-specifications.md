<!--
ABOUTME: FRD-10: Prototype Specifications.
ABOUTME: Outlines boundaries, mock data requirements, and acceptance testing criteria for the Phase 1 web prototype.
-->

# FRD-10: Prototype Specifications

**Feature:** Phase 1 Clickable Prototype Scope  
**Version:** 1.0  
**Last Updated:** 2026-06-09  
**Status:** Active  
**Priority:** P1  

---

## Overview
This document specifies the exact scope, boundaries, and validation requirements for the Phase 1 clickable prototype of **The Data Canvas**. It serves as our final checkpoint before starting code implementation.

## Prototype Boundaries

### In Scope
- Next.js application running locally on a dev server.
- Interactive HTML5 Canvas with fluid animation, particle tracking, and hover detection.
- Complete state management using Zustand, connecting mock workspace datasets to canvas physics state.
- Three visual styles (Neon City, Starry Night, Bauhaus Balance) that immediately redraw the environment.
- The ability to dynamically add mock emails, chat messages, and meetings to the workspace.
- Automatic recalculation of the "Team Vibe Meter" based on the email sentiment counts.
- Saving/downloading the canvas rendering as a PNG file.
- Clean responsive layout using CSS and Tailwind CSS.
- Documented list of GitHub Copilot prompts and how the AI assisted in generating the Canvas rendering functions.

### Out of Scope
- Integration with real Microsoft Graph APIs, Azure active directories, or Microsoft Fabric lakehouses.
- User accounts, JWT auth, or sign-in walls.
- Storing workspace edits in a persistent database (refreshing the page resets to preloaded presets).
- Node.js backend pipelines or worker queues.

---

## Preloaded Prototype Datasets

The application must boot with three distinct preset options:

1. **Preset 1: "The Tranquil Sprint"**
   - *Emails:* 3 positive emails, 1 neutral email.
   - *Meetings:* 1 low-urgency calendar meeting.
   - *Fabric Nodes:* 5 healthy nodes, multiple connections, low processing volume.
   - *Aesthetic:* Renders slow, calm, green/blue drifting particles. High Vibe Score (~90%).

2. **Preset 2: "The Launch Day Storm"**
   - *Emails:* 2 negative blocker emails, 1 critical alert email, 1 positive email.
   - *Meetings:* 3 high-urgency calendar meetings.
   - *Fabric Nodes:* 3 healthy nodes, 2 nodes with `error` or `warning` status, heavy throughput volumes.
   - *Aesthetic:* Fast-moving, swirling orange/red particles, concentric alert ripples. Low Vibe Score (~35%).

3. **Preset 3: "The Siloed Desert"**
   - *Emails:* 2 neutral emails, 0 positive, 0 negative.
   - *Meetings:* 0 meetings.
   - *Fabric Nodes:* 3 nodes with no relationships (isolated shapes).
   - *Aesthetic:* Stationary particles, minimalist sparse layout. Neutral Vibe Score (50%).

---

## Verification Plan

### Automated Tests
- Unit tests written for the `vibeScore` calculation helper.
- Unit tests for the data converter (taking raw emails/chats and mapping them to visual particle counts).
- **TDD Requirement:** Tests must be written and observed to fail *before* writing the parsing implementation.

### Manual Walkthrough Tests
1. **Bootstrap Check:** Run `npm run dev` and ensure the dashboard renders without console errors.
2. **Style Swap Check:** Click through all 3 style presets (Neon, Starry, Bauhaus). Verify backgrounds, colors, and shapes shift immediately.
3. **Interactive Simulation Check:** Click "Simulate Email", fill out a blocker email with "Negative" sentiment. Verify the Vibe Meter drops, and red alert particles spawn.
4. **Export Check:** Click "Export PNG" and check that the exported file is downloaded correctly.
