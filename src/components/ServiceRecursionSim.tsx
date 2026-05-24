"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { RECURSION_LAYERS } from "./content";

const TOTAL = RECURSION_LAYERS.length;
const TWO_PI = Math.PI * 2;

export default function ServiceRecursionSim() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [activeLayer, setActiveLayer] = useState(0);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState<Set<number>>(new Set([0]));

  // Animation state
  const activeLayerRef = useRef(0);
  const runningRef = useRef(false);
  const completedRef = useRef<Set<number>>(new Set([0]));
  const langRef = useRef(lang);

  // Engine animation refs
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef(0);           // 0–1: current layer ring expand phase
  const pulseRef = useRef(0);           // global slow pulse
  const stepTimerRef = useRef(0);       // how long we've dwelt on this layer
  const dimensionsRef = useRef({ w: 600, h: 500 });

  // Sync refs
  activeLayerRef.current = activeLayer;
  runningRef.current = running;
  completedRef.current = completed;
  langRef.current = lang;

  /* ── Drawing ─────────────────────────────────────────────── */

  const draw = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const { w, h } = dimensionsRef.current;
    ctx.clearRect(0, 0, w * dpr, h * dpr);
    ctx.save();
    ctx.scale(dpr, dpr);

    const cx = w / 2;
    const cy = h * 0.50;
    const maxR = Math.min(w, h) * 0.41;
    const curActive = activeLayerRef.current;
    const curCompleted = completedRef.current;
    const curLang = langRef.current;
    const pulse = pulseRef.current;

    // Very faint grid dots for "control room" feel
    ctx.save();
    ctx.fillStyle = "rgba(46,64,97,0.25)";
    const gridStep = 28;
    for (let gx = gridStep / 2; gx < w; gx += gridStep) {
      for (let gy = gridStep / 2; gy < h; gy += gridStep) {
        ctx.beginPath();
        ctx.arc(gx, gy, 0.8, 0, TWO_PI);
        ctx.fill();
      }
    }
    ctx.restore();

    // Draw rings from outermost (largest) to innermost so active is on top
    for (let i = TOTAL - 1; i >= 0; i--) {
      const layer = RECURSION_LAYERS[i];
      const fraction = (i + 1) / TOTAL;
      const r = fraction * maxR;
      const isActive = i === curActive;
      const isDone = curCompleted.has(i);
      const isNew = isActive && phaseRef.current < 1;

      const alpha = isDone ? 0.85 : isActive ? 0.5 + 0.5 * phaseRef.current : 0.18;
      const lineW = isActive ? 2 : isDone ? 1.2 : 0.6;

      // Glow for active/done rings
      ctx.save();
      if (isActive || isDone) {
        ctx.shadowColor = layer.color;
        ctx.shadowBlur = isActive ? 18 + 8 * Math.sin(pulse * TWO_PI) : 6;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, isNew ? r * phaseRef.current : r, 0, TWO_PI);
      ctx.strokeStyle = layer.color + Math.round(alpha * 255).toString(16).padStart(2, "0");
      ctx.lineWidth = lineW;
      ctx.stroke();
      ctx.restore();

      // Filled ring area for completed layers (very faint)
      if (isDone && i > 0) {
        const innerR = (i / TOTAL) * maxR;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TWO_PI);
        ctx.arc(cx, cy, innerR, 0, TWO_PI, true);
        ctx.fillStyle = layer.color + "0a";
        ctx.fill();
        ctx.restore();
      }

      // Rotating tick marks on active ring
      if (isActive) {
        const tickCount = 12;
        const rotOffset = pulse * TWO_PI * 0.25;
        for (let t = 0; t < tickCount; t++) {
          const ta = (t / tickCount) * TWO_PI + rotOffset;
          const inner = r - 6;
          const outer = r + (t % 3 === 0 ? 9 : 5);
          ctx.save();
          ctx.strokeStyle = layer.color + "cc";
          ctx.lineWidth = t % 3 === 0 ? 1.5 : 0.8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ta) * inner, cy + Math.sin(ta) * inner);
          ctx.lineTo(cx + Math.cos(ta) * outer, cy + Math.sin(ta) * outer);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Layer index and name label at 3 o'clock position of each ring
      if (isDone || isActive) {
        const labelAngle = -0.12 + (i / TOTAL) * 0.3;
        const lx = cx + Math.cos(labelAngle) * r;
        const ly = cy + Math.sin(labelAngle) * r;
        ctx.save();
        ctx.font = isActive
          ? `600 11px 'JetBrains Mono', monospace`
          : `400 10px 'JetBrains Mono', monospace`;
        ctx.fillStyle = isActive ? layer.color : layer.color + "99";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const label = curLang === "zh" ? layer.name.zh : layer.name.en;
        ctx.fillText(`${(i + 1).toString().padStart(2, "0")} ${label}`, lx + 5, ly);
        ctx.restore();
      }
    }

    // Center node — pulsing core
    const coreR = 10 + 4 * Math.sin(pulse * TWO_PI);
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.5);
    const aLayer = RECURSION_LAYERS[curActive];
    grad.addColorStop(0, aLayer.color + "ff");
    grad.addColorStop(0.5, aLayer.color + "55");
    grad.addColorStop(1, aLayer.color + "00");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 2.5, 0, TWO_PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 0.7, 0, TWO_PI);
    ctx.fillStyle = "#f4f8ff";
    ctx.shadowColor = aLayer.color;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();

    // Emanating radial spokes from center to each completed ring (recursive "output" lines)
    if (curCompleted.size > 1) {
      const spokeCount = 6;
      for (let s = 0; s < spokeCount; s++) {
        const sa = (s / spokeCount) * TWO_PI + pulse * TWO_PI * 0.08;
        const maxCompleted = Math.max(...Array.from(curCompleted));
        const maxRingR = ((maxCompleted + 1) / TOTAL) * maxR;
        ctx.save();
        ctx.strokeStyle = RECURSION_LAYERS[maxCompleted].color + "22";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(sa) * maxRingR, cy + Math.sin(sa) * maxRingR);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }, []);

  /* ── Animation loop ───────────────────────────────────────── */

  const DWELL_FRAMES = 80; // frames to hold on a layer before auto-advancing
  const PHASE_SPEED = 0.04;
  const PULSE_SPEED = 0.004;

  const loop = useCallback((ts: number) => {
    pulseRef.current = (pulseRef.current + PULSE_SPEED) % 1;

    if (phaseRef.current < 1) {
      phaseRef.current = Math.min(1, phaseRef.current + PHASE_SPEED);
    }

    if (runningRef.current) {
      stepTimerRef.current += 1;
      if (stepTimerRef.current >= DWELL_FRAMES && phaseRef.current >= 1) {
        stepTimerRef.current = 0;
        const next = (activeLayerRef.current + 1) % TOTAL;
        phaseRef.current = next === 0 ? 0.05 : 0; // small head start on loop-back
        setActiveLayer(next);
        setCompleted(prev => {
          const s = new Set(prev);
          // if looping back, clear all except 0
          if (next === 0) {
            return new Set([0]);
          }
          s.add(next);
          return s;
        });
      }
    }

    draw(ts);
    rafRef.current = requestAnimationFrame(loop);
  }, [draw]);

  /* ── Resize ───────────────────────────────────────────────── */

  const resize = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = container.clientWidth;
    const h = Math.max(360, Math.min(520, w * 0.82));
    dimensionsRef.current = { w, h };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
  }, []);

  useEffect(() => {
    const obs = new ResizeObserver(resize);
    if (containerRef.current) obs.observe(containerRef.current);
    resize();
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      obs.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [resize, loop]);

  /* ── Step control ─────────────────────────────────────────── */

  function stepForward() {
    const next = (activeLayer + 1) % TOTAL;
    phaseRef.current = 0;
    stepTimerRef.current = 0;
    setActiveLayer(next);
    setCompleted(prev => {
      if (next === 0) return new Set([0]);
      const s = new Set(prev);
      s.add(next);
      return s;
    });
  }

  function stepBack() {
    if (activeLayer === 0) return;
    const prev = activeLayer - 1;
    phaseRef.current = 1;
    stepTimerRef.current = 0;
    setActiveLayer(prev);
    setCompleted(prevSet => {
      const s = new Set(prevSet);
      s.delete(activeLayer);
      return s;
    });
  }

  function reset() {
    setRunning(false);
    setActiveLayer(0);
    setCompleted(new Set([0]));
    phaseRef.current = 1;
    stepTimerRef.current = 0;
  }

  const layer = RECURSION_LAYERS[activeLayer];

  return (
    <div className="holo space-y-4">
      {/* Header */}
      <div>
        <h3 className="display text-lg azure-text">
          <T v={{ en: "Recursive Service Engine", zh: "递归服务引擎" }} />
        </h3>
        <p className="label-mono silver-text mt-1">
          <T v={{ en: "One move, every scale — distributed effort becomes standing capacity", zh: "同一个动作，每一种尺度——分散的努力，成为常设的能力" }} />
        </p>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="w-full">
        <canvas ref={canvasRef} className="w-full block" />
      </div>

      {/* Active layer info card */}
      <div
        className="rounded-xl border p-4 transition-all duration-500"
        style={{ borderColor: layer.color + "55", background: layer.color + "0c" }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mono text-sm font-bold"
            style={{ background: layer.color + "22", color: layer.color }}
          >
            {String(activeLayer + 1).padStart(2, "0")}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="label-mono text-sm" style={{ color: layer.color }}>
                <T v={layer.name} />
              </span>
              <span className="mono text-xs silver-text">
                <T v={layer.scale} />
              </span>
            </div>
            <p className="text-xs silver-text mt-2 leading-relaxed">
              <T v={layer.move} />
            </p>
          </div>
        </div>
      </div>

      {/* Layer progress row */}
      <div className="flex gap-1.5 flex-wrap">
        {RECURSION_LAYERS.map((l, i) => (
          <button
            key={l.k}
            onClick={() => {
              phaseRef.current = i <= activeLayer ? 1 : 0;
              stepTimerRef.current = 0;
              setActiveLayer(i);
              setCompleted(() => {
                const s = new Set<number>();
                for (let j = 0; j <= i; j++) s.add(j);
                return s;
              });
            }}
            title={lang === "zh" ? l.name.zh : l.name.en}
            className="w-6 h-6 rounded-full transition-all duration-200 border flex items-center justify-center mono text-[9px]"
            style={{
              borderColor: i <= activeLayer ? l.color + "99" : "#22304d",
              background: i === activeLayer ? l.color + "33" : i < activeLayer ? l.color + "15" : "transparent",
              color: i <= activeLayer ? l.color : "#3a4459",
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => setRunning(r => !r)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
            running
              ? "border-azure-500/50 bg-azure-500/15 azure-text"
              : "border-ink-600 text-ghost-300 hover:border-azure-500/40 hover:azure-text"
          }`}
        >
          <span className={`w-2 h-2 rounded-full inline-block ${running ? "pulse bg-azure-400" : "bg-ghost-500"}`} />
          {running
            ? <T v={{ en: "Pause", zh: "暂停" }} />
            : <T v={{ en: "Play", zh: "播放" }} />
          }
        </button>

        <button
          onClick={stepBack}
          disabled={activeLayer === 0}
          className="px-3 py-2 rounded-lg border border-ink-600 text-sm silver-text hover:border-silver-500/40 hover:text-ghost-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <T v={{ en: "← Back", zh: "← 上一层" }} />
        </button>

        <button
          onClick={stepForward}
          className="px-3 py-2 rounded-lg border border-ink-600 text-sm silver-text hover:border-azure-500/40 hover:azure-text transition"
        >
          <T v={{ en: "Step →", zh: "下一层 →" }} />
        </button>

        <button
          onClick={reset}
          className="px-3 py-2 rounded-lg border border-ink-600 text-xs silver-text hover:border-silver-400/30 transition"
        >
          <T v={{ en: "Reset", zh: "重置" }} />
        </button>
      </div>

      {/* Caption */}
      <p className="text-xs silver-text border-t border-ink-600 pt-3 leading-relaxed">
        <T v={{
          en: "Each ring is one civilizational layer. The same recursive move repeats: scattered individuals coordinate, build a system, and the system sustains the next larger scale. The engine loops — each iteration, the same logic, at greater reach.",
          zh: "每一个圆环，是文明的一层。同一个递归的动作，不断重复：分散的个体协调起来，建造一个系统，而那个系统，维系着下一个更大的尺度。这台引擎循环转动——每一次迭代，同一逻辑，更广的触及。",
        }} />
      </p>
    </div>
  );
}
