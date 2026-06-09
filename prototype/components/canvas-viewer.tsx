// ABOUTME: HTML5 Canvas rendering component running a 60fps spring physics loop.
// ABOUTME: Maps simulated Work & Fabric IQ data to visual particles, shapes, and color waves.

'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useCanvasStore } from '../lib/store';
import { calculateVibeScore, mapVolumeToRadius } from '../lib/data-utils';
import { Camera, RefreshCw } from 'lucide-react';

interface PhysicsNode {
  id: string;
  name: string;
  type: string;
  status: 'healthy' | 'warning' | 'error';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetRadius: number;
  pulsePhase: number;
}

interface Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  size: number;
  color: string;
  sourceId: string;
  targetId: string;
}

interface EventBurst {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  speed: number;
}

export default function CanvasViewer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { currentDataset, artStyle, selectEntity, selectedEntityId, toggleEntityStatus } = useCanvasStore();

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    show: boolean;
    node: PhysicsNode | null;
  }>({ x: 0, y: 0, show: false, node: null });

  // Store physics elements in refs to preserve states between frames
  const nodesRef = useRef<PhysicsNode[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const burstsRef = useRef<EventBurst[]>([]);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Track emails and meetings length to spawn event effects on updates
  const prevEmailsLength = useRef(0);
  const prevMeetingsLength = useRef(0);

  // Initialize and synchronize nodes from dataset
  useEffect(() => {
    const datasetEntities = currentDataset.fabricIQ.entities;
    const currentNodes = nodesRef.current;

    // Filter, update or create nodes
    const synchronizedNodes = datasetEntities.map((entity) => {
      const existing = currentNodes.find((n) => n.id === entity.id);
      const metric = currentDataset.fabricIQ.metrics.find((m) => m.entityId === entity.id);
      const targetRadius = mapVolumeToRadius(metric ? metric.dataProcessedGb : 15);

      if (existing) {
        existing.status = entity.status;
        existing.targetRadius = targetRadius;
        return existing;
      }

      // Distribute nodes randomly on first load
      const containerWidth = containerRef.current?.clientWidth || 800;
      const containerHeight = containerRef.current?.clientHeight || 500;
      return {
        id: entity.id,
        name: entity.name,
        type: entity.type,
        status: entity.status,
        x: containerWidth * 0.2 + Math.random() * containerWidth * 0.6,
        y: containerHeight * 0.2 + Math.random() * containerHeight * 0.6,
        vx: 0,
        vy: 0,
        radius: targetRadius,
        targetRadius,
        pulsePhase: Math.random() * Math.PI * 2,
      };
    });

    nodesRef.current = synchronizedNodes;
  }, [currentDataset.fabricIQ.entities, currentDataset.fabricIQ.metrics]);

  // Handle simulated event bursts (emails, meetings triggers)
  useEffect(() => {
    const emailCount = currentDataset.workIQ.emails.length;
    const meetingCount = currentDataset.workIQ.meetings.length;

    // Trigger visual comets/bursts on new items
    if (emailCount > prevEmailsLength.current && prevEmailsLength.current > 0) {
      const lastEmail = currentDataset.workIQ.emails[emailCount - 1];
      const color =
        lastEmail.sentiment === 'positive'
          ? 'rgba(250, 204, 21, 0.8)' // Yellow
          : lastEmail.sentiment === 'negative'
          ? 'rgba(239, 68, 68, 0.8)' // Red
          : 'rgba(59, 130, 246, 0.8)'; // Blue

      const canvasWidth = canvasRef.current?.width || 800;
      const canvasHeight = canvasRef.current?.height || 500;

      burstsRef.current.push({
        x: canvasWidth / 2,
        y: canvasHeight / 2,
        radius: 5,
        maxRadius: 120,
        color,
        alpha: 1,
        speed: 3,
      });
    }

    if (meetingCount > prevMeetingsLength.current && prevMeetingsLength.current > 0) {
      const lastMeeting = currentDataset.workIQ.meetings[meetingCount - 1];
      const color = lastMeeting.urgency === 'high' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(99, 102, 241, 0.9)';
      const canvasWidth = canvasRef.current?.width || 800;
      const canvasHeight = canvasRef.current?.height || 500;

      // Spawn multiple rings
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          burstsRef.current.push({
            x: canvasWidth / 2,
            y: canvasHeight / 2,
            radius: 2,
            maxRadius: 180,
            color,
            alpha: 1,
            speed: 1.5 + i * 0.5,
          });
        }, i * 200);
      }
    }

    prevEmailsLength.current = emailCount;
    prevMeetingsLength.current = meetingCount;
  }, [currentDataset.workIQ.emails, currentDataset.workIQ.meetings]);

  // Main canvas animation and physics engine loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    // Set canvas sizes
    const resizeCanvas = () => {
      const width = containerRef.current?.clientWidth || 800;
      const height = containerRef.current?.clientHeight || 500;
      canvas.width = width;
      canvas.height = height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Render loop
    const frame = () => {
      const width = canvas.width;
      const height = canvas.height;

      // ----------------------------------------------------
      // 1. PHYSICS ENGINE RESOLUTION
      // ----------------------------------------------------
      const nodes = nodesRef.current;
      const springK = 0.005; // Spring force constant
      const centerK = 0.002; // Pull to center force
      const damping = 0.88; // Damping/friction
      const repelDist = 120; // Repel threshold

      // Reset node list if window sizing shrunk
      nodes.forEach((node) => {
        if (node.x > width) node.x = width * 0.8;
        if (node.y > height) node.y = height * 0.8;
      });

      // Solve Node physics
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];

        // Soft pull to center of canvas
        const dxCenter = width / 2 - n1.x;
        const dyCenter = height / 2 - n1.y;
        n1.vx += dxCenter * centerK;
        n1.vy += dyCenter * centerK;

        // Repel from other nodes
        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue;
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;

          if (dist < repelDist) {
            const force = (repelDist - dist) * 0.08;
            n1.vx -= (dx / dist) * force;
            n1.vy -= (dy / dist) * force;
          }
        }

        // Apply spring forces from relationships
        const entity = currentDataset.fabricIQ.entities.find((e) => e.id === n1.id);
        if (entity) {
          entity.relationships.forEach((relId) => {
            const targetNode = nodes.find((n) => n.id === relId);
            if (targetNode) {
              const dx = targetNode.x - n1.x;
              const dy = targetNode.y - n1.y;
              const dist = Math.sqrt(dx * dx + dy * dy) || 1;
              const restLength = 160; // Optimal connection distance
              const force = (dist - restLength) * springK;

              n1.vx += (dx / dist) * force;
              n1.vy += (dy / dist) * force;
              targetNode.vx -= (dx / dist) * force;
              targetNode.vy -= (dy / dist) * force;
            }
          });
        }

        // Apply drift
        n1.vx += (Math.random() - 0.5) * 0.1;
        n1.vy += (Math.random() - 0.5) * 0.1;

        // Integrate forces
        n1.x += n1.vx;
        n1.y += n1.vy;
        n1.vx *= damping;
        n1.vy *= damping;

        // Soft wall constraints
        const border = 50;
        if (n1.x < border) {
          n1.x = border;
          n1.vx *= -0.5;
        } else if (n1.x > width - border) {
          n1.x = width - border;
          n1.vx *= -0.5;
        }
        if (n1.y < border) {
          n1.y = border;
          n1.vy *= -0.5;
        } else if (n1.y > height - border) {
          n1.y = height - border;
          n1.vy *= -0.5;
        }

        // Pulse phase update
        n1.pulsePhase += 0.03;

        // Smooth size transitions
        n1.radius += (n1.targetRadius - n1.radius) * 0.1;
      }

      // ----------------------------------------------------
      // 2. PARTICLE ENGINE STREAMING
      // ----------------------------------------------------
      // Periodically spawn particles based on transaction counts
      nodes.forEach((sourceNode) => {
        const entity = currentDataset.fabricIQ.entities.find((e) => e.id === sourceNode.id);
        const metric = currentDataset.fabricIQ.metrics.find((m) => m.entityId === sourceNode.id);

        if (entity && metric && metric.transactionCount > 0) {
          // Spawn probability per frame proportional to transaction count
          const spawnChance = Math.min(0.2, metric.transactionCount * 0.001);
          if (Math.random() < spawnChance) {
            entity.relationships.forEach((relId) => {
              const targetNode = nodes.find((n) => n.id === relId);
              if (targetNode) {
                // Adjust styling colors based on current system health
                let color = '#38bdf8'; // Blue cyan default
                if (sourceNode.status === 'warning') color = '#fbbf24'; // Yellow
                if (sourceNode.status === 'error') color = '#f87171'; // Red

                // Add to particle registry
                particlesRef.current.push({
                  x: sourceNode.x,
                  y: sourceNode.y,
                  targetX: targetNode.x,
                  targetY: targetNode.y,
                  progress: 0,
                  speed: 0.01 + (metric.transactionCount / 500) * 0.01,
                  size: 2.5 + Math.random() * 3,
                  color,
                  sourceId: sourceNode.id,
                  targetId: targetNode.id,
                });
              }
            });
          }
        }
      });

      // Update particle positions along lines
      particlesRef.current = particlesRef.current.filter((p) => {
        const sNode = nodes.find((n) => n.id === p.sourceId);
        const tNode = nodes.find((n) => n.id === p.targetId);
        if (!sNode || !tNode) return false;

        p.progress += p.speed;

        // Interpolate position along link vector
        p.x = sNode.x + (tNode.x - sNode.x) * p.progress;
        p.y = sNode.y + (tNode.y - sNode.y) * p.progress;

        return p.progress < 1.0;
      });

      // ----------------------------------------------------
      // 3. BACKGROUND THEME DRAWING
      // ----------------------------------------------------
      ctx.save();
      if (artStyle === 'neon') {
        // Neon City: Dark backdrop + bottom digital grid
        ctx.fillStyle = '#0a0515';
        ctx.fillRect(0, 0, width, height);

        // Cyberpunk bottom digital perspective grid lines
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.08)'; // Neon pink grid
        ctx.lineWidth = 1;
        const horizon = height * 0.7;
        const gridStep = 40;

        // Horizontal gridlines
        for (let y = horizon; y < height; y += 15) {
          const ratio = (y - horizon) / (height - horizon);
          ctx.strokeStyle = `rgba(236, 72, 153, ${0.02 + ratio * 0.15})`;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Perspective vertical gridlines
        for (let x = -width * 0.5; x < width * 1.5; x += gridStep) {
          ctx.beginPath();
          ctx.moveTo(x, horizon);
          ctx.lineTo(width / 2 + (x - width / 2) * 3, height);
          ctx.stroke();
        }
      } else if (artStyle === 'starry') {
        // Starry Night: Indigo/blue space gradient + celestial swirl lines
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#030712');
        gradient.addColorStop(1, '#0e1e38');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Draw ambient swirling background paths
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.02)';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.arc(width * 0.4, height * 0.5, 200, 0, Math.PI * 1.5);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.03)';
        ctx.lineWidth = 25;
        ctx.beginPath();
        ctx.arc(width * 0.6, height * 0.4, 250, Math.PI * 0.5, Math.PI * 2);
        ctx.stroke();
      } else {
        // Bauhaus: Cream solid backdrop + geometric background accents
        ctx.fillStyle = '#f5f2eb';
        ctx.fillRect(0, 0, width, height);

        // Draw structural design grid background lines
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.03)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 50; x < width; x += 100) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = 50; y < height; y += 100) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        // Decorative solid primary shapes
        ctx.fillStyle = 'rgba(239, 68, 68, 0.06)'; // Soft red circle
        ctx.beginPath();
        ctx.arc(width * 0.25, height * 0.3, 120, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(59, 130, 246, 0.06)'; // Soft blue rectangle
        ctx.fillRect(width * 0.7, height * 0.2, 140, 200);
      }

      // ----------------------------------------------------
      // 4. DRAW NODE CONNECTIONS
      // ----------------------------------------------------
      nodes.forEach((n1) => {
        const entity = currentDataset.fabricIQ.entities.find((e) => e.id === n1.id);
        if (entity) {
          entity.relationships.forEach((relId) => {
            const targetNode = nodes.find((n) => n.id === relId);
            if (targetNode) {
              ctx.beginPath();
              ctx.moveTo(n1.x, n1.y);
              ctx.lineTo(targetNode.x, targetNode.y);

              if (artStyle === 'neon') {
                ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)';
                ctx.lineWidth = 2;
                ctx.shadowColor = '#6366f1';
                ctx.shadowBlur = 4;
                ctx.stroke();
                ctx.shadowBlur = 0; // Reset
              } else if (artStyle === 'starry') {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]); // Constellation dots
                ctx.stroke();
                ctx.setLineDash([]); // Reset
              } else {
                // Bauhaus
                ctx.strokeStyle = '#27272a';
                ctx.lineWidth = 3;
                ctx.stroke();
              }
            }
          });
        }
      });

      // ----------------------------------------------------
      // 5. DRAW ACTIVE STREAM PARTICLES
      // ----------------------------------------------------
      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.fillStyle = p.color;

        if (artStyle === 'neon') {
          // Glowing square sparks
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        } else if (artStyle === 'starry') {
          // Circular stars
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Bauhaus: Solid flat circles
          ctx.fillStyle = '#06b6d4'; // Pure primary cyan
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // ----------------------------------------------------
      // 6. DRAW NODES
      // ----------------------------------------------------
      nodes.forEach((node) => {
        ctx.save();
        const pulse = Math.sin(node.pulsePhase) * 4;
        const renderRadius = node.radius + pulse;

        // Detect selection/hover outline
        const isSelected = selectedEntityId === node.id;

        if (artStyle === 'neon') {
          // Neon City glows
          ctx.shadowBlur = isSelected ? 16 : 8;
          ctx.lineWidth = isSelected ? 4 : 2;

          let themeColor = '#10b981'; // Green (healthy)
          if (node.status === 'warning') themeColor = '#fbbf24'; // Yellow
          if (node.status === 'error') themeColor = '#ef4444'; // Red

          ctx.shadowColor = themeColor;
          ctx.strokeStyle = themeColor;
          ctx.fillStyle = 'rgba(10, 5, 21, 0.85)';

          // Draw double-circle cyber tower node
          ctx.beginPath();
          ctx.arc(node.x, node.y, renderRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Outer glowing loop ring
          ctx.beginPath();
          ctx.arc(node.x, node.y, renderRadius + 8, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${node.status === 'error' ? '239,68,68' : '99,102,241'}, 0.25)`;
          ctx.stroke();

          // If node has warning/error, render brief glitch offsets
          if (node.status === 'error' && Math.random() < 0.12) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
            ctx.fillRect(node.x - renderRadius - 10, node.y + (Math.random() - 0.5) * 20, renderRadius * 2 + 20, 2);
          }
        } else if (artStyle === 'starry') {
          // Starry night: radial gradient stars
          const starGrad = ctx.createRadialGradient(
            node.x,
            node.y,
            2,
            node.x,
            node.y,
            renderRadius + (isSelected ? 10 : 4)
          );

          let coreColor = '#ffffff';
          let glowColor = 'rgba(56, 189, 248, 0.5)'; // Cyan glow
          if (node.status === 'warning') {
            glowColor = 'rgba(251, 191, 36, 0.5)';
          } else if (node.status === 'error') {
            coreColor = '#fca5a5';
            glowColor = 'rgba(220, 38, 38, 0.6)';
          }

          starGrad.addColorStop(0, coreColor);
          starGrad.addColorStop(0.3, glowColor);
          starGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = starGrad;
          ctx.beginPath();
          ctx.arc(node.x, node.y, renderRadius * 2, 0, Math.PI * 2);
          ctx.fill();

          // Draw little cross-spokes for stars
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          // Horizontal spoke
          ctx.moveTo(node.x - renderRadius - 4, node.y);
          ctx.lineTo(node.x + renderRadius + 4, node.y);
          // Vertical spoke
          ctx.moveTo(node.x, node.y - renderRadius - 4);
          ctx.lineTo(node.x, node.y + renderRadius + 4);
          ctx.stroke();

          // Error vortex: draw spiral rings
          if (node.status === 'error') {
            ctx.strokeStyle = 'rgba(220, 38, 38, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(node.x, node.y, renderRadius + Math.sin(node.pulsePhase * 2) * 5, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          // Bauhaus: geometric elements
          ctx.strokeStyle = '#27272a';
          ctx.lineWidth = isSelected ? 4 : 2;

          let shapeFill = '#3b82f6'; // Primary Blue
          if (node.status === 'warning') shapeFill = '#eab308'; // Primary Yellow
          if (node.status === 'error') shapeFill = '#ef4444'; // Primary Red

          ctx.fillStyle = shapeFill;

          if (node.type === 'database') {
            // Draw square
            const size = renderRadius * 2;
            ctx.fillRect(node.x - size / 2, node.y - size / 2, size, size);
            ctx.strokeRect(node.x - size / 2, node.y - size / 2, size, size);
          } else if (node.type === 'pipeline') {
            // Draw circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, renderRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (node.type === 'report') {
            // Draw half circle (semi-circle)
            ctx.beginPath();
            ctx.arc(node.x, node.y, renderRadius, 0, Math.PI, true);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            // Draw triangle
            ctx.beginPath();
            ctx.moveTo(node.x, node.y - renderRadius);
            ctx.lineTo(node.x + renderRadius, node.y + renderRadius);
            ctx.lineTo(node.x - renderRadius, node.y + renderRadius);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Error indicator: Bold caution diagonal line overlays
          if (node.status === 'error') {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(node.x - renderRadius / 2, node.y - renderRadius / 2);
            ctx.lineTo(node.x + renderRadius / 2, node.y + renderRadius / 2);
            ctx.stroke();
          }
        }

        // Draw clean text label underneath node
        ctx.fillStyle = artStyle === 'bauhaus' ? '#27272a' : '#ffffff';
        ctx.font = `600 ${artStyle === 'bauhaus' ? '12px' : '11px'} Outfit, Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        // Draw outline for dark background labels
        if (artStyle !== 'bauhaus') {
          ctx.strokeStyle = '#0a0515';
          ctx.lineWidth = 3;
          ctx.strokeText(node.name, node.x, node.y + renderRadius + 8);
        }
        ctx.fillText(node.name, node.x, node.y + renderRadius + 8);

        ctx.restore();
      });

      // ----------------------------------------------------
      // 7. DRAW SIMULATED EVENT RING BURSTS
      // ----------------------------------------------------
      burstsRef.current.forEach((b) => {
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);

        // Apply alpha fade out
        ctx.globalAlpha = b.alpha;
        ctx.stroke();
        ctx.restore();

        // Increment size
        b.radius += b.speed;
        b.alpha = 1 - b.radius / b.maxRadius;
      });

      // Cleanup finished bursts
      burstsRef.current = burstsRef.current.filter((b) => b.radius < b.maxRadius && b.alpha > 0);

      animationId = requestAnimationFrame(frame);
    };

    animationId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [artStyle, currentDataset, selectedEntityId]);

  // Handle canvas mouse hovering for tooltips
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    mouseRef.current = { x: mx, y: my };

    // Intersection check
    let hoveredNode: PhysicsNode | null = null;
    for (const node of nodesRef.current) {
      const dx = node.x - mx;
      const dy = node.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < node.radius + 15) {
        hoveredNode = node;
        break;
      }
    }

    if (hoveredNode) {
      setTooltip({
        x: rect.left + hoveredNode.x,
        y: rect.top + hoveredNode.y - hoveredNode.radius - 20,
        show: true,
        node: hoveredNode,
      });
      selectEntity(hoveredNode.id);
    } else {
      setTooltip((prev) => ({ ...prev, show: false }));
      selectEntity(null);
    }
  };

  const handleMouseLeave = () => {
    setTooltip((prev) => ({ ...prev, show: false }));
    selectEntity(null);
  };

  const handleCanvasClick = () => {
    // If double clicking / clicking on a hovered node, toggle its status to show responsive interactions
    if (tooltip.node) {
      toggleEntityStatus(tooltip.node.id);
    }
  };

  // Export current canvas viewport as PNG file
  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `datacanvas-${currentDataset.workspaceName.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Re-distribute nodes
  const handleRearrange = () => {
    const width = canvasRef.current?.width || 800;
    const height = canvasRef.current?.height || 500;
    nodesRef.current.forEach((node) => {
      node.x = width * 0.2 + Math.random() * width * 0.6;
      node.y = height * 0.2 + Math.random() * height * 0.6;
      node.vx = 0;
      node.vy = 0;
    });
  };

  const activeMetric = tooltip.node
    ? currentDataset.fabricIQ.metrics.find((m) => m.entityId === tooltip.node?.id)
    : null;

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col min-h-[480px]">
      {/* Canvas Viewport */}
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleCanvasClick}
        className="w-full flex-grow block cursor-pointer select-none"
      />

      {/* Floating Canvas Action Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        <button
          onClick={handleRearrange}
          title="Rearrange Nodes"
          className="p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md transition-all active:scale-95 shadow-lg"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button
          onClick={handleExportPng}
          title="Export PNG Frame"
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs border border-indigo-400/30 backdrop-blur-md transition-all active:scale-95 shadow-lg"
        >
          <Camera className="w-4 h-4" />
          Export PNG
        </button>
      </div>

      {/* Floating Canvas Description Overlay */}
      <div className="absolute top-4 left-4 p-3 rounded-xl bg-slate-950/70 border border-slate-800/40 backdrop-blur-md pointer-events-none max-w-xs">
        <h4 className="text-xs font-semibold text-white/90">Visual Canvas Engine</h4>
        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
          Hover over nodes to view telemetry. Click nodes to cycle system statuses (Healthy → Warning → Error) and watch the aesthetic environment respond.
        </p>
      </div>

      {/* Floating Tooltip HTML Overlay */}
      {tooltip.show && tooltip.node && (
        <div
          style={{
            position: 'fixed',
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
          className="z-50 w-64 p-4 rounded-xl border border-slate-800 bg-slate-950/95 shadow-2xl backdrop-blur-lg pointer-events-none transition-all duration-150 animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 px-1.5 py-0.5 rounded bg-indigo-950/40">
              {tooltip.node.type}
            </span>
            <span
              className={`w-2.5 h-2.5 rounded-full ring-4 ${
                tooltip.node.status === 'healthy'
                  ? 'bg-emerald-500 ring-emerald-950/50'
                  : tooltip.node.status === 'warning'
                  ? 'bg-amber-500 ring-amber-950/50'
                  : 'bg-red-500 ring-red-950/50'
              }`}
            />
          </div>

          <h3 className="text-sm font-bold text-white mb-1">{tooltip.node.name}</h3>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-800 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Transactions</span>
              <span className="text-white font-mono font-semibold">
                {activeMetric?.transactionCount || 0} / min
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Data Volume</span>
              <span className="text-white font-mono font-semibold">
                {activeMetric?.dataProcessedGb || 0} GB
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Error Rate</span>
              <span
                className={`font-mono font-semibold ${
                  activeMetric && activeMetric.errorRate > 0.5 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {Math.round((activeMetric?.errorRate || 0) * 100)}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
