<!--
ABOUTME: FRD-02 outlining relationship grid layouts, styling parameters, and interactions.
ABOUTME: Drives the visual implementation guidelines for frontend components.
-->

# FRD-02: Relationship Grid UI

**Feature:** Relationship Grid UI
**Version:** 1.0
**Last Updated:** 2026-06-14
**Status:** Active
**Priority:** P0

---

## Overview
This document specifies the layout, design system token mappings, and interactions for the core InboxPulse dashboard view. This includes the contact grid, individual status card visualizations, and project filters.

## UI Specifications

### 1. General Dashboard Layout
- **Theme:** Ultra-premium, glassmorphic dark mode workspace.
- **Background:** Soft radial gradients `#0f172a` (slate-900) mixed with a hint of deep purple `#1e1b4b` or teal `#042f2e` for visual excellence.
- **Side Panel Overlay:** Slides out from the right side of the screen over the grid.

### 2. Project Filter Bar
- Top-level sticky navigation tabs.
- Contains tabs: `All Contacts`, and individual project filters (e.g. `Client Launch`, `Core API`, `Ops Migration`).
- Includes visual indicators of total outstanding items per project (e.g. badge count of "Red" tasks).

### 3. Contact Card Component
Each card displays:
- **Visual Status Ring:** An absolute-positioned, pulsing outer ring surrounding the card container or contact avatar:
  - `Red Ring:` `#ef4444` with a soft breath animation (`transform: scale(1.02); opacity: 0.8`). Indicates urgent replies owed.
  - `Yellow Ring:` `#eab308` with constant glow shadow. Indicates user is waiting on response.
  - `Green Ring:` `#10b981` solid thin border. Indicates no pending actions.
- **Header:** Contact name, avatar, badge indicating role (e.g., "DevOps"), and department name.
- **Project Badges:** Mini inline badges with distinct color pairings mapping to active projects.
- **Action List Snippet:** Shows up to 2 active task check-boxes. Checkboxes are interactive (can be clicked to mark complete, triggering state updates).
- **Footer:** Last interaction hint (e.g., "Teams Meeting: 2h ago").

## Visual State Transitions
- **Hover Card:** Slight lift (`translate-y: -4px`) and increase in box shadow blur.
- **Filter Click:** Grid cards filter with a smooth CSS fade-in-out transition (`transition: all 0.3s ease`).

## Acceptance Criteria
- [ ] Displays a grid layout that adjusts to 1 column on mobile, 2 columns on tablet, and 3-4 columns on desktop.
- [ ] Active cards pulse visually with their calculated status color.
- [ ] Clicking a project filter displays only the contacts associated with that project ID.
- [ ] Hover states trigger smooth visual animations.
