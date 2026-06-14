<!--
ABOUTME: FRD-10 specifying prototype boundaries and scope constraints.
ABOUTME: Helps define what is simulated in Phase 1 versus production implementation.
-->

# FRD-10: Prototype Specifications

**Feature:** Prototype Boundaries & Specifications
**Version:** 1.0
**Last Updated:** 2026-06-14
**Status:** Active
**Priority:** P0

---

## Overview
This document outlines the bounds of the Phase 1 prototype for **InboxPulse**. It separates simulated mock features from production integrations (such as direct Microsoft Graph APIs or real AI models).

## Scope Matrix

### 1. In Scope for Prototype (Phase 1)
- **Interactive UI Dashboard:** A fully realized Next.js App Router project styled with Tailwind CSS, supporting dark-mode glassmorphism and responsiveness.
- **Mock Work IQ Data Layer:** A pre-populated database in `prototype/lib/mock-data.ts` containing 5-6 realistic contacts, 15+ email threads, and 5+ calendar meetings.
- **Reactive State Store:** A Zustand store that handles updating states in memory (e.g. marking emails as read, adding generated drafts to timeline, checking off action items).
- **Core Processing Utilities:** Typescript files parsing data and automatically determining the status rings (Red, Yellow, Green) dynamically based on mock emails and meetings.
- **TDD Test Suite:** Unit tests in Vitest that validate the core calculations.

### 2. Out of Scope (Deferred to Phase 2/Production)
- **Real Microsoft Graph API Integration:** Directly connecting to live Microsoft Outlook/Teams APIs is out of scope. We simulate this signal using mock datasets.
- **Live LLM Callbacks:** Instead of fetching responses from OpenAI/Azure OpenAI endpoints live, the AI reply drafts are pre-compiled or generated via client-side templates using the text context.
- **Persistent Backend Database:** All changes persist only in-memory in the client-side Zustand store. No PostgreSQL/Go backend is implemented in this phase.

## Technical Mock Specifications
To simulate the "Approve & Send" draft mechanism, the Zustand store will:
1. Append the approved draft email to the mock email array (with `senderId = 'user'` and `recipientId = activeContactId`).
2. Mark the corresponding incoming email trigger as `isReplied = true`.
3. Clear the action item checklist if the email draft addresses it.
4. Trigger a state recalculation, which will update the contact's status ring to Green.

## Acceptance Criteria
- [ ] Clicking "Approve & Send" successfully updates the status ring from Red or Yellow to Green in-memory.
- [ ] No network calls to external APIs are initiated by the application.
- [ ] The app builds cleanly without production API environment variables.
