<!--
ABOUTME: FRD-03 specifying details for the side drawer panel interface and drafting mechanism.
ABOUTME: Connects layout rules to data interactions (Timeline & AI Draft approval).
-->

# FRD-03: Detail Panel UI

**Feature:** Detail Panel & AI Draft Drawer
**Version:** 1.0
**Last Updated:** 2026-06-14
**Status:** Active
**Priority:** P0

---

## Overview
This document specifies the slide-out detail panel which displays detailed team collaboration history and contains the context-grounded AI email drafting interface.

## UI Specifications

### 1. Slide-out Behavior
- The panel opens when any card is clicked in the grid.
- The panel slides in from the right edge (`transform: translateX(0)`) and occupies 400px–450px of width.
- A backdrop overlay fades in, dimming the grid background. Clicking the backdrop or a "Close" button slides the panel out.

### 2. Contact Summary Header
- Displays large contact avatar, name, email, role, and department.
- Displays current overall relationship health text (e.g. "Action Needed from You" or "Waiting on Reply").

### 3. Comprehensive Action Checklist
- Displays all action items associated with the contact (not just the top 2 shown in the card).
- Checking a box marks it complete, updating the contact's overall relationship health state.
- Ability to add a new custom action item manually.

### 4. Interaction Timeline
- Chronological list of past meetings and emails (most recent at the top).
- **Icons:** Email icon for mail messages, Calendar icon for meetings.
- **Details:** Subject/Title, short body snippet or meeting summary, and time difference (e.g. "3 hours ago").
- Highlights the specific communication that caused a "Red" or "Yellow" status.

### 5. Smart AI Draft Box
- Displays a text-area preloaded with a draft response.
- **Actions:**
  - **Edit:** The user can edit the text directly in the text-area.
  - **Approve & Send:** Resolves the pending action, sends a mock email reply (added to our mock email list), and shifts the card status from Red/Yellow to Green.
  - **Close Panel:** Closes the drawer without applying changes.

## Acceptance Criteria
- [ ] Drawer slides out smoothly using CSS transitions.
- [ ] Timeline correctly displays emails and meetings corresponding to the active contact.
- [ ] Modifying and clicking "Approve & Send" changes the contact card's status ring to Green and adds the draft to the email history timeline immediately.
