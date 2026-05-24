"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t, Bi } from "./lang";
import { INFRA_LAYERS, InfraLayer } from "./content";

/* ─── dependency graph ────────────────────────────────────────
   encoded as: layerKey → keys it depends on (needs to function)
   when a dependency is OFF, the dependent degrades                */
const DEPS: Record<string, string[]> = {
  water:     ["energy"],
  energy:    [],
  transport: ["energy"],
  food:      ["energy", "transport"],
  comms:     ["energy"],
  health:    ["energy", "water", "comms"],
  waste:     ["energy", "transport"],
  finance:   ["comms", "energy"],
};

/* cascade: returns a map of key→degradation (0=full, 1=totally failed) */
function computeDegradation(
  off: Set<string>
): Record<string, number> {
  const deg: Record<string, number> = {};
  for (const layer of INFRA_LAYERS) {
    const k = layer.key;
    if (off.has(k)) {
      deg[k] = 1.0;
    } else {
      const deps = DEPS[k] ?? [];
      const failedDeps = deps.filter((d) => off.has(d));
      const cascadeShare = deps.length > 0 ? failedDeps.length / deps.length : 0;
      // cascade adds up to 0.6 of degradation
      deg[k] = Math.min(0.92, cascadeShare * 0.6);
    }
  }
  return deg;
}

/* ─── city layout – node positions (cx,cy) in [0,1] space ────── */
type NodeDef = { key: string; cx: number; cy: number; label: Bi; short: string };
const NODES: NodeDef[] = [
  { key: "water",     cx: 0.18, cy: 0.22, label: { en: "Water", zh: "供水" },     short: "W" },
  { key: "energy",    cx: 0.50, cy: 0.15, label: { en: "Energy", zh: "电力" },    short: "E" },
  { key: "transport", cx: 0.78, cy: 0.28, label: { en: "Transport", zh: "交通" }, short: "T" },
  { key: "food",      cx: 0.85, cy: 0.60, label: { en: "Food", zh: "食物" },      short: "F" },
  { key: "comms",     cx: 0.62, cy: 0.82, label: { en: "Comms", zh: "通讯" },     short: "C" },
  { key: "health",    cx: 0.30, cy: 0.78, label: { en: "Health", zh: "医疗" },    short: "H" },
  { key: "waste",     cx: 0.12, cy: 0.58, label: { en: "Waste", zh: "废物" },     short: "W2" },
  { key: "finance",   cx: 0.50, cy: 0.50, label: { en: "Finance", zh: "金融" },   short: "P" },
];

/* ─── edges: service connections ─────────────────────────────── */
type EdgeDef = { from: string; to: string };
const EDGES: EdgeDef[] = [
  { from: "energy",    to: "water" },
  { from: "energy",    to: "transport" },
  { from: "energy",    to: "comms" },
  { from: "energy",    to: "health" },
  { from: "energy",    to: "waste" },
  { from: "energy",    to: "finance" },
  { from: "transport", to: "food" },
  { from: "transport", to: "waste" },
  { from: "comms",     to: "health" },
  { from: "comms",     to: "finance" },
  { from: "water",     to: "health" },
  { from: "food",      to: "comms" },
  { from: "health",    to: "waste" },
  { from: "finance",   to: "food" },
];

/* ─── colour lookup ──────────────────────────────────────────── */
const LAYER_ACCENT: Record<string, string> = Object.fromEntries(
  INFRA_LAYERS.map((l) => [l.key, l.accent])
);

/* ─── canvas draw ─────────────────────────────────────────────── */
type Packet = {
  edgeIdx: number;
  t: number;       // 0→1 along edge
  speed: number;
  key: string;     // source layer key
};

function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "");
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return [r, g, b];
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function InfrastructureGrid() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const packetsRef = useRef<Packet[]>([]);
  const [offLayers, setOffLayers] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const sizeRef = useRef({ w: 640, h: 420 });
  const degRef = useRef<Record<string, number>>({});
  const flashRef = useRef<Record<string, number>>({});
  const timeRef = useRef(0);

  // recompute degradation whenever layers toggle
  degRef.current = computeDegradation(offLayers);

  // civic function %
  const civicFunction = (() => {
    let total = 0;
    for (const l of INFRA_LAYERS) {
      const d = degRef.current[l.key] ?? 0;
      total += (1 - d) * (l.load / 100);
    }
    return Math.round((total / INFRA_LAYERS.length) * 100);
  })();

  // initialize packets
  useEffect(() => {
    packetsRef.current = EDGES.flatMap((e, i) =>
      Array.from({ length: 3 }, (_, j) => ({
        edgeIdx: i,
        t: (j / 3) + Math.random() * 0.25,
        speed: 0.0008 + Math.random() * 0.0006,
        key: e.from,
      }))
    );
  }, []);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = sizeRef.current;
    const dpr = window.devicePixelRatio || 1;
    timeRef.current += 1;
    const time = timeRef.current;

    ctx.clearRect(0, 0, w * dpr, h * dpr);
    ctx.save();
    ctx.scale(dpr, dpr);

    // coordinate helpers
    const nx = (cx: number) => cx * w;
    const ny = (cy: number) => cy * h;

    const deg = degRef.current;

    // update packets
    for (const pkt of packetsRef.current) {
      const edge = EDGES[pkt.edgeIdx];
      const srcDeg = deg[edge.from] ?? 0;
      const tgtDeg = deg[edge.to] ?? 0;
      const blockage = Math.max(srcDeg, tgtDeg);
      // speed drops as failure grows
      const effectiveSpeed = pkt.speed * (1 - blockage * 0.85);
      pkt.t += effectiveSpeed;
      if (pkt.t > 1) pkt.t -= 1;
    }

    // glow edges
    for (const edge of EDGES) {
      const fromNode = NODES.find((n) => n.key === edge.from)!;
      const toNode = NODES.find((n) => n.key === edge.to)!;
      const x1 = nx(fromNode.cx), y1 = ny(fromNode.cy);
      const x2 = nx(toNode.cx), y2 = ny(toNode.cy);

      const srcDeg = deg[edge.from] ?? 0;
      const tgtDeg = deg[edge.to] ?? 0;
      const edgeDeg = Math.max(srcDeg, tgtDeg);
      const alpha = lerp(0.22, 0.04, edgeDeg);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(79,147,245,${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // draw packets
    for (const pkt of packetsRef.current) {
      const edge = EDGES[pkt.edgeIdx];
      const fromNode = NODES.find((n) => n.key === edge.from)!;
      const toNode = NODES.find((n) => n.key === edge.to)!;
      const x = lerp(nx(fromNode.cx), nx(toNode.cx), pkt.t);
      const y = lerp(ny(fromNode.cy), ny(toNode.cy), pkt.t);

      const srcDeg = deg[pkt.key] ?? 0;
      const alpha = lerp(0.9, 0.1, srcDeg);
      const accent = LAYER_ACCENT[pkt.key] ?? "#4f93f5";
      const [r, g, b] = hexToRgb(accent);

      // flicker on high degradation
      const flickerAlpha =
        srcDeg > 0.4
          ? alpha * (0.4 + 0.6 * Math.abs(Math.sin(time * 0.15 + pkt.t * 10)))
          : alpha;

      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${flickerAlpha})`;
      ctx.fill();

      // glow
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 8);
      grad.addColorStop(0, `rgba(${r},${g},${b},${flickerAlpha * 0.6})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // draw nodes
    for (const node of NODES) {
      const layer = INFRA_LAYERS.find((l) => l.key === node.key)!;
      const d = deg[node.key] ?? 0;
      const isOff = offLayers.has(node.key);
      const isSel = selected === node.key || hovered === node.key;
      const accent = LAYER_ACCENT[node.key];
      const [r, g, b] = hexToRgb(accent);
      const x = nx(node.cx);
      const y = ny(node.cy);

      // flash effect on newly toggled off
      const fl = flashRef.current[node.key] ?? 0;
      if (fl > 0) flashRef.current[node.key] = Math.max(0, fl - 0.04);

      const baseRadius = 18;
      const radius = isSel ? baseRadius + 3 : baseRadius;

      // outer ring glow
      if (!isOff) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.04 + node.cx * 5);
        const glowAlpha = lerp(0.15, 0.06, d) * (isSel ? 2.5 : 1) + (fl * 0.3 * pulse);
        const glowGrad = ctx.createRadialGradient(x, y, radius, x, y, radius + 20);
        glowGrad.addColorStop(0, `rgba(${r},${g},${b},${glowAlpha})`);
        glowGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(x, y, radius + 20, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();
      }

      // node background
      const bgAlpha = isOff ? 0.06 : lerp(0.22, 0.07, d * 0.7);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isOff
        ? `rgba(60,30,30,0.45)`
        : `rgba(${r},${g},${b},${bgAlpha})`;
      ctx.fill();

      // node ring
      const ringAlpha = isOff ? 0.25 : lerp(0.85, 0.2, d);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = isOff
        ? `rgba(200,60,60,${ringAlpha})`
        : isSel
        ? `rgba(${r},${g},${b},1.0)`
        : `rgba(${r},${g},${b},${ringAlpha})`;
      ctx.lineWidth = isSel ? 2 : 1.2;
      ctx.stroke();

      // degradation arc overlay (red slice)
      if (d > 0.05 && !isOff) {
        ctx.beginPath();
        ctx.arc(x, y, radius - 2, -Math.PI / 2, -Math.PI / 2 + d * Math.PI * 2);
        ctx.strokeStyle = `rgba(200,80,60,${Math.min(0.7, d + 0.15)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // icon text
      const layerName = t(node.label, lang);
      const fontSize = 9;
      ctx.font = `500 ${fontSize}px "Space Grotesk", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isOff
        ? "rgba(200,80,60,0.65)"
        : `rgba(${r},${g},${b},${lerp(0.95, 0.35, d)})`;

      // show short tag inside node
      ctx.font = `bold 8px monospace`;
      ctx.fillText(node.short, x, y - 3);

      // load bar below node
      if (!isOff) {
        const barW = 24;
        const barH = 3;
        const bx = x - barW / 2;
        const by = y + radius + 4;
        ctx.fillStyle = "rgba(15,22,38,0.8)";
        ctx.fillRect(bx, by, barW, barH);
        const fill = (layer.load / 100) * (1 - d * 0.9);
        const fillAlpha = lerp(0.8, 0.3, d);
        ctx.fillStyle = `rgba(${r},${g},${b},${fillAlpha})`;
        ctx.fillRect(bx, by, barW * fill, barH);
      }

      // label below
      ctx.font = `500 8.5px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = isOff
        ? "rgba(200,80,60,0.6)"
        : `rgba(${r},${g},${b},${lerp(0.85, 0.3, d)})`;
      ctx.fillText(layerName, x, y + radius + 13);

      // "FAIL" marker
      if (isOff) {
        ctx.font = `bold 7px monospace`;
        ctx.fillStyle = "rgba(255,80,60,0.85)";
        ctx.fillText("FAIL", x, y + 5);
      }
    }

    ctx.restore();
    rafRef.current = requestAnimationFrame(drawFrame);
  }, [lang, selected, hovered]);

  // resize observer
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const el = containerRef.current;
      const canvas = canvasRef.current;
      if (!el || !canvas) return;
      const w = el.clientWidth;
      const h = Math.round(w * 0.6);
      sizeRef.current = { w, h };
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // animation loop
  useEffect(() => {
    rafRef.current = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawFrame]);

  function toggleLayer(key: string) {
    setOffLayers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        flashRef.current[key] = 1.0;
      }
      return next;
    });
    setSelected(key);
  }

  function restoreAll() {
    setOffLayers(new Set());
    setSelected(null);
  }

  const selLayer = selected ? INFRA_LAYERS.find((l) => l.key === selected) : null;
  const selOff = selected ? offLayers.has(selected) : false;

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label-mono">
            <T v={{ en: "Smart-city systems map", zh: "智慧城市系统地图" }} />
          </div>
          <p className="mt-0.5 font-mono text-[0.62rem] text-ghost-500">
            <T v={{ en: "Toggle a layer off to simulate failure and watch the cascade.", zh: "关闭一层以模拟失灵，并观察级联效应。" }} />
          </p>
        </div>

        {/* civic function meter */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-ghost-500">
              <T v={{ en: "Civic function", zh: "市政运转" }} />
            </div>
            <div
              className="font-mono text-2xl font-bold leading-none"
              style={{
                color:
                  civicFunction > 75
                    ? "#36d2e0"
                    : civicFunction > 45
                    ? "#f0bd5c"
                    : "#e05050",
              }}
            >
              {civicFunction}%
            </div>
          </div>
          <div className="h-12 w-4 overflow-hidden rounded-full bg-ink-700">
            <div
              className="w-full rounded-full transition-all duration-700"
              style={{
                height: `${civicFunction}%`,
                marginTop: `${100 - civicFunction}%`,
                background:
                  civicFunction > 75
                    ? "#36d2e0"
                    : civicFunction > 45
                    ? "#f0bd5c"
                    : "#e05050",
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        {/* ── canvas panel ── */}
        <div className="relative min-w-0 flex-1" ref={containerRef}>
          <div className="holo relative overflow-hidden rounded-xl p-2">
            <canvas ref={canvasRef} className="block w-full rounded-lg" />

            {/* corner labels */}
            <div className="pointer-events-none absolute left-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-azure-400/50">
              <T v={{ en: "Live network", zh: "实时网络" }} />
            </div>
            <div className="pointer-events-none absolute right-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-ghost-500/40">
              <T v={{ en: "Packets = active service flows", zh: "光点 = 活跃服务流" }} />
            </div>
          </div>
        </div>

        {/* ── layer toggles panel ── */}
        <div className="flex w-full flex-col gap-2 lg:w-56">
          {INFRA_LAYERS.map((layer) => {
            const isOff = offLayers.has(layer.key);
            const deg = degRef.current[layer.key] ?? 0;
            const isCascadeDegraded = !isOff && deg > 0.05;
            const isSel = selected === layer.key;
            return (
              <button
                key={layer.key}
                onMouseEnter={() => setHovered(layer.key)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => toggleLayer(layer.key)}
                className={[
                  "group relative flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-all duration-200",
                  isOff
                    ? "border-red-500/40 bg-red-900/20 hover:bg-red-900/30"
                    : isCascadeDegraded
                    ? "border-amber-500/30 bg-amber-900/10 hover:border-amber-400/50"
                    : isSel
                    ? "border-azure-400/50 bg-azure-500/10"
                    : "border-ink-600/60 bg-ink-800/60 hover:border-azure-400/30",
                ].join(" ")}
              >
                {/* color dot */}
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{
                    background: isOff ? "#e05050" : layer.accent,
                    opacity: isOff ? 0.6 : isCascadeDegraded ? 0.7 : 1,
                    boxShadow: isOff
                      ? "none"
                      : `0 0 6px 1px ${layer.accent}55`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`truncate font-mono text-[0.68rem] font-semibold uppercase tracking-[0.1em] ${
                      isOff
                        ? "text-red-400"
                        : isCascadeDegraded
                        ? "text-amber-400"
                        : "text-ghost-200"
                    }`}
                  >
                    <T v={layer.name} />
                  </div>
                  {/* load gauge */}
                  <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-ink-600">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: isOff
                          ? "0%"
                          : `${Math.round(layer.load * (1 - deg * 0.9))}%`,
                        background: isOff
                          ? "#e05050"
                          : isCascadeDegraded
                          ? "#f0bd5c"
                          : layer.accent,
                        opacity: 0.75,
                      }}
                    />
                  </div>
                </div>
                {/* on/off indicator */}
                <div
                  className={`flex-shrink-0 font-mono text-[0.52rem] uppercase ${
                    isOff ? "text-red-400" : "text-ghost-500"
                  }`}
                >
                  {isOff ? (
                    <T v={{ en: "OFF", zh: "关" }} />
                  ) : isCascadeDegraded ? (
                    <T v={{ en: "DEG", zh: "降" }} />
                  ) : (
                    <T v={{ en: "ON", zh: "开" }} />
                  )}
                </div>
              </button>
            );
          })}

          <button
            onClick={restoreAll}
            className="mt-1 rounded-lg border border-teal-500/30 bg-teal-900/10 px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-teal-400 transition hover:bg-teal-900/25 hover:border-teal-400/50"
          >
            <T v={{ en: "↺ Restore all", zh: "↺ 全部恢复" }} />
          </button>
        </div>
      </div>

      {/* ── detail panel: selected layer info ── */}
      {selLayer && (
        <div
          className="rounded-xl border p-5 transition-all duration-300"
          style={{
            borderColor: selOff ? "rgba(200,80,60,0.35)" : `${selLayer.accent}40`,
            background: selOff ? "rgba(80,20,20,0.35)" : "rgba(15,22,38,0.75)",
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1">
              <div
                className="font-mono text-[0.6rem] uppercase tracking-[0.2em]"
                style={{ color: selOff ? "#e05050" : selLayer.accent }}
              >
                {selOff ? (
                  <T v={{ en: "SYSTEM OFFLINE — CASCADE ACTIVE", zh: "系统离线 — 级联激活" }} />
                ) : (
                  <T v={{ en: "System role", zh: "系统职能" }} />
                )}
              </div>
              <div className="display mt-1 text-xl text-ghost-50">
                <T v={selLayer.name} />
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ghost-300">
                {selOff ? (
                  <span className="text-red-300">
                    <T v={selLayer.ifFails} />
                  </span>
                ) : (
                  <T v={selLayer.role} />
                )}
              </p>
            </div>

            <div className="text-right">
              <div className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ghost-500">
                <T v={{ en: "Operational load", zh: "运行负载" }} />
              </div>
              <div
                className="font-mono text-3xl font-bold leading-none"
                style={{ color: selOff ? "#e05050" : selLayer.accent }}
              >
                {selOff ? "0" : selLayer.load}%
              </div>
            </div>
          </div>

          {/* dependencies display */}
          {DEPS[selLayer.key] && DEPS[selLayer.key].length > 0 && (
            <div className="mt-4">
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.15em] text-ghost-500">
                <T v={{ en: "Depends on", zh: "依赖于" }} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEPS[selLayer.key].map((depKey) => {
                  const depLayer = INFRA_LAYERS.find((l) => l.key === depKey)!;
                  const depOff = offLayers.has(depKey);
                  return (
                    <span
                      key={depKey}
                      className="rounded px-2 py-0.5 font-mono text-[0.62rem] uppercase"
                      style={{
                        background: depOff ? "rgba(200,60,60,0.18)" : `${depLayer.accent}18`,
                        color: depOff ? "#e07070" : depLayer.accent,
                        border: `1px solid ${depOff ? "rgba(200,60,60,0.3)" : depLayer.accent + "40"}`,
                      }}
                    >
                      <T v={depLayer.name} />
                      {depOff && " ✕"}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* ifFails note when NOT off (as warning) */}
          {!selOff && (
            <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-900/10 p-3">
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-amber-400/70">
                <T v={{ en: "If this system fails", zh: "若此系统失灵" }} />
              </div>
              <p className="mt-1 text-[0.75rem] leading-relaxed text-amber-300/80">
                <T v={selLayer.ifFails} />
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── cascade summary when something is off ── */}
      {offLayers.size > 0 && (
        <div className="rounded-xl border border-red-500/25 bg-red-900/10 p-4">
          <div className="font-mono text-[0.62rem] uppercase tracking-[0.15em] text-red-400/80">
            <T v={{ en: "Cascade summary", zh: "级联摘要" }} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {INFRA_LAYERS.map((l) => {
              const d = degRef.current[l.key] ?? 0;
              const off = offLayers.has(l.key);
              if (!off && d < 0.05) return null;
              return (
                <div
                  key={l.key}
                  className="rounded-lg border p-2"
                  style={{
                    borderColor: off ? "rgba(200,60,60,0.35)" : `${l.accent}30`,
                    background: off ? "rgba(60,20,20,0.4)" : "rgba(15,22,38,0.6)",
                  }}
                >
                  <div
                    className="font-mono text-[0.58rem] uppercase tracking-[0.1em]"
                    style={{ color: off ? "#e05050" : l.accent }}
                  >
                    <T v={l.name} />
                  </div>
                  <div
                    className="mt-0.5 font-mono text-sm font-bold"
                    style={{ color: off ? "#e05050" : "#f0bd5c" }}
                  >
                    {off ? (
                      <T v={{ en: "OFFLINE", zh: "离线" }} />
                    ) : (
                      `−${Math.round(d * 100)}%`
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
