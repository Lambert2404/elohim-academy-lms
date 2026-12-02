import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Orbit, Network, Shield } from 'lucide-react';
import type { NavView } from '../navigation/Sidebar';

interface Node3D {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  z: number;
  color: string;
  radius: number;
  targetView: NavView;
}

interface Edge3D {
  from: number;
  to: number;
}

interface Hero3DNetworkSceneProps {
  onSelectTargetView?: (view: NavView) => void;
}

const NETWORK_SCENE_NODES: Node3D[] = [
  { id: 'core', label: 'Core Router', role: 'Layer 3 Gateway', x: 0, y: -18, z: 0, color: '#38bdf8', radius: 19, targetView: 'network-labs' },
  { id: 'sw1', label: 'LAN Switch', role: 'VLAN & Switching', x: -105, y: 26, z: 45, color: '#22d3ee', radius: 14, targetView: 'network-labs' },
  { id: 'sw2', label: 'Sec Firewall', role: 'Stateful Filter', x: 105, y: 18, z: -45, color: '#34d399', radius: 15, targetView: 'cyber-labs' },
  { id: 'cloud', label: 'Cloud Edge', role: 'WAN / DNS', x: 0, y: -98, z: -30, color: '#818cf8', radius: 16, targetView: 'catalog' },
  { id: 'host1', label: 'Lab Node A', role: 'IPv4 Endpoint', x: -135, y: 78, z: -40, color: '#0ea5e9', radius: 12, targetView: 'network-labs' },
  { id: 'code', label: 'Code Sandbox', role: '6-Lang Runtime', x: 118, y: 74, z: 65, color: '#a78bfa', radius: 13, targetView: 'playground' },
  { id: 'srv', label: 'Target Range', role: 'Cyber Lab Box', x: -15, y: 75, z: 110, color: '#10b981', radius: 14, targetView: 'cyber-labs' }
];

const CYBER_SCENE_NODES: Node3D[] = [
  { id: 'waf', label: 'Defense Core', role: 'Zero-Trust Hub', x: 0, y: -15, z: 0, color: '#10b981', radius: 19, targetView: 'cyber-labs' },
  { id: 'ids', label: 'Packet Sensor', role: 'Traffic Analysis', x: -112, y: 20, z: 55, color: '#38bdf8', radius: 15, targetView: 'cyber-labs' },
  { id: 'owasp', label: 'OWASP Node', role: 'Web App Audit', x: 112, y: 22, z: -55, color: '#f59e0b', radius: 15, targetView: 'cyber-labs' },
  { id: 'soc', label: 'SOC Telemetry', role: 'Log Sentinel', x: 0, y: -98, z: -20, color: '#22d3ee', radius: 15, targetView: 'cyber-labs' },
  { id: 'kali', label: 'AttackBox', role: 'Isolated Shell', x: -120, y: 80, z: -45, color: '#34d399', radius: 13, targetView: 'cyber-labs' },
  { id: 'tools', label: 'Tools Dir', role: 'Nmap / Wireshark', x: 120, y: 78, z: 55, color: '#818cf8', radius: 13, targetView: 'tools-hub' },
  { id: 'sandbox', label: 'Script Lab', role: 'Python / C / JS', x: 5, y: 78, z: 115, color: '#a78bfa', radius: 13, targetView: 'playground' }
];

const SCENE_EDGES: Edge3D[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 0, to: 3 },
  { from: 0, to: 6 },
  { from: 1, to: 4 },
  { from: 1, to: 6 },
  { from: 2, to: 5 },
  { from: 2, to: 3 },
  { from: 5, to: 6 }
];

export const Hero3DNetworkScene: React.FC<Hero3DNetworkSceneProps> = ({ onSelectTargetView }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [sceneMode, setSceneMode] = useState<'network' | 'cyber'>('network');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<Node3D | null>(null);

  const rotationRef = useRef({ yaw: 0.48, pitch: 0.3 });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number; moved: boolean }>({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: false
  });
  const projectedNodesRef = useRef<{ node: Node3D; sx: number; sy: number; sr: number; depth: number }[]>([]);

  const nodes = sceneMode === 'network' ? NETWORK_SCENE_NODES : CYBER_SCENE_NODES;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const project = (x: number, y: number, z: number, width: number, height: number) => {
      const { yaw, pitch } = rotationRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const focal = 460;
      const dist = focal + z2 + 90;
      const scale = focal / Math.max(dist, 120);
      return {
        sx: width / 2 + x1 * scale,
        sy: height / 2 + 10 + y2 * scale,
        scale,
        depth: z2
      };
    };

    const renderFrame = () => {
      time += 0.016;
      if (autoOrbit && !dragRef.current.active) {
        rotationRef.current.yaw += 0.0045;
      }

      const dpr = window.devicePixelRatio || 1;
      const rect = containerRef.current?.getBoundingClientRect() || canvas.getBoundingClientRect();
      const width = Math.max(Math.floor(rect.width), 200);
      const height = Math.max(Math.floor(rect.height), 220);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric backdrop glow
      const bgGlow = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, width * 0.6);
      bgGlow.addColorStop(0, sceneMode === 'network' ? 'rgba(14, 165, 233, 0.22)' : 'rgba(16, 185, 129, 0.20)');
      bgGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      // Draw 3D Perspective Floor Grid (y = 112)
      ctx.strokeStyle = sceneMode === 'network' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(52, 211, 153, 0.14)';
      ctx.lineWidth = 1;
      const gridRange = 175;
      const gridStep = 35;
      for (let g = -gridRange; g <= gridRange; g += gridStep) {
        const p1 = project(-gridRange, 112, g, width, height);
        const p2 = project(gridRange, 112, g, width, height);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        const p3 = project(g, 112, -gridRange, width, height);
        const p4 = project(g, 112, gridRange, width, height);
        ctx.beginPath();
        ctx.moveTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.stroke();
      }

      // Project all nodes with subtle breathing Y float
      const projected = nodes.map((node, idx) => {
        const floatY = node.y + Math.sin(time * 1.6 + idx * 0.9) * 3.5;
        const p = project(node.x, floatY, node.z, width, height);
        return {
          node,
          sx: p.sx,
          sy: p.sy,
          sr: Math.max(8, node.radius * p.scale),
          scale: p.scale,
          depth: p.depth
        };
      });

      projectedNodesRef.current = projected;

      // Draw 3D Connections & Animated Packet Pulses
      SCENE_EDGES.forEach((edge, idx) => {
        const a = projected[edge.from];
        const b = projected[edge.to];
        if (!a || !b) return;

        ctx.strokeStyle = sceneMode === 'network' ? 'rgba(56, 189, 248, 0.38)' : 'rgba(16, 185, 129, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();

        // Moving 3D Packet Pulse
        const progress = (time * 0.55 + idx * 0.19) % 1;
        const px = a.sx + (b.sx - a.sx) * progress;
        const py = a.sy + (b.sy - a.sy) * progress;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Painter's Algorithm Depth Sort (back to front)
      const sorted = [...projected].sort((a, b) => b.depth - a.depth);
      for (const item of sorted) {
        const isHover = hoveredNode?.id === item.node.id;

        // Soft 3D Halo
        ctx.fillStyle = isHover ? `${item.node.color}55` : `${item.node.color}28`;
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, item.sr * (isHover ? 1.75 : 1.45), 0, Math.PI * 2);
        ctx.fill();

        // Shaded 3D Sphere Gradient
        const sphereGrad = ctx.createRadialGradient(
          item.sx - item.sr * 0.35,
          item.sy - item.sr * 0.35,
          item.sr * 0.15,
          item.sx,
          item.sy,
          item.sr
        );
        sphereGrad.addColorStop(0, '#ffffff');
        sphereGrad.addColorStop(0.35, item.node.color);
        sphereGrad.addColorStop(1, '#09152b');

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, item.sr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isHover ? '#ffffff' : `${item.node.color}cc`;
        ctx.lineWidth = isHover ? 2 : 1.2;
        ctx.stroke();

        // Node Label
        ctx.font = `${isHover ? '700' : '600'} 10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = isHover ? '#ffffff' : 'rgba(226, 232, 240, 0.92)';
        ctx.fillText(item.node.label, item.sx, item.sy + item.sr + 13);
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [nodes, sceneMode, autoOrbit, hoveredNode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true;
      rotationRef.current.yaw += dx * 0.008;
      rotationRef.current.pitch = Math.max(-0.55, Math.min(0.85, rotationRef.current.pitch + dy * 0.006));
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = [...projectedNodesRef.current]
      .sort((a, b) => a.depth - b.depth)
      .find((p) => Math.hypot(mx - p.sx, my - p.sy) <= p.sr + 8);
    setHoveredNode(hit ? hit.node : null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
    if (!wasMoved && hoveredNode && onSelectTargetView) {
      onSelectTargetView(hoveredNode.targetView);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full min-w-0 max-w-full rounded-2xl overflow-hidden border border-sky-500/30 bg-slate-950/90 shadow-2xl aspect-[4/3] min-h-[260px] select-none"
    >
      {/* Top 3D Viewport Bar */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-bold uppercase tracking-wider text-cyan-300 pointer-events-auto">
          <Orbit className="w-3 h-3 text-cyan-400 shrink-0" />
          <span>3D View</span>
        </div>

        <div className="flex items-center gap-1 pointer-events-auto">
          <button
            type="button"
            onClick={() => setSceneMode('network')}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 transition ${
              sceneMode === 'network'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900/85 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            <Network className="w-3 h-3" />
            <span>Network 3D</span>
          </button>
          <button
            type="button"
            onClick={() => setSceneMode('cyber')}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 transition ${
              sceneMode === 'cyber'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900/85 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Cyber 3D</span>
          </button>
          <button
            type="button"
            onClick={() => {
              rotationRef.current = { yaw: 0.48, pitch: 0.3 };
              setAutoOrbit((v) => !v);
            }}
            title="Reset / Toggle Auto-Orbit"
            className="p-1.5 rounded-lg bg-slate-900/85 text-slate-300 hover:text-white border border-slate-700 transition"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D Network and Cybersecurity Topology View"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          setHoveredNode(null);
        }}
        className={`w-full max-w-full h-full block touch-none ${hoveredNode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      />

      {/* Bottom 3D Interactive Telemetry HUD */}
      <div className="absolute bottom-3 left-3 right-3 z-20 p-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 flex items-center justify-between gap-3 pointer-events-none">
        <div className="min-w-0">
          <div className="text-xs font-bold text-white truncate">
            {hoveredNode ? `${hoveredNode.label} — ${hoveredNode.role}` : 'Drag to Rotate 3D • Click Any Node'}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {hoveredNode
              ? 'Click node to open its dedicated learning workspace'
              : 'Live spatial map of Networking, Security Labs & Code Sandbox'}
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold shrink-0">
          {autoOrbit ? 'Auto-Orbit ON' : 'Manual 3D'}
        </span>
      </div>
    </div>
  );
};
