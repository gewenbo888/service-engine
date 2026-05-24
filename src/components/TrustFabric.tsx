"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { TRUST_REGIMES, TRUST_FORCES, TrustRegime, TrustForce } from "./content";

/* ─── network simulation ────────────────────────────────────────
   Nodes are citizens / institutions arranged in a ring + center grid.
   Edges (trust bonds) exist between neighbors; density and brightness
   scale with trust level. Low trust → sparse, dimmed, fragmented.    */

type NetNode = {
  x: number; y: number;
  vx: number; vy: number;
  baseX: number; baseY: number;
  group: number; // 0-3 clusters
};

function buildNodes(count: number, W: number, H: number): NetNode[] {
  const nodes: NetNode[] = [];
  // 4 rough clusters
  const clusterCenters = [
    { x: W * 0.28, y: H * 0.3 },
    { x: W * 0.72, y: H * 0.3 },
    { x: W * 0.28, y: H * 0.72 },
    { x: W * 0.72, y: H * 0.72 },
  ];
  for (let i = 0; i < count; i++) {
    const g = i % 4;
    const cx = clusterCenters[g].x + (Math.random() - 0.5) * W * 0.38;
    const cy = clusterCenters[g].y + (Math.random() - 0.5) * H * 0.38;
    nodes.push({
      x: cx, y: cy,
      vx: 0, vy: 0,
      baseX: cx, baseY: cy,
      group: g,
    });
  }
  return nodes;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16),
  ];
}

/* ─── main component ─────────────────────────────────────────── */
export default function TrustFabric() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const nodesRef = useRef<NetNode[]>([]);
  const sizeRef = useRef({ w: 600, h: 340 });
  const timeRef = useRef(0);

  // trust state (internal, animated)
  const trustRef = useRef(0.62);
  const transRef = useRef(0.6);
  const fairRef = useRef(0.6);
  const targetTrustRef = useRef(0.62);
  const targetTransRef = useRef(0.6);
  const targetFairRef = useRef(0.6);

  const [displayTrust, setDisplayTrust] = useState(0.62);
  const [selectedRegime, setSelectedRegime] = useState<TrustRegime>(TRUST_REGIMES[1]);
  const [forceEffects, setForceEffects] = useState<Record<string, number>>({}); // key→flash

  function applyRegime(r: TrustRegime) {
    setSelectedRegime(r);
    targetTrustRef.current = r.trust;
    targetTransRef.current = r.transparency;
    targetFairRef.current = r.fairness;
  }

  function applyForce(f: TrustForce) {
    const delta = f.good ? 0.12 : -0.13;
    targetTrustRef.current = Math.max(0.05, Math.min(0.99, targetTrustRef.current + delta));
    targetTransRef.current = Math.max(0.05, Math.min(0.99, targetTransRef.current + delta * 0.7));
    targetFairRef.current = Math.max(0.05, Math.min(0.99, targetFairRef.current + delta * 0.8));
    setForceEffects((prev) => ({ ...prev, [f.key]: Date.now() }));
  }

  // easing for trust values
  useEffect(() => {
    const interval = setInterval(() => {
      const ease = 0.06;
      trustRef.current += (targetTrustRef.current - trustRef.current) * ease;
      transRef.current += (targetTransRef.current - transRef.current) * ease;
      fairRef.current += (targetFairRef.current - fairRef.current) * ease;
      setDisplayTrust(trustRef.current);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  // init nodes
  useEffect(() => {
    const { w, h } = sizeRef.current;
    nodesRef.current = buildNodes(40, w, h);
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

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const trust = trustRef.current;
    const fairness = fairRef.current;

    /* ── physics-lite: nodes drift toward base when trust is high;
       scatter toward cluster edges when trust is low ── */
    const scatter = 1 - trust; // 0=cohesive, 1=fragmented
    for (const node of nodesRef.current) {
      // gentle drift
      const drift = 0.003;
      node.vx += (node.baseX - node.x) * 0.012;
      node.vy += (node.baseY - node.y) * 0.012;

      // low-trust repulsion from cluster center
      const clusterCenterX = w * [0.28, 0.72, 0.28, 0.72][node.group];
      const clusterCenterY = h * [0.3, 0.3, 0.72, 0.72][node.group];
      const dx = node.x - clusterCenterX;
      const dy = node.y - clusterCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
      node.vx += (dx / dist) * scatter * 0.25;
      node.vy += (dy / dist) * scatter * 0.25;

      // noise
      node.vx += (Math.random() - 0.5) * drift;
      node.vy += (Math.random() - 0.5) * drift;

      // friction
      node.vx *= 0.88;
      node.vy *= 0.88;

      node.x += node.vx;
      node.y += node.vy;

      // clamp
      node.x = Math.max(10, Math.min(w - 10, node.x));
      node.y = Math.max(10, Math.min(h - 10, node.y));
    }

    /* ── edges: draw bonds between nearby nodes ── */
    const nodes = nodesRef.current;
    const maxEdgeDist = trust * 200 + 30; // high trust = connect further
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxEdgeDist) continue;

        const proximity = 1 - dist / maxEdgeDist;

        // cross-cluster edges only appear in high-trust
        const sameGroup = nodes[i].group === nodes[j].group;
        if (!sameGroup && trust < 0.4) continue;

        // edge color: teal for high trust, amber/dim for low
        let edgeColor: string;
        if (trust > 0.65) {
          edgeColor = `rgba(54,210,224,${proximity * trust * 0.55})`;
        } else if (trust > 0.38) {
          edgeColor = `rgba(79,147,245,${proximity * trust * 0.45})`;
        } else {
          edgeColor = `rgba(107,122,153,${proximity * 0.25})`;
        }

        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.strokeStyle = edgeColor;
        ctx.lineWidth = trust > 0.65 ? 1.2 : 0.7;
        ctx.stroke();
      }
    }

    /* ── nodes ── */
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const pulse = 0.8 + 0.2 * Math.sin(time * 0.05 + i * 0.7);

      let r: number, g: number, b: number;
      let alpha: number;
      if (trust > 0.65) {
        [r, g, b] = [54, 210, 224]; // teal
        alpha = 0.7 + 0.2 * trust;
      } else if (trust > 0.38) {
        [r, g, b] = [79, 147, 245]; // azure
        alpha = 0.45 + 0.2 * trust;
      } else {
        [r, g, b] = [107, 122, 153]; // silver/dim
        alpha = 0.2 + 0.15 * trust;
      }

      // institution nodes (every 5th) are slightly larger
      const isInstitution = i % 5 === 0;
      const radius = isInstitution ? 4.5 : 2.8;

      // glow for high trust
      if (trust > 0.5) {
        const glowGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius + 8);
        glowGrad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.35 * pulse})`);
        glowGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 8, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.fill();
    }

    /* ── low-trust: draw isolation indicators (red X marks on isolated nodes) ── */
    if (trust < 0.35) {
      for (let i = 0; i < nodes.length; i += 6) {
        const node = nodes[i];
        const isolation = (0.35 - trust) / 0.35;
        ctx.strokeStyle = `rgba(200,80,60,${isolation * 0.6})`;
        ctx.lineWidth = 1;
        const s = 5 * isolation;
        ctx.beginPath();
        ctx.moveTo(node.x - s, node.y - s);
        ctx.lineTo(node.x + s, node.y + s);
        ctx.moveTo(node.x + s, node.y - s);
        ctx.lineTo(node.x - s, node.y + s);
        ctx.stroke();
      }
    }

    /* ── trust level indicator overlay (bottom bar) ── */
    const barH = 3;
    const barY = h - barH - 4;
    ctx.fillStyle = "rgba(15,22,38,0.6)";
    ctx.fillRect(20, barY, w - 40, barH);
    const trustColor =
      trust > 0.65
        ? `rgba(54,210,224,0.85)`
        : trust > 0.38
        ? `rgba(79,147,245,0.8)`
        : `rgba(200,80,60,0.75)`;
    ctx.fillStyle = trustColor;
    ctx.fillRect(20, barY, (w - 40) * trust, barH);

    // label
    ctx.font = `7px monospace`;
    ctx.fillStyle = "rgba(94,109,141,0.55)";
    ctx.textAlign = "left";
    ctx.fillText(t({ en: "trust level", zh: "信任水平" }, lang), 20, barY - 3);
    ctx.textAlign = "right";
    ctx.fillText(`${Math.round(trust * 100)}%`, w - 20, barY - 3);

    ctx.restore();
    rafRef.current = requestAnimationFrame(drawFrame);
  }, [lang]);

  // resize
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const el = containerRef.current;
      const canvas = canvasRef.current;
      if (!el || !canvas) return;
      const w = el.clientWidth;
      const h = Math.round(w * 0.52);
      sizeRef.current = { w, h };
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      nodesRef.current = buildNodes(40, w, h);
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // animation loop
  useEffect(() => {
    rafRef.current = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawFrame]);

  // derived readouts
  const cooperation = Math.round(displayTrust * 100);
  const txCost = Math.round((1 - displayTrust) * 95 + 5);
  const stability =
    displayTrust > 0.65 ? "high" : displayTrust > 0.38 ? "moderate" : "fragile";

  const stabilityLabel = {
    high:     { en: "Stable", zh: "稳定" },
    moderate: { en: "Moderate", zh: "一般" },
    fragile:  { en: "Fragile", zh: "脆弱" },
  }[stability];

  const stabilityColor = {
    high: "#36d2e0",
    moderate: "#4f93f5",
    fragile: "#e05050",
  }[stability];

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label-mono">
            <T v={{ en: "Trust as civilization's invisible glue", zh: "信任：文明隐形的胶" }} />
          </div>
          <p className="mt-0.5 font-mono text-[0.62rem] text-ghost-500">
            <T v={{
              en: "Select a regime preset or push a force. Watch the network knit together or fray.",
              zh: "选择一种信任体制，或施加一种力量。观察网络如何编织、或瓦解。",
            }} />
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        {/* ── canvas ── */}
        <div className="relative min-w-0 flex-1" ref={containerRef}>
          <div className="holo relative overflow-hidden rounded-xl p-2">
            <canvas ref={canvasRef} className="block w-full rounded-lg" />
            <div className="pointer-events-none absolute left-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-azure-400/40">
              <T v={{ en: "Trust network", zh: "信任网络" }} />
            </div>
            <div
              className="pointer-events-none absolute right-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em]"
              style={{ color: stabilityColor }}
            >
              <T v={stabilityLabel} />
            </div>
          </div>
        </div>

        {/* ── side panel ── */}
        <div className="flex w-full flex-col gap-4 lg:w-56">
          {/* regime presets */}
          <div>
            <div className="label-mono mb-2 text-[0.58rem]">
              <T v={{ en: "Regime presets", zh: "信任体制" }} />
            </div>
            <div className="space-y-1.5">
              {TRUST_REGIMES.map((r) => {
                const isSel = selectedRegime.key === r.key;
                return (
                  <button
                    key={r.key}
                    onClick={() => applyRegime(r)}
                    className={[
                      "w-full rounded-lg border px-3 py-2 text-left transition-all",
                      isSel
                        ? "border-opacity-60"
                        : "border-ink-600/60 bg-ink-800/50 hover:border-opacity-30",
                    ].join(" ")}
                    style={
                      isSel
                        ? {
                            borderColor: `${r.accent}55`,
                            background: `${r.accent}18`,
                          }
                        : {}
                    }
                  >
                    <div
                      className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.1em]"
                      style={{ color: isSel ? r.accent : undefined }}
                    >
                      <T v={r.name} />
                    </div>
                    <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-ink-700">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${r.trust * 100}%`, background: r.accent, opacity: 0.7 }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* derived readouts */}
          <div className="space-y-2">
            {[
              {
                label: { en: "Cooperation", zh: "协作水平" },
                val: `${cooperation}%`,
                color: cooperation > 65 ? "#36d2e0" : cooperation > 38 ? "#4f93f5" : "#e05050",
              },
              {
                label: { en: "Transaction cost", zh: "交易成本" },
                val: `${txCost}%`,
                color: txCost < 35 ? "#36d2e0" : txCost < 62 ? "#f0bd5c" : "#e05050",
              },
              {
                label: { en: "Stability", zh: "稳定性" },
                val: lang === "zh" ? t(stabilityLabel, "zh") : t(stabilityLabel, "en"),
                color: stabilityColor,
              },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-ink-800/60 px-3 py-2">
                <div className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ghost-500">
                  <T v={item.label} />
                </div>
                <div
                  className="font-mono text-sm font-bold"
                  style={{ color: item.color }}
                >
                  {item.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── trust forces ── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* builders */}
        <div>
          <div className="label-mono mb-2 text-[0.58rem] teal-text">
            <T v={{ en: "Forces that build trust", zh: "建立信任的力量" }} />
          </div>
          <div className="space-y-2">
            {TRUST_FORCES.filter((f) => f.good).map((f) => {
              const recent = forceEffects[f.key] && Date.now() - forceEffects[f.key] < 1500;
              return (
                <button
                  key={f.key}
                  onClick={() => applyForce(f)}
                  className={[
                    "group w-full rounded-lg border p-3 text-left transition-all",
                    recent
                      ? "border-teal-400/50 bg-teal-900/20"
                      : "border-teal-500/20 bg-ink-800/50 hover:border-teal-400/35 hover:bg-teal-900/15",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-teal-400/80">+</span>
                    <div className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-teal-300">
                      <T v={f.name} />
                    </div>
                    {recent && (
                      <span className="font-mono text-[0.52rem] text-teal-400 animate-pulse">↑</span>
                    )}
                  </div>
                  <p className="mt-1 text-[0.68rem] leading-relaxed text-ghost-400">
                    <T v={f.effect} />
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* corroding forces */}
        <div>
          <div className="label-mono mb-2 text-[0.58rem] amber-text">
            <T v={{ en: "Forces that corrode trust", zh: "腐蚀信任的力量" }} />
          </div>
          <div className="space-y-2">
            {TRUST_FORCES.filter((f) => !f.good).map((f) => {
              const recent = forceEffects[f.key] && Date.now() - forceEffects[f.key] < 1500;
              return (
                <button
                  key={f.key}
                  onClick={() => applyForce(f)}
                  className={[
                    "group w-full rounded-lg border p-3 text-left transition-all",
                    recent
                      ? "border-red-500/45 bg-red-900/20"
                      : "border-amber-500/20 bg-ink-800/50 hover:border-amber-400/35 hover:bg-amber-900/12",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-amber-500/80">−</span>
                    <div className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-amber-400">
                      <T v={f.name} />
                    </div>
                    {recent && (
                      <span className="font-mono text-[0.52rem] text-red-400 animate-pulse">↓</span>
                    )}
                  </div>
                  <p className="mt-1 text-[0.68rem] leading-relaxed text-ghost-400">
                    <T v={f.effect} />
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* regime description */}
      <div
        className="rounded-xl border p-4 transition-all duration-500"
        style={{
          borderColor: `${selectedRegime.accent}35`,
          background: `${selectedRegime.accent}10`,
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1">
            <div
              className="font-mono text-[0.6rem] uppercase tracking-[0.15em]"
              style={{ color: selectedRegime.accent }}
            >
              <T v={{ en: "Current regime", zh: "当前体制" }} />
            </div>
            <div className="display mt-1 text-xl text-ghost-50">
              <T v={selectedRegime.name} />
            </div>
            <p className="mt-2 max-w-xl text-[0.8rem] leading-relaxed text-ghost-300">
              <T v={selectedRegime.desc} />
            </p>
          </div>

          {/* three bars: trust/transparency/fairness */}
          <div className="w-36 space-y-2">
            {[
              { label: { en: "Trust", zh: "信任" }, val: selectedRegime.trust },
              { label: { en: "Transparency", zh: "透明" }, val: selectedRegime.transparency },
              { label: { en: "Fairness", zh: "公正" }, val: selectedRegime.fairness },
            ].map((m) => (
              <div key={m.label.en}>
                <div className="flex justify-between font-mono text-[0.55rem] uppercase tracking-[0.1em] text-ghost-500">
                  <T v={m.label} />
                  <span style={{ color: selectedRegime.accent }}>{Math.round(m.val * 100)}%</span>
                </div>
                <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-ink-700">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${m.val * 100}%`, background: selectedRegime.accent, opacity: 0.75 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* cost-of-low-trust note */}
      <div className="rounded-xl border border-silver-600/20 bg-ink-900/50 p-4">
        <div className="label-mono text-[0.58rem] silver-text">
          <T v={{ en: "The cost of low trust", zh: "低信任的代价" }} />
        </div>
        <p className="mt-2 text-[0.75rem] leading-relaxed text-ghost-400">
          <T v={{
            en: "Where trust collapses, every transaction must be guarded, verified, and enforced. The cost of that guarding, multiplied across a whole economy, is staggering — this is why high-trust societies tend to be rich and low-trust ones poor, almost regardless of their formal laws.",
            zh: "信任坍塌之处，每一桩交易都须被看守、核验与强制执行。那看守的成本，在整个经济中相乘，是骇人听闻的——这正是为何高信任的社会往往富裕，低信任的往往贫穷，几乎与其成文法律无关。",
          }} />
        </p>
      </div>
    </div>
  );
}
