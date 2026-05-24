"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { SERVICE_LABOR, ServiceLabor } from "./content";

/* ─── types ─── */
interface Particle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  targetNode: number; // index into SERVICE_LABOR
  phase: "source" | "flowing" | "reservoir";
  t: number; // progress 0-1 through flow path
  color: string;
  alpha: number;
  r: number;
  speed: number;
  drifting: boolean; // in reservoir, drifting
  rx: number; // reservoir x
  ry: number; // reservoir y
  rvx: number;
  rvy: number;
}

function hexToRgba(hex: string, a: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

// Spawn rates (particles per second) per labor category
// invisible ones get same count but will be hidden when toggle is off
const BASE_SPAWN_RATE = 0.8; // per second

export default function LaborMap() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showInvisible, setShowInvisible] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  // Keep mutable refs for animation state
  const showInvisibleRef = useRef(showInvisible);
  useEffect(() => { showInvisibleRef.current = showInvisible; }, [showInvisible]);

  const hoveredRef = useRef(hovered);
  useEffect(() => { hoveredRef.current = hovered; }, [hovered]);

  const langRef = useRef(lang);
  useEffect(() => { langRef.current = lang; }, [lang]);

  const canvasSizeRef = useRef({ w: 0, h: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const spawnAccRef = useRef<number[]>(SERVICE_LABOR.map(() => 0));

  /* ─── layout helpers ─── */
  function getLayout(W: number, H: number) {
    const n = SERVICE_LABOR.length; // 8

    // Source zone: left strip
    const srcX = W * 0.06;
    const srcW = W * 0.12;

    // Node zone: center column
    const nodeX = W * 0.28;
    const nodeW = W * 0.36;
    const nodeSpacing = H / (n + 1);

    // Reservoir: right zone
    const resX = W * 0.75;
    const resW = W * 0.22;
    const resH = H * 0.82;
    const resY = H * 0.09;

    const nodes = SERVICE_LABOR.map((_, i) => ({
      x: nodeX + nodeW / 2,
      y: nodeSpacing * (i + 1),
      w: nodeW,
      h: Math.max(22, nodeSpacing * 0.62),
    }));

    return { srcX, srcW, nodeX, nodeW, nodeSpacing, resX, resW, resH, resY, nodes };
  }

  /* ─── draw ─── */
  function draw(ts: number) {
    const canvas = canvasRef.current;
    if (!canvas) { rafRef.current = requestAnimationFrame(draw); return; }
    const ctx = canvas.getContext("2d");
    if (!ctx) { rafRef.current = requestAnimationFrame(draw); return; }

    const dt = Math.min(ts - lastTimeRef.current, 50);
    lastTimeRef.current = ts;

    const { w: W, h: H } = canvasSizeRef.current;
    ctx.clearRect(0, 0, W, H);

    const { srcX, srcW, resX, resW, resH, resY, nodes } = getLayout(W, H);
    const showInv = showInvisibleRef.current;
    const lang = langRef.current;

    /* ─── Spawn new particles ─── */
    SERVICE_LABOR.forEach((labor, i) => {
      const isInvisible = !labor.visible;
      if (isInvisible && !showInv) return; // don't spawn when hidden

      spawnAccRef.current[i] = (spawnAccRef.current[i] || 0) + BASE_SPAWN_RATE * (dt / 1000);
      while (spawnAccRef.current[i] >= 1) {
        spawnAccRef.current[i] -= 1;
        // Source: random point in left strip near this node's vertical slot
        const node = nodes[i];
        const sy = node.y + (Math.random() - 0.5) * H * 0.08;
        particlesRef.current.push({
          x: srcX + Math.random() * srcW * 0.6,
          y: sy,
          vy: 0,
          vx: 0,
          targetNode: i,
          phase: "source",
          t: 0,
          color: labor.accent,
          alpha: isInvisible ? (showInv ? 0.55 : 0) : 0.7,
          r: 1.5 + Math.random() * 1.2,
          speed: 0.006 + Math.random() * 0.006,
          drifting: false,
          rx: 0,
          ry: 0,
          rvx: (Math.random() - 0.5) * 0.3,
          rvy: (Math.random() - 0.5) * 0.3,
        });
      }
    });

    /* ─── Update particles ─── */
    const dead: number[] = [];
    particlesRef.current.forEach((p, idx) => {
      const node = nodes[p.targetNode];
      const labor = SERVICE_LABOR[p.targetNode];
      const isInvisible = !labor.visible;

      // Fade based on visibility toggle
      const targetAlpha = isInvisible && !showInv ? 0 : (isInvisible ? 0.45 : 0.7);
      p.alpha += (targetAlpha - p.alpha) * 0.05;

      if (p.phase === "source") {
        // Drift toward node
        const tx = node.x - node.w / 2 + 8;
        const ty = node.y;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 4) {
          p.phase = "flowing";
          p.t = 0;
        } else {
          const speed = 1.2 + Math.random() * 0.3;
          p.x += (dx / dist) * speed * (dt / 16);
          p.y += (dy / dist) * speed * (dt / 16);
        }
      } else if (p.phase === "flowing") {
        p.t += p.speed * (dt / 16);
        if (p.t >= 1) {
          // Enter reservoir
          p.phase = "reservoir";
          p.drifting = true;
          p.rx = resX + Math.random() * resW;
          p.ry = resY + Math.random() * resH;
          p.x = p.rx;
          p.y = p.ry;
        } else {
          // Interpolate along a bezier from node to reservoir
          const sx = node.x + node.w / 2;
          const sy = node.y;
          const ex = resX + resW * 0.3;
          const ey = resY + (p.targetNode / (SERVICE_LABOR.length - 1)) * resH;
          const cpx = (sx + ex) / 2 + 20;
          const cpy = (sy + ey) / 2;
          const t = p.t;
          const mt = 1 - t;
          p.x = mt * mt * sx + 2 * mt * t * cpx + t * t * ex;
          p.y = mt * mt * sy + 2 * mt * t * cpy + t * t * ey;
        }
      } else {
        // Reservoir drift
        p.rx += p.rvx * (dt / 16);
        p.ry += p.rvy * (dt / 16);
        // Bounce inside reservoir
        if (p.rx < resX) { p.rx = resX; p.rvx *= -1; }
        if (p.rx > resX + resW) { p.rx = resX + resW; p.rvx *= -1; }
        if (p.ry < resY) { p.ry = resY; p.rvy *= -1; }
        if (p.ry > resY + resH) { p.ry = resY + resH; p.rvy *= -1; }
        p.x = p.rx;
        p.y = p.ry;

        // Slowly fade out to keep particle count manageable
        p.alpha -= 0.0003 * (dt / 16);
        if (p.alpha <= 0.02) dead.push(idx);
      }
    });
    // Remove dead particles (reverse)
    for (let i = dead.length - 1; i >= 0; i--) {
      particlesRef.current.splice(dead[i], 1);
    }
    // Cap total
    if (particlesRef.current.length > 600) {
      particlesRef.current.splice(0, particlesRef.current.length - 600);
    }

    /* ─── Draw source zone ─── */
    const srcGrad = ctx.createLinearGradient(srcX, H * 0.1, srcX + srcW, H * 0.9);
    srcGrad.addColorStop(0, "rgba(79,147,245,0.06)");
    srcGrad.addColorStop(1, "rgba(54,210,224,0.03)");
    ctx.fillStyle = srcGrad;
    ctx.fillRect(srcX - 4, H * 0.08, srcW + 8, H * 0.84);

    ctx.save();
    ctx.font = `9px JetBrains Mono, monospace`;
    ctx.fillStyle = "rgba(174,185,210,0.45)";
    ctx.textAlign = "center";
    ctx.fillText(lang === "en" ? "WORKERS" : "劳动者", srcX + srcW / 2, H * 0.96);
    ctx.restore();

    /* ─── Draw flow paths (faint bezier arcs) ─── */
    SERVICE_LABOR.forEach((labor, i) => {
      const node = nodes[i];
      const isInvisible = !labor.visible;
      if (isInvisible && !showInv) return;

      const sx = node.x + node.w / 2;
      const sy = node.y;
      const ex = resX + resW * 0.3;
      const ey = resY + (i / (SERVICE_LABOR.length - 1)) * resH;
      const cpx = (sx + ex) / 2 + 20;
      const cpy = (sy + ey) / 2;

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      const pathAlpha = isInvisible ? 0.08 : 0.14;
      ctx.strokeStyle = hexToRgba(labor.accent, pathAlpha);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    /* ─── Draw node boxes ─── */
    SERVICE_LABOR.forEach((labor, i) => {
      const node = nodes[i];
      const isInvisible = !labor.visible;
      const isHov = hoveredRef.current === labor.key;

      const dimAlpha = isInvisible && !showInv ? 0.18 : 1;
      const borderAlpha = isHov ? 0.9 : (isInvisible && !showInv ? 0.18 : 0.55);

      // Box
      ctx.save();
      ctx.globalAlpha = dimAlpha;
      ctx.beginPath();
      ctx.roundRect(
        node.x - node.w / 2,
        node.y - node.h / 2,
        node.w,
        node.h,
        5
      );
      ctx.fillStyle = `rgba(15,22,38,0.82)`;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(labor.accent, borderAlpha);
      ctx.lineWidth = isHov ? 1.5 : 0.9;
      // Invisible labor: dashed border when hidden
      if (isInvisible && !showInv) {
        ctx.setLineDash([4, 4]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Color strip on left
      ctx.fillStyle = hexToRgba(labor.accent, isInvisible && !showInv ? 0.2 : 0.7);
      ctx.beginPath();
      ctx.roundRect(node.x - node.w / 2, node.y - node.h / 2, 4, node.h, [5, 0, 0, 5]);
      ctx.fill();

      // Label
      ctx.font = `${node.h > 30 ? 11 : 10}px Bricolage Grotesque, system-ui, sans-serif`;
      ctx.fillStyle = isInvisible && !showInv
        ? "rgba(107,122,153,0.5)"
        : hexToRgba(labor.accent, 0.9);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(t(labor.name, lang), node.x - node.w / 2 + 12, node.y);

      // "INVISIBLE" marker
      if (isInvisible) {
        const markerText = lang === "en" ? "UNSEEN" : "隐形";
        ctx.font = `8px JetBrains Mono, monospace`;
        ctx.fillStyle = showInv
          ? hexToRgba(labor.accent, 0.6)
          : "rgba(107,122,153,0.4)";
        ctx.textAlign = "right";
        ctx.fillText(markerText, node.x + node.w / 2 - 6, node.y);
      }

      ctx.restore();
    });

    /* ─── Particles ─── */
    particlesRef.current.forEach((p) => {
      if (p.alpha < 0.02) return;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(p.color, p.alpha);
      ctx.fill();
    });

    /* ─── Reservoir ─── */
    // Background
    const resGrad = ctx.createLinearGradient(resX, resY, resX + resW, resY + resH);
    resGrad.addColorStop(0, "rgba(15,22,38,0.6)");
    resGrad.addColorStop(1, "rgba(10,15,28,0.8)");
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(resX, resY, resW, resH, 8);
    ctx.fillStyle = resGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(79,147,245,0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Reservoir label
    ctx.save();
    ctx.font = `9px JetBrains Mono, monospace`;
    ctx.fillStyle = "rgba(174,185,210,0.55)";
    ctx.textAlign = "center";
    const resLabel = lang === "en" ? "COLLECTIVE\nCAPACITY" : "集体\n能力";
    const resLines = resLabel.split("\n");
    resLines.forEach((line, li) => {
      ctx.fillText(line, resX + resW / 2, resY + 14 + li * 12);
    });
    ctx.restore();

    rafRef.current = requestAnimationFrame(draw);
  }

  /* ─── resize / setup ─── */
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(dpr, dpr);
    canvasSizeRef.current = { w: W, h: H };
    // Reset particles on resize
    particlesRef.current = [];
    spawnAccRef.current = SERVICE_LABOR.map(() => 0);
  }, []);

  useEffect(() => {
    setupCanvas();
    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(draw);

    const canvas = canvasRef.current;
    const ro = new ResizeObserver(setupCanvas);
    if (canvas) ro.observe(canvas);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupCanvas]);

  /* ─── hover detection ─── */
  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width / (window.devicePixelRatio || 1));
    const my = (e.clientY - rect.top) * (canvas.height / rect.height / (window.devicePixelRatio || 1));
    const { w: W, h: H } = canvasSizeRef.current;
    const { nodes } = getLayout(W, H);

    let found: string | null = null;
    SERVICE_LABOR.forEach((labor, i) => {
      const node = nodes[i];
      if (
        mx >= node.x - node.w / 2 &&
        mx <= node.x + node.w / 2 &&
        my >= node.y - node.h / 2 &&
        my <= node.y + node.h / 2
      ) {
        found = labor.key;
      }
    });
    setHovered(found);
  }

  function handleMouseLeave() {
    setHovered(null);
  }

  const hoveredLabor = SERVICE_LABOR.find((l) => l.key === hovered);

  return (
    <div className="w-full space-y-4">
      {/* Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="label-mono text-[0.65rem] azure-text">
          {lang === "en" ? "LABOR FLOW & ACCUMULATION" : "劳动流动与累积"}
        </p>
        <button
          onClick={() => setShowInvisible((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all duration-300"
          style={{
            borderColor: showInvisible ? "#f0bd5c66" : "rgba(46,64,97,0.6)",
            background: showInvisible ? "rgba(240,189,92,0.08)" : "transparent",
            color: showInvisible ? "#f0bd5c" : "rgba(174,185,210,0.6)",
          }}
        >
          <span
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{ background: showInvisible ? "#f0bd5c" : "rgba(107,122,153,0.5)" }}
          />
          {lang === "en" ? "Show invisible labor" : "显示隐形劳动"}
        </button>
      </div>

      {/* Canvas */}
      <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/10", minHeight: 320 }}>
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ display: "block" }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-label={lang === "en" ? "Labor flow visualization" : "劳动流动可视化"}
        />
      </div>

      {/* Hovered tooltip */}
      <div
        className="holo rounded-xl p-4 transition-all duration-200 min-h-[64px]"
        style={{
          borderColor: hoveredLabor ? `${hoveredLabor.accent}44` : "rgba(46,64,97,0.3)",
          opacity: hoveredLabor ? 1 : 0.5,
        }}
      >
        {hoveredLabor ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: hoveredLabor.accent }}
              />
              <span
                className="text-sm font-semibold display"
                style={{ color: hoveredLabor.accent }}
              >
                <T v={hoveredLabor.name} />
              </span>
              {!hoveredLabor.visible && (
                <span className="label-mono text-[0.6rem] text-amber-400 border border-amber-400/30 rounded px-1.5 py-0.5">
                  {lang === "en" ? "INVISIBLE" : "隐形"}
                </span>
              )}
            </div>
            <p className="text-ghost-200 text-xs leading-relaxed pl-4">
              <T v={hoveredLabor.builds} />
            </p>
          </div>
        ) : (
          <p className="text-ghost-500 text-xs">
            {lang === "en"
              ? "Hover a labor category to see what it builds."
              : "悬停在某一劳动类别上，查看它建造了什么。"}
          </p>
        )}
      </div>

      {/* Legend grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SERVICE_LABOR.map((labor) => {
          const isInvisible = !labor.visible;
          const dimmed = isInvisible && !showInvisible;
          return (
            <div
              key={labor.key}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-300"
              style={{
                borderColor: dimmed ? "rgba(46,64,97,0.3)" : `${labor.accent}33`,
                background: dimmed ? "transparent" : `${labor.accent}0a`,
                opacity: dimmed ? 0.45 : 1,
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: labor.accent, opacity: dimmed ? 0.4 : 1 }}
              />
              <span
                className="text-xs truncate"
                style={{ color: dimmed ? "rgba(107,122,153,0.6)" : "rgba(212,217,234,0.85)" }}
              >
                <T v={labor.name} />
              </span>
              {isInvisible && (
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 ml-auto"
                  style={{
                    background: showInvisible ? labor.accent : "rgba(107,122,153,0.4)",
                    border: `1px dashed ${labor.accent}88`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Invisible labor callout */}
      <div
        className="rounded-xl px-4 py-3 border transition-all duration-300"
        style={{
          borderColor: showInvisible ? "rgba(240,189,92,0.3)" : "rgba(46,64,97,0.25)",
          background: showInvisible ? "rgba(240,189,92,0.05)" : "transparent",
        }}
      >
        <p className="text-ghost-400 text-xs leading-relaxed">
          {lang === "en"
            ? <>
                <span className="text-amber-400">
                  {SERVICE_LABOR.filter((l) => !l.visible).map((l) => t(l.name, "en")).join(", ")}
                </span>
                {" — invisible by design. Noticed only in their absence, rewarded accordingly."}
              </>
            : <>
                <span className="text-amber-400">
                  {SERVICE_LABOR.filter((l) => !l.visible).map((l) => t(l.name, "zh")).join("、")}
                </span>
                {"——被设计为隐形。只在其缺席时才被注意到，并被相应地酬报。"}
              </>
          }
        </p>
      </div>
    </div>
  );
}
