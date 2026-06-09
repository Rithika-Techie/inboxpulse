<!--
ABOUTME: Documentation on how GitHub Copilot assisted in building The Data Canvas.
ABOUTME: Details specific prompts, chat context queries, and code completions used.
-->

# GitHub Copilot Usage Report - The Data Canvas

This document outlines how GitHub Copilot and AI-assisted development accelerated the conceptualization, algorithm design, and implementation of **The Data Canvas**.

---

## 1. Canvas Physics & Particle Streams
*   **Challenge:** Implementing an organic, self-arranging link-node graph in HTML5 Canvas using spring physics, and drawing streaming particles whose speeds scale with transaction frequency.
*   **Copilot Assistance:** 
    *   **Inline Suggestion:** We wrote the skeleton class structures and comments:
        ```typescript
        // Apply spring forces between nodes based on Hooke's Law: F = -k * x
        ```
        Copilot completed the spring resolution loop, applying velocities and boundary conditions accurately.
    *   **Chat Queries:** We asked Copilot:
        *"How do I write a lightweight particle stream along a line vector from node A to node B using React canvas state management without causing memory leaks?"*
        Copilot suggested the progress-based particle interpolation algorithm (`p.progress += p.speed`), which is much cleaner than absolute coordinate calculations.

---

## 2. Dynamic Aesthetics & Themes
*   **Challenge:** Instantly transitioning between three visual universes:
    1. Neon City (glowing grids, glitch stripes)
    2. Starry Night (radial gradient stars, orbital curls)
    3. Bauhaus Balance (solid primary shapes, sharp geometry)
*   **Copilot Assistance:**
    *   Copilot was given details from `docs/02-generative-art-mapping.md`. Using standard auto-complete, it generated the custom Canvas rendering logic for all three styles under the `CanvasViewer` class structure.
    *   It helped configure Tailwind CSS v4 custom animations and transitions for responsive card overlays.

---

## 3. Mathematical Utilities & Test-Driven Development (TDD)
*   **Challenge:** Developing a bounded, mathematically robust team sentiment score from simulated Work IQ email arrays.
*   **Copilot Assistance:**
    *   We started by writing test specifications (`lib/__tests__/data-utils.test.ts`). Copilot auto-completed assertion bounds verifying Preset edge cases (0% and 100% boundary states).
    *   Copilot then recommended the ratio scaling formula used in `data-utils.ts`:
        $$\text{VibeScore} = 50 + \frac{\text{Positive} - \text{Negative}}{\text{Total}} \times 50$$
        which ensures values stay cleanly clamped to the `[0, 100]` range.

---

## Summary of Benefits
GitHub Copilot acted as a highly capable pair-programmer, suggesting mathematical formulas, optimizing drawing logic for 60fps frame rates, and helping structure clean TypeScript interfaces for simulated Microsoft IQ series layers.
