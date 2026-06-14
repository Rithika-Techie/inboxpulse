<!--
ABOUTME: FRD-04 specifying status ring calculations and text parsing logic.
ABOUTME: Acts as the blueprint for the utility functions validated in tests.
-->

# FRD-04: Work IQ Service Logic

**Feature:** Work IQ Service & Calculations
**Version:** 1.0
**Last Updated:** 2026-06-14
**Status:** Active
**Priority:** P0

---

## Overview
This document specifies the processing logic representing Microsoft Work IQ intelligence. It outlines how raw calendar events and email streams are parsed to compute relationship health states, identify pending tasks, and generate contextual response drafts.

## Processing Algorithms

### 1. Action Item Extraction
The service parses text transcripts or text bodies to isolate actionable requests assigned to the current user ('user').
- **Rules:**
  - Search text blocks for action-triggering prefixes: `"please send"`, `"can you"`, `"need you to"`, `"action item:"`, or custom task notations.
  - Scan meeting summaries' `actionItems` list specifically for tasks.
  - Collate these into a list of strings representing tasks.

### 2. Status Ring Determination
Computes a relationship state (`red` | `yellow` | `green`) for a given contact:
- **RED State (User Action Needed):**
  - Triggered if there are unresolved action items assigned to the user, OR
  - If the contact has sent an email to the user that has not been replied to (`isReplied === false`) and contains questions (contains a `?`) or task directives.
- **YELLOW State (Waiting on Contact):**
  - Triggered if the user sent an email to the contact containing a question (contains a `?`), and the contact has not sent any subsequent emails yet.
- **GREEN State (Caught Up):**
  - Triggered if there are no pending action items and no unanswered question threads.

### 3. Contextual Email Draft Generation
Generates a draft response grounded in the latest communication context:
- **Trigger Scenario 1 (Meeting Action Item):**
  - If the user owes a task from a meeting (e.g. "Send the API spec"), the draft should read: 
    > *"Hi [Name], following up on our meeting, I'm working on the task: '[Task Name]' and will get it to you shortly."*
- **Trigger Scenario 2 (Email Question):**
  - If the contact asked a question (e.g. "Do you have the budget file?"), the draft should read:
    > *"Hi [Name], thanks for reaching out. Regarding your question about '[Topic]', I am looking into it and will update you soon."*
- **Default Scenario (Catch-up nudge):**
  - A friendly catch-up draft:
    > *"Hi [Name], checking in on our progress. Let me know if there's anything else you need from my end."*

## Acceptance Criteria
- [ ] Logic parses email subject lines and body content accurately for questions (`?`).
- [ ] Correctly switches status rings according to the rules above.
- [ ] Standardizes draft messages to insert the contact's name and relevant subject.
