# InboxPulse 📬

> **Relationship-first email command center** — organize your inbox around people, not timestamps.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://prototype-sable-zeta.vercel.app)
[![Built with Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)

---

## 🚀 Live Demo

**[https://prototype-sable-zeta.vercel.app](https://prototype-sable-zeta.vercel.app)**

---

## 🎯 What is InboxPulse?

InboxPulse transforms the traditional chronological email inbox into a **visual, interactive dashboard** powered by Microsoft Work IQ signals. Instead of scrolling through endless threads, users get an interactive grid of contact cards showing who needs a reply, who's blocked, and who's on track — all at a glance.

Built for the **Microsoft Hackathon** to showcase creative integration of Work IQ communication signals.

---

## ✨ Features

### 📇 Relationship Grid
- Contact cards with **animated urgency rings** (green / amber / red)
- Unread email count, pending action items, and last-interaction time at a glance
- Glassmorphic hover effects with depth and glow transitions
- Project-based filter bar

### 🌐 Interactive Network Map
- **HTML5 Canvas physics simulation** using Hooke's Law spring forces
- Drag-and-reposition nodes with natural spring snapback
- **Particle flow streams** animating along connection edges
- Hover tooltips with contact communication stats
- Fully theme-reactive colors

### 🤖 AI-Powered Detail Panel
- Chronological **email + meeting timeline** for each contact
- **Action Item Tracker** — check off tasks, add custom items inline
- **AI Draft Replies** — context-aware drafts grounded in actual email content
- **Tone Selector** — Professional / Friendly / Urgent — regenerate instantly
- One-click **Approve Draft** to copy to clipboard

### 📊 Workspace Health Bar
- Live distribution bar showing team status proportions
- Updates in real-time as action items are resolved

### 🧠 Global Copilot Assistant
- Toggle-able analytics column with workspace metrics
- Average response time, unresolved tasks, team health score
- Simulated AI chat for querying workspace context

### 🎨 3 Dynamic Themes
Switch the entire UI theme in one click from the header toolbar:

| Theme | Accent | Canvas |
|---|---|---|
| **Obsidian** (default) | Indigo / Violet | Violet particle streams |
| **Cyberpunk** | Cyan / Teal | Teal particle streams |
| **Neon Night** | Fuchsia / Pink | Purple/Pink particle streams |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + Vanilla CSS (glassmorphism, animations) |
| State | Zustand |
| Visualization | HTML5 Canvas (custom physics engine) |
| Testing | Vitest (11 unit tests, all passing) |
| Deployment | Vercel (static export) |

---

## 🏃 Running Locally

```bash
# Navigate to the prototype directory
cd prototype

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

```bash
cd prototype
npm run test
```

```
✓ lib/__tests__/work-iq-utils.test.ts (11 tests)
Test Files  1 passed (1)
    Tests  11 passed (11)
```

---

## 📁 Project Structure

```
Creativeapp/
├── README.md
├── docs/frds/              # Feature Requirement Documents
│   ├── 00-INDEX.md
│   ├── 01-core-data-models.md
│   ├── 02-relationship-grid-ui.md
│   ├── 03-detail-panel-ui.md
│   ├── 04-work-iq-service.md
│   └── 10-prototype-specifications.md
└── prototype/              # Next.js app
    ├── app/
    │   ├── page.tsx        # Main dashboard, theme selector, view switcher
    │   └── globals.css     # Glassmorphism, pulse animations
    ├── components/
    │   ├── contact-card.tsx      # Animated status ring cards
    │   ├── detail-panel.tsx      # Timeline, action items, AI drafts
    │   ├── relationship-map.tsx  # HTML5 Canvas physics network map
    │   └── global-copilot.tsx    # Analytics + chat side column
    └── lib/
        ├── store.ts              # Zustand state management
        ├── mock-data.ts          # Realistic mock contacts/emails/meetings
        ├── work-iq-utils.ts      # Status logic, parsing, draft generation
        └── __tests__/            # Vitest unit tests
```

---

## 👩‍💻 Built By

**Rithika** — Microsoft Hackathon 2026
