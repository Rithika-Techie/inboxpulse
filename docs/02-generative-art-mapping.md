<!--
ABOUTME: FRD-02: Generative Art Mapping.
ABOUTME: Explains how data points map to physics parameters, velocities, colors, and the three visual art styles.
-->

# FRD-02: Generative Art Mapping

**Feature:** Aesthetic Particle System & Environmental Mappings  
**Version:** 1.0  
**Last Updated:** 2026-06-09  
**Status:** Active  
**Priority:** P0  

---

## Overview
This document outlines the rules by which data properties in `CanvasWorkspaceDataset` are mapped to the HTML5 Canvas coordinate space, particle physics vectors, and rendering styles.

## Visual Art Styles

The rendering engine supports three distinct art styles:

### 1. Neon City (Vaporwave / Cyberpunk)
- **Background:** Deep dark violet (`#0d081b`).
- **Aesthetic:** High-contrast neon cyan, purple, and hot pink colors. Gridlines crawling along the bottom.
- **Node Representation:** Glowing holographic pillars or neon towers.
- **Relationship Representation:** Laser beams pulsing with light particles.
- **Error Indicators:** Pulsing red glitch waves or static stripes.

### 2. Starry Night (Impressionism / Constellations)
- **Background:** Midnight blue and indigo gradients (`#020b24` to `#0d1b3e`).
- **Aesthetic:** Swirling particles resembling brush strokes, glowing celestial stars, and dust clouds.
- **Node Representation:** Glowing stars with soft radial gradients.
- **Relationship Representation:** Fine, curved constellation lines.
- **Error Indicators:** Crimson black holes/whirlpools warping nearby particle paths.

### 3. Bauhaus Balance (Modernist Geometric)
- **Background:** Textured cream/sand beige (`#f4f1ea`).
- **Aesthetic:** Sharp geometric shapes, bold solid lines, primary colors (red, blue, yellow) and deep charcoal.
- **Node Representation:** Large solid circles, squares, or triangles.
- **Relationship Representation:** Thick solid charcoal bars connecting shapes.
- **Error Indicators:** Bold red-and-black hazard triangles that pulse in scale.

---

## Particle Physics & Mapping Math

Data attributes translate directly to canvas physics parameters:

| Data Attribute | Physics Parameter | Render Effect |
|---|---|---|
| **Sentiment** (Email/Chat) | Particle Acceleration & Hues | **Positive:** Warm, golden, or lavender particles float smoothly upwards. <br>**Negative:** Aggressive, jagged red/orange particles jittering horizontally. |
| **Transaction Count** (Fabric Metrics) | Speed / Flow Rate | Multiplies the frame-step speed. Higher transactions make particles zip faster along relationship pathways. |
| **Data Volume** (Fabric GB) | Node Scale / Radius | `NodeRadius = Math.max(10, Math.min(60, dataProcessedGb * 0.8))` |
| **Relationships** (Fabric Edges) | Spring Force Constraint | Connects nodes using spring physics: $F = -k \times x$. A higher transaction count shortens the spring length. |
| **Calendar Meeting Urgency** | Pulse Frequency | Renders concentric waves emanating from parent nodes. High urgency translates to rapid, sharp expand-and-fade waves. |

---

## Technical Specifications

### The Particle Class
Every floating/streaming detail is modeled by a `CanvasParticle` class:
```typescript
class CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number; // For fading trails
  decay: number;
  
  update(): void;
  draw(ctx: CanvasRenderingContext2D, style: string): void;
}
```

### The Physics Engine Loop
A standard `requestAnimationFrame` loop that recalculates positions, enforces boundary collisions, resolves spring forces, and redraws the canvas:
1. Clear canvas with the specific theme background.
2. Update nodes (scale, position, hover detection).
3. Apply spring-forces between connected Fabric nodes.
4. Spawn particles from active pipelines (Fabric) and flow them toward targets.
5. Draw current Work IQ overlays (shooting comets for emails, ripples for meetings).
6. Draw glitch/error indicators for nodes with status `'error'`.

---

## Prototype Scope

### Include
- Pure HTML5 Canvas rendering engine (implemented in TS).
- Soft transition animations when swapping between the three styles.
- Spring physics resolution.
- Hover intersection logic (`Math.sqrt((mx-nx)^2 + (my-ny)^2) < radius`).

### Exclude
- External WebGL shader files (keep drawing math inside standard Canvas 2D Context for maximum lightweight compatibility).

---

## Acceptance Criteria
- [ ] Swapping styles changes background color and visual shapes instantly.
- [ ] High transaction volume correctly increases particle stream speeds.
- [ ] Outages trigger distinct Red Glitch / Crimson Whirlpool / Hazard Triangle visuals.
- [ ] Canvas frame rate remains stable.
