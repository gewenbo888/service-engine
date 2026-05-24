"use client";

import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  pulse: number;
  pulseSpeed: number;
}

interface Edge {
  a: number;
  b: number;
}

interface Packet {
  edge: number;
  t: number; // 0..1 progress along edge
  speed: number;
  color: string;
}

const AZURE = ["rgba(79,147,245,", "rgba(127,179,255,", "rgba(54,210,224,"];
const AMBER = "rgba(240,189,92,";
const TEAL  = "rgba(54,210,224,";

export default function InfrastructureField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number;
    let width = 0;
    let height = 0;

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const packets: Packet[] = [];

    function buildGraph(w: number, h: number) {
      nodes.length = 0;
      edges.length = 0;
      packets.length = 0;

      const count = Math.min(100, Math.floor(w * h / 9000));

      // Sparse amber accent nodes (~8%)
      for (let i = 0; i < count; i++) {
        const isAmber = i < Math.floor(count * 0.08);
        const colorPick = AZURE[Math.floor(Math.random() * AZURE.length)];
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: isAmber ? 2.5 + Math.random() * 1.5 : 1.2 + Math.random() * 1.4,
          color: isAmber ? AMBER : colorPick,
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: 0.015 + Math.random() * 0.025,
        });
      }

      // Build edges — connect nearby pairs (max dist ~22% of width)
      const maxDist = w * 0.22;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxDist) {
            // Prefer closer edges
            if (Math.random() < 1 - d / maxDist) {
              edges.push({ a: i, b: j });
            }
          }
        }
      }

      // Seed initial packets
      const packetCount = Math.floor(edges.length * 0.25);
      for (let i = 0; i < packetCount; i++) {
        spawnPacket();
      }
    }

    function spawnPacket() {
      if (edges.length === 0) return;
      const ei = Math.floor(Math.random() * edges.length);
      const isTeal = Math.random() < 0.3;
      packets.push({
        edge: ei,
        t: Math.random(),
        speed: 0.0008 + Math.random() * 0.0015,
        color: isTeal ? TEAL : AZURE[Math.floor(Math.random() * AZURE.length)],
      });
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      width = canvas!.offsetWidth;
      height = canvas!.offsetHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.scale(dpr, dpr);
      buildGraph(width, height);
    }

    function drawGrid(w: number, h: number) {
      // Faint perspective ground grid fading toward bottom-horizon
      const horizon = h * 0.55;
      const vp = { x: w * 0.5, y: horizon };
      const gridAlpha = 0.06;

      ctx!.save();
      ctx!.strokeStyle = `rgba(46,64,97,${gridAlpha})`;
      ctx!.lineWidth = 0.6;

      // Horizontal lines (converging to horizon)
      const rows = 14;
      for (let r = 0; r <= rows; r++) {
        const y = horizon + (h - horizon) * Math.pow(r / rows, 1.6);
        const spread = (y - horizon) * 2.2;
        ctx!.beginPath();
        ctx!.moveTo(vp.x - spread, y);
        ctx!.lineTo(vp.x + spread, y);
        const alpha = gridAlpha * (r / rows);
        ctx!.strokeStyle = `rgba(46,64,97,${alpha})`;
        ctx!.stroke();
      }

      // Vertical "rays" from horizon
      const cols = 20;
      for (let c = 0; c <= cols; c++) {
        const t = c / cols;
        const xBottom = w * t;
        const xTop = vp.x + (xBottom - vp.x) * 0.05;
        const alpha = gridAlpha * 0.7;
        ctx!.strokeStyle = `rgba(46,64,97,${alpha})`;
        ctx!.beginPath();
        ctx!.moveTo(xTop, horizon);
        ctx!.lineTo(xBottom, h);
        ctx!.stroke();
      }
      ctx!.restore();
    }

    function drawEdge(a: Node, b: Node, alpha: number) {
      const grad = ctx!.createLinearGradient(a.x, a.y, b.x, b.y);
      grad.addColorStop(0, `rgba(47,93,161,${alpha})`);
      grad.addColorStop(0.5, `rgba(54,210,224,${alpha * 0.6})`);
      grad.addColorStop(1, `rgba(47,93,161,${alpha})`);
      ctx!.beginPath();
      ctx!.moveTo(a.x, a.y);
      ctx!.lineTo(b.x, b.y);
      ctx!.strokeStyle = grad;
      ctx!.lineWidth = 0.6;
      ctx!.stroke();
    }

    let lastTime = 0;
    function draw(ts: number) {
      const dt = Math.min(ts - lastTime, 50);
      lastTime = ts;

      ctx!.clearRect(0, 0, width, height);

      drawGrid(width, height);

      // Update nodes (gentle drift, bounce)
      for (const n of nodes) {
        n.x += n.vx * (dt / 16);
        n.y += n.vy * (dt / 16);
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.pulse += n.pulseSpeed * (dt / 16);
      }

      // Draw edges
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const alpha = Math.max(0, 0.18 - d / (width * 0.9) * 0.18);
        if (alpha > 0.01) drawEdge(a, b, alpha);
      }

      // Draw packets
      const dead: number[] = [];
      for (let i = 0; i < packets.length; i++) {
        const p = packets[i];
        p.t += p.speed * (dt / 16);
        if (p.t >= 1) {
          dead.push(i);
          continue;
        }
        const e = edges[p.edge];
        if (!e) continue;
        const a = nodes[e.a];
        const b = nodes[e.b];
        const px = a.x + (b.x - a.x) * p.t;
        const py = a.y + (b.y - a.y) * p.t;
        // Glow
        const glow = ctx!.createRadialGradient(px, py, 0, px, py, 6);
        glow.addColorStop(0, p.color + "0.7)");
        glow.addColorStop(1, p.color + "0)");
        ctx!.beginPath();
        ctx!.arc(px, py, 6, 0, Math.PI * 2);
        ctx!.fillStyle = glow;
        ctx!.fill();
        // Core dot
        ctx!.beginPath();
        ctx!.arc(px, py, 1.4, 0, Math.PI * 2);
        ctx!.fillStyle = p.color + "0.95)";
        ctx!.fill();
      }
      // Remove dead packets (reverse order)
      for (let i = dead.length - 1; i >= 0; i--) {
        packets.splice(dead[i], 1);
        spawnPacket();
      }

      // Draw nodes
      for (const n of nodes) {
        const pulseFactor = 0.5 + 0.5 * Math.sin(n.pulse);
        const innerAlpha = 0.55 + pulseFactor * 0.35;
        const outerAlpha = 0.12 + pulseFactor * 0.1;
        const outerR = n.r * (2.5 + pulseFactor * 1.5);

        // Outer glow
        const glow = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, outerR);
        glow.addColorStop(0, n.color + `${outerAlpha + 0.1})`);
        glow.addColorStop(1, n.color + "0)");
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, outerR, 0, Math.PI * 2);
        ctx!.fillStyle = glow;
        ctx!.fill();

        // Core
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx!.fillStyle = n.color + `${innerAlpha})`;
        ctx!.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    rafId = requestAnimationFrame(draw);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
      style={{ display: "block" }}
    />
  );
}
