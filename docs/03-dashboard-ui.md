<!--
ABOUTME: FRD-03: Dashboard UI.
ABOUTME: Specifies the interactive sidebar layout, live events editor, and canvas widget wrapper.
-->

# FRD-03: Dashboard UI

**Feature:** Interactive Sidebar Controls, Style Editors, & Layout  
**Version:** 1.0  
**Last Updated:** 2026-06-09  
**Status:** Active  
**Priority:** P0  

---

## Overview
This document specifies the user interface, component layout, interactive forms, and controls for the Data Canvas dashboard. The dashboard must feel premium, responsive, and provide clean interactions.

## Layout Specification

The dashboard is structured as a full-screen application split into three main layout columns:

```
+-----------------------------------------------------------------------------------+
|  Header: [Icon] The Data Canvas  |  Workspace Selector [Select...] | [Export PNG] |
+-----------------------------------------------------------------------------------+
|               |                                                   |               |
|  Left Pane:   |  Center Pane:                                     |  Right Pane:  |
|  Style Picker |  Generative HTML5 Canvas                          |  Data Editor  |
|  - Neon City  |                                                   |  & Feed       |
|  - Starry Night|                                                  |               |
|  - Bauhaus    |  +-----------------------------+                  |  - Add Email  |
|               |  | Floating Tooltip            |                  |  - Add Meet   |
|  Vibe Gauge   |  | Node: Storage Node          |                  |  - List feeds |
|  [||||||| 82%]|  | Status: Warning             |                  |  - Toggles    |
|               |  +-----------------------------+                  |               |
+---------------+---------------------------------------------------+---------------+
```

---

## UI Components & Controls

### 1. Left Sidebar: Aesthetic Controller
- **Art Style Selector:** Modern, high-fidelity card buttons with subtle micro-animations (scale/shadow on hover). Each option features an icon and description representing the selected visual universe.
- **Team Vibe Meter:** A circular SVG radial gauge showing the calculated team sentiment. 
  - Sentiment formula: 
    $$\text{VibeScore} = 50 + (\% \text{PositiveEmails} \times 0.5) - (\% \text{NegativeEmails} \times 0.5)$$
  - Colored gradient states: Red (0-40, "Stressed"), Yellow (41-70, "Neutral"), Green (71-100, "Excellent").

### 2. Center Pane: Interactive Canvas Viewport
- **Canvas element:** Automatically adjusts its coordinate space on window resize while preserving particle physics aspect ratios.
- **Floating Tooltip Overlay:** A context card that tracks the mouse pointer when it hovers over nodes or active data pipelines. Displays the node name, type, active status, throughput volume, and recent grounding emails.

### 3. Right Sidebar: Live Workspace Data Editor
- **Workspace Preset Switcher:** Fast load presets:
  - *The Tranquil Sprint*
  - *The Launch Day Storm*
  - *The Siloed Desert*
- **Feed Lists:** Scrollable list views of simulated Work IQ messages and emails.
- **"Simulate Event" Panel:** Tabs to add mock elements:
  - **Simulate Email:** Form fields for Sender, Subject, Sentiment (Positive/Neutral/Negative), and Category (General/Blocker/System).
  - **Simulate Meeting:** Form fields for Title, Duration, and Urgency.
  - Adding an item triggers a temporary "burst" particle effect at the center of the canvas corresponding to the event type.

---

## Typography & Styling Specs
- **Fonts:** Clean sans-serif system fonts or Outfit from Google Fonts.
- **Colors:** Theme-aware palette shifting based on the selected Art Style (the sidebar adjusts its colors to blend beautifully with the canvas style background).
- **Glassmorphism:** Use translucent backdrops (`backdrop-blur-md bg-white/10` or `bg-black/20`) for control cards, creating a premium floating feel.

---

## Acceptance Criteria
- [ ] Left sidebar Vibe Meter dynamically recalculates when a new negative or positive email is simulated.
- [ ] Hovering over a canvas node shows the floating tooltip instantly.
- [ ] Clicking "Export Canvas" triggers a browser download of the current frame as `datacanvas-export.png`.
- [ ] Sidebar layout is fully responsive and hides sidebars on mobile screens, leaving the canvas viewable.
