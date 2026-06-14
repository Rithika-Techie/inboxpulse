// ABOUTME: Interactive HTML5 Canvas visualizer rendering the relationship network.
// ABOUTME: Employs Hooke's Law spring physics, node drag interactions, and pulsing particle streams.

'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus } from '../lib/work-iq-utils';
import { Contact } from '../lib/types';
import { Mail, Calendar, Info, Play, Pause } from 'lucide-react';

interface VisualNode {
  contact: Contact;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  status: 'red' | 'yellow' | 'green';
  img: HTMLImageElement | null;
}

interface Particle {
  progress: number;
  speed: number;
  direction: 'inward' | 'outward';
}

export function RelationshipMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { contacts, emails, meetings, resolvedActionItems, setActiveContactId, filterProject, activeTheme } = useWorkspaceStore();
  
  const [hoveredNode, setHoveredNode] = useState<VisualNode | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Store node objects in ref to persist state across animation frames
  const nodesRef = useRef<VisualNode[]>([]);
  const particlesRef = useRef<Record<string, Particle[]>>({});
  const dragNodeIndexRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, isDown: false });
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Initialize nodes and image loaders
  useEffect(() => {
    const filteredContacts = contacts.filter(
      (c) => filterProject === 'All' || c.projects.includes(filterProject)
    );

    const initializedNodes: VisualNode[] = filteredContacts.map((contact, idx) => {
      const status = calculateStatus(contact, emails, meetings, resolvedActionItems);
      
      // Load avatar image
      const img = new Image();
      img.src = contact.avatar;
      img.crossOrigin = 'anonymous';
      
      // Initial positioning in a circle around the center
      const angle = (idx / filteredContacts.length) * Math.PI * 2;
      const radius = 160;
      
      return {
        contact,
        x: 300 + Math.cos(angle) * radius,
        y: 200 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        radius: 24,
        status,
        img
      };
    });
    
    nodesRef.current = initializedNodes;

    // Initialize particles for each contact node
    const newParticles: Record<string, Particle[]> = {};
    filteredContacts.forEach((contact) => {
      const contactEmails = emails.filter(
        (e) => (e.senderId === contact.id && e.recipientId === 'user') || (e.senderId === 'user' && e.recipientId === contact.id)
      );
      const contactMeetings = meetings.filter((m) => m.participants.includes(contact.id));
      const frequency = contactEmails.length + contactMeetings.length;
      
      // Create between 3 and 8 particles based on interaction frequency
      const particleCount = Math.max(3, Math.min(8, frequency));
      const status = calculateStatus(contact, emails, meetings, resolvedActionItems);
      
      const nodeParticles: Particle[] = Array.from({ length: particleCount }, (_, idx) => {
        let direction: 'inward' | 'outward' = 'outward';
        if (status === 'red') direction = 'inward';
        else if (status === 'yellow') direction = 'outward';
        else {
          direction = idx % 2 === 0 ? 'inward' : 'outward';
        }

        return {
          progress: Math.random(),
          speed: 0.004 + Math.random() * 0.008,
          direction
        };
      });

      newParticles[contact.id] = nodeParticles;
    });

    particlesRef.current = newParticles;
  }, [contacts, emails, meetings, resolvedActionItems, filterProject]);

  // Main animation and physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const handleResize = () => {
      const container = containerRef.current;
      if (container && canvas) {
        canvas.width = container.clientWidth;
        canvas.height = 420;
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();

    const animate = () => {
      if (!canvas || !ctx) return;

      // Clear with deep transparent black
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Update Node Physics (Spring force and Repulsion)
      if (!isPaused) {
        const nodes = nodesRef.current;
        const dragIndex = dragNodeIndexRef.current;

        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];

          // If node is currently dragged, bind to mouse coordinates
          if (i === dragIndex) {
            node.x += (mouseRef.current.x - node.x) * 0.25;
            node.y += (mouseRef.current.y - node.y) * 0.25;
            node.vx = 0;
            node.vy = 0;
            continue;
          }

          // 1. Hooke's Law Spring Force pulling nodes to an ideal orbit distance
          const dx = node.x - centerX;
          const dy = node.y - centerY;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const idealOrbit = 150;
          const springK = 0.008; // stiffness
          const force = (idealOrbit - dist) * springK;
          
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;

          // 2. Mutual Repulsion between nodes to prevent overlapping
          for (let j = i + 1; j < nodes.length; j++) {
            const other = nodes[j];
            const rdx = other.x - node.x;
            const rdy = other.y - node.y;
            const rdist = Math.sqrt(rdx * rdx + rdy * rdy) || 1;
            const minDist = 80;
            
            if (rdist < minDist) {
              const repelForce = (minDist - rdist) * 0.012;
              node.vx -= (rdx / rdist) * repelForce;
              node.vy -= (rdy / rdist) * repelForce;
              other.vx += (rdx / rdist) * repelForce;
              other.vy += (rdy / rdist) * repelForce;
            }
          }

          // 3. Friction and position updates
          const friction = 0.88;
          node.vx *= friction;
          node.vy *= friction;
          
          node.x += node.vx;
          node.y += node.vy;

          // Keep nodes inside canvas boundaries
          const padding = 35;
          node.x = Math.max(padding, Math.min(canvas.width - padding, node.x));
          node.y = Math.max(padding, Math.min(canvas.height - padding, node.y));
        }
      }

      // --- Draw Connection lines & Particles ---
      const nodes = nodesRef.current;
      nodes.forEach((node) => {
        const dx = node.x - centerX;
        const dy = node.y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        // Determine status color configuration
        let color = 'rgba(99, 102, 241, 0.2)'; // Obsidian Green/Caught-Up
        let particleColor = '#818cf8';

        if (activeTheme === 'cyberpunk') {
          color = 'rgba(6, 182, 212, 0.2)';
          particleColor = '#22d3ee';
        } else if (activeTheme === 'neon') {
          color = 'rgba(217, 70, 239, 0.2)';
          particleColor = '#f472b6';
        }

        if (node.status === 'red') {
          color = 'rgba(244, 63, 94, 0.45)';
          particleColor = '#f43f5e';
        } else if (node.status === 'yellow') {
          color = 'rgba(245, 158, 11, 0.35)';
          particleColor = '#f59e0b';
        }

        // Draw relationship path connection line
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = node.status === 'red' ? 2 : 1;
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();

        // Draw and update particle streams
        const nodeParticles = particlesRef.current[node.contact.id] || [];
        nodeParticles.forEach((particle) => {
          if (!isPaused) {
            particle.progress += particle.speed;
            if (particle.progress > 1) {
              particle.progress = 0;
            }
          }

          // Calculate visual dot coordinate along line vector
          let t = particle.progress;
          if (particle.direction === 'inward') {
            t = 1 - t; // flow towards center
          }

          const px = centerX + dx * t;
          const py = centerY + dy * t;

          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = particleColor;
          ctx.shadowColor = particleColor;
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0; // reset shadow glow
        });
      });

      // --- Draw Center Node ("You") ---
      let centerStroke = '#6366f1';
      let centerShadow = 'rgba(99, 102, 241, 0.45)';
      let pulseColor = '#818cf8';

      if (activeTheme === 'cyberpunk') {
        centerStroke = '#06b6d4';
        centerShadow = 'rgba(6, 182, 212, 0.45)';
        pulseColor = '#22d3ee';
      } else if (activeTheme === 'neon') {
        centerStroke = '#d946ef';
        centerShadow = 'rgba(217, 70, 239, 0.45)';
        pulseColor = '#f472b6';
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = centerStroke;
      ctx.lineWidth = 3;
      ctx.shadowColor = centerShadow;
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw glowing heart-rate dot in the center
      const pulseSize = 3 + Math.abs(Math.sin(Date.now() * 0.003)) * 4;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2);
      ctx.fillStyle = pulseColor;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('YOU', centerX, centerY + 12);

      // --- Draw Contact Avatar Nodes ---
      nodes.forEach((node) => {
        let borderColor = 'rgba(255, 255, 255, 0.1)';
        let borderGlow = 'rgba(0,0,0,0)';
        if (node.status === 'red') {
          borderColor = 'rgba(244, 63, 94, 0.7)';
          borderGlow = 'rgba(244, 63, 94, 0.4)';
        } else if (node.status === 'yellow') {
          borderColor = 'rgba(245, 158, 11, 0.6)';
          borderGlow = 'rgba(245, 158, 11, 0.3)';
        }

        // Pulse boundary for urgent cards
        let extraRing = 0;
        if (node.status === 'red') {
          extraRing = Math.abs(Math.sin(Date.now() * 0.004)) * 3;
        }

        // Draw shadow/glow ring
        if (borderGlow !== 'rgba(0,0,0,0)') {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + extraRing, 0, Math.PI * 2);
          ctx.strokeStyle = borderGlow;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Draw main avatar node
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#0b0f19';
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius - 1.5, 0, Math.PI * 2);
        ctx.clip();
        
        if (node.img && node.img.complete) {
          ctx.drawImage(node.img, node.x - node.radius, node.y - node.radius, node.radius * 2, node.radius * 2);
        } else {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(node.x - node.radius, node.y - node.radius, node.radius * 2, node.radius * 2);
        }
        ctx.restore();

        // Draw border circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius - 1, 0, Math.PI * 2);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Draw text label below node
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.contact.name.split(' ')[0], node.x, node.y + node.radius + 13);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isPaused, activeTheme]);

  // Handle Mouse Events for interactions & dragging
  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e);
    mouseRef.current = { x: pos.x, y: pos.y, isDown: true };
    
    // Check if clicked a node
    const nodes = nodesRef.current;
    let clickedIndex: number | null = null;
    
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const dx = pos.x - node.x;
      const dy = pos.y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < node.radius) {
        clickedIndex = i;
        break;
      }
    }
    
    dragNodeIndexRef.current = clickedIndex;
    if (clickedIndex !== null) {
      dragStartRef.current = { x: pos.x, y: pos.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e);
    mouseRef.current.x = pos.x;
    mouseRef.current.y = pos.y;
    
    if (dragNodeIndexRef.current !== null) {
      return; // currently dragging, don't check hovers
    }

    // Check for hovers
    const nodes = nodesRef.current;
    let hovered: VisualNode | null = null;
    
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const dx = pos.x - node.x;
      const dy = pos.y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < node.radius + 8) {
        hovered = node;
        break;
      }
    }
    
    setHoveredNode(hovered);
    if (hovered) {
      setTooltipPos({ x: hovered.x, y: hovered.y });
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // If was dragging and released without drag threshold, trigger click action
    const pos = getMousePos(e);
    const dragIndex = dragNodeIndexRef.current;
    
    if (dragIndex !== null) {
      const node = nodesRef.current[dragIndex];
      const startX = dragStartRef.current.x;
      const startY = dragStartRef.current.y;
      const dx = pos.x - startX;
      const dy = pos.y - startY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 8) {
        setActiveContactId(node.contact.id);
      }
    }

    dragNodeIndexRef.current = null;
    mouseRef.current.isDown = false;
  };

  const handleMouseLeave = () => {
    dragNodeIndexRef.current = null;
    mouseRef.current.isDown = false;
    setHoveredNode(null);
  };

  const infoIconColor = 
    activeTheme === 'obsidian' ? 'text-indigo-400' : 
    activeTheme === 'cyberpunk' ? 'text-cyan-400' : 'text-fuchsia-400';

  const tooltipRoleColor = 
    activeTheme === 'obsidian' ? 'text-indigo-350' : 
    activeTheme === 'cyberpunk' ? 'text-cyan-300' : 'text-fuchsia-300';

  return (
    <div ref={containerRef} className="relative w-full rounded-2xl glass-panel overflow-hidden border border-white/5 bg-[#000000]/95 shadow-[inset_0_1px_1px_rgba(255,255,255,0.01)] h-[420px]">
      
      {/* Control overlay */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="flex items-center justify-center p-2 rounded-xl bg-slate-900/80 border border-white/5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title={isPaused ? "Play Physics Loop" : "Pause Physics Loop"}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/40 px-3 py-2 rounded-xl border border-white/2 flex items-center gap-1.5 backdrop-blur-sm">
          <Info className={`w-3.5 h-3.5 ${infoIconColor}`} />
          Drag nodes or click to open side summary panel
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className="block cursor-grab active:cursor-grabbing w-full"
      />

      {/* Floating glassmorphic tooltip card */}
      {hoveredNode && (
        <div
          style={{
            position: 'absolute',
            left: `${tooltipPos.x + 15}px`,
            top: `${tooltipPos.y - 45}px`,
            pointerEvents: 'none'
          }}
          className="z-30 w-[180px] p-3.5 rounded-xl border border-white/10 bg-slate-950/85 backdrop-blur-md text-slate-100 shadow-[0_4px_15px_rgba(0,0,0,0.5)] transition-all duration-150 animate-fade-in"
        >
          <div className="font-extrabold text-xs text-white">{hoveredNode.contact.name}</div>
          <div className={`text-[10px] ${tooltipRoleColor} font-semibold mt-0.5`}>{hoveredNode.contact.role}</div>
          <div className="text-[9px] text-slate-400 font-medium mt-1 truncate">{hoveredNode.contact.email}</div>
          
          <div className="flex items-center gap-2.5 mt-2.5 pt-2 border-t border-white/5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
            <span>Status:</span>
            <span className={
              hoveredNode.status === 'red' ? 'text-rose-450' : hoveredNode.status === 'yellow' ? 'text-amber-450' : 'text-emerald-450'
            }>
              {hoveredNode.status === 'red' ? 'Needs Reply' : hoveredNode.status === 'yellow' ? 'Awaiting response' : 'Caught up'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
