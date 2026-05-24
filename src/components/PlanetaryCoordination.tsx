"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { GOVERNANCE_SCALES, FUTURES } from "./content";

/* ── horizon order + display config ────────────────────────────── */
const HORIZON_ORDER = ["now", "emerging", "needed", "open"] as const;
type HorizonKey = typeof HORIZON_ORDER[number];

const HORIZON_META: Record<HorizonKey, { label: { en: string; zh: string }; color: string }> = {
  now:      { label: { en: "Now", zh: "当下" },    color: "#4f93f5" },
  emerging: { label: { en: "Emerging", zh: "新兴" }, color: "#36d2e0" },
  needed:   { label: { en: "Needed", zh: "亟需" },  color: "#f0bd5c" },
  open:     { label: { en: "Open", zh: "未决" },    color: "#a8f0f4" },
};

/** Normalise the horizon string from content to a key. */
function toHorizonKey(h: string): HorizonKey {
  const s = h.toLowerCase();
  if (s === "now" || s === "当下") return "now";
  if (s.startsWith("emerg") || s.startsWith("新兴")) return "emerging";
  if (s.startsWith("need") || s.startsWith("亟需")) return "needed";
  return "open";
}

/* ── concentric-rings globe canvas ─────────────────────────────── */
function ScaleLadderCanvas({
  activeIdx,
  scales,
  lang,
}: {
  activeIdx: number;
  scales: typeof GOVERNANCE_SCALES;
  lang: "en" | "zh";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tickRef   = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W   = canvas.offsetWidth;
    const H   = canvas.offsetHeight;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2 + 10;
    const maxR = Math.min(cx, cy) * 0.88;

    tickRef.current += 0.008;
    const t = tickRef.current;

    // faint orbital arcs behind everything
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const r = maxR * 0.3 + i * maxR * 0.28;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(46,64,97,${0.12 + i * 0.04})`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    ctx.restore();

    // planet glow at center
    const gCenter = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.18);
    gCenter.addColorStop(0, "rgba(79,147,245,0.22)");
    gCenter.addColorStop(1, "rgba(79,147,245,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = gCenter;
    ctx.fill();

    // draw each ring
    scales.forEach((scale, i) => {
      const fraction = (i + 1) / scales.length;
      const r = maxR * fraction;
      const isActive = i === activeIdx;
      const isPlanet = i === scales.length - 1;
      const isPast = i < activeIdx;
      const isFuture = i > activeIdx;

      // ring itself
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      if (isPlanet) {
        // dashed + faded for "mostly unbuilt"
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = isActive
          ? `${scale.accent}cc`
          : `${scale.accent}44`;
        ctx.lineWidth = isActive ? 1.8 : 1;
      } else if (isActive) {
        ctx.setLineDash([]);
        ctx.strokeStyle = scale.accent;
        ctx.lineWidth = 2.2;
      } else if (isPast) {
        ctx.setLineDash([]);
        ctx.strokeStyle = `${scale.accent}60`;
        ctx.lineWidth = 1;
      } else {
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = `${scale.accent}28`;
        ctx.lineWidth = 0.8;
      }
      if (isActive) {
        ctx.shadowColor = scale.accent;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // label on ring at top
      const angle = -Math.PI / 2 + (i * 0.18) - 0.05;
      const lx = cx + r * Math.cos(angle);
      const ly = cy + r * Math.sin(angle);

      ctx.font = `${isActive ? "600 " : ""}${isActive ? 11 : 9}px 'JetBrains Mono', monospace`;
      ctx.fillStyle = isActive ? scale.accent : `${scale.accent}70`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const label = lang === "zh" ? scale.name.zh : scale.name.en;
      ctx.fillText(label, lx, ly - 8);

      // reach label
      if (isActive) {
        ctx.font = `9px 'JetBrains Mono', monospace`;
        ctx.fillStyle = `${scale.accent}99`;
        const reachStr = lang === "zh" ? scale.reach.zh : scale.reach.en;
        ctx.fillText(reachStr, lx, ly + 5);
      }

      // small node on the ring that drifts slowly
      const nodeAngle = angle + Math.PI + t * (0.12 - i * 0.015);
      const nx = cx + r * Math.cos(nodeAngle);
      const ny = cy + r * Math.sin(nodeAngle);

      if (!isPlanet || isActive) {
        const gn = ctx.createRadialGradient(nx, ny, 0, nx, ny, isActive ? 7 : 4);
        const alpha = isActive ? "0.9" : isPast ? "0.45" : "0.2";
        gn.addColorStop(0, `${scale.accent}${isActive ? "cc" : "55"}`);
        gn.addColorStop(1, `${scale.accent}00`);
        ctx.beginPath();
        ctx.arc(nx, ny, isActive ? 7 : 4, 0, Math.PI * 2);
        ctx.fillStyle = gn;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(nx, ny, isActive ? 2.5 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `${scale.accent}${isActive ? "ee" : "66"}`;
        ctx.fill();
      }
    });

    // center dot
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8);
    cg.addColorStop(0, "rgba(79,147,245,0.9)");
    cg.addColorStop(1, "rgba(79,147,245,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#4f93f5";
    ctx.fill();

    rafRef.current = requestAnimationFrame(draw);
  }, [activeIdx, scales, lang]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  useEffect(() => {
    const ro = new ResizeObserver(() => {});
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    />
  );
}

/* ── main component ─────────────────────────────────────────────── */
export default function PlanetaryCoordination() {
  const { lang } = useLang();
  const [activeScale, setActiveScale] = useState(2);
  const [activeHorizon, setActiveHorizon] = useState<HorizonKey | "all">("all");

  const currentScale = GOVERNANCE_SCALES[activeScale];

  const filteredFutures = activeHorizon === "all"
    ? FUTURES
    : FUTURES.filter(f => toHorizonKey(f.horizon.en) === activeHorizon);

  return (
    <section className="space-y-8">
      {/* header */}
      <div className="holo flex flex-wrap items-center gap-3 py-3 px-5">
        <span className="w-2 h-2 rounded-full bg-azure-400 drift" />
        <span className="label-mono text-[0.68rem] text-azure-400 uppercase tracking-widest">
          <T v={{ en: "Planetary Coordination Atlas", zh: "行星级协调图谱" }} />
        </span>
        <span className="ml-auto label-mono text-[0.62rem] text-ghost-600">
          <T v={{ en: "the unit of service keeps growing", zh: "服务的单元，不断扩大" }} />
        </span>
      </div>

      {/* scale ladder section */}
      <div className="grid md:grid-cols-2 gap-6 items-start">
        {/* canvas */}
        <div className="holo" style={{ minHeight: 320 }}>
          <div style={{ height: 300 }}>
            <ScaleLadderCanvas activeIdx={activeScale} scales={GOVERNANCE_SCALES} lang={lang} />
          </div>
        </div>

        {/* scale list */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-3">
            <span className="label-mono text-[0.62rem] text-ghost-500 uppercase tracking-widest">
              <T v={{ en: "Scale ladder", zh: "尺度阶梯" }} />
            </span>
            <span className="mono text-[0.6rem] text-ghost-700 ml-2">
              — <T v={{ en: "select a scale", zh: "选择尺度" }} />
            </span>
          </div>

          {GOVERNANCE_SCALES.map((scale, i) => {
            const isPlanet = i === GOVERNANCE_SCALES.length - 1;
            const isActive = i === activeScale;

            return (
              <button
                key={scale.key}
                onClick={() => setActiveScale(i)}
                className={`w-full holo text-left transition-all duration-200 focus:outline-none ${isActive ? "" : "opacity-55 hover:opacity-80"}`}
                style={isActive ? { borderColor: `${scale.accent}60`, boxShadow: `0 0 14px ${scale.accent}18` } : {}}
              >
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center pt-0.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{
                        background: scale.accent,
                        boxShadow: isActive ? `0 0 8px ${scale.accent}` : "none",
                        opacity: isPlanet && !isActive ? 0.4 : 1,
                        border: isPlanet ? `1px dashed ${scale.accent}` : "none",
                      }}
                    />
                    {i < GOVERNANCE_SCALES.length - 1 && (
                      <div className="w-px h-4 mt-1 opacity-20" style={{ background: scale.accent }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="mono text-[0.82rem] font-semibold" style={{ color: scale.accent }}>
                        {t(scale.name, lang)}
                      </span>
                      <span className="label-mono text-[0.62rem] text-ghost-600">
                        {t(scale.reach, lang)}
                      </span>
                      {isPlanet && (
                        <span className="label-mono text-[0.58rem] text-amber-500 border border-amber-500/30 px-1 rounded">
                          <T v={{ en: "mostly unbuilt", zh: "大多尚未建成" }} />
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <p className="text-[0.72rem] text-ghost-400 mt-1 leading-relaxed rise-in">
                        {t(scale.mechanism, lang)}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          {/* mechanism detail for active */}
          <div
            className="holo mt-2 rise-in"
            style={{ borderColor: `${currentScale.accent}35` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full" style={{ background: currentScale.accent }} />
              <span className="label-mono text-[0.62rem] uppercase tracking-widest" style={{ color: currentScale.accent }}>
                <T v={{ en: "Coordination mechanism", zh: "协调机制" }} />
              </span>
            </div>
            <p className="text-ghost-300 text-[0.8rem] leading-relaxed">
              {t(currentScale.mechanism, lang)}
            </p>
          </div>
        </div>
      </div>

      {/* divider */}
      <div className="rule-civic" />

      {/* futures panel */}
      <div>
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="label-mono text-[0.7rem] text-teal-400 uppercase tracking-widest">
            <T v={{ en: "Future coordination systems", zh: "未来的协调系统" }} />
          </span>

          {/* horizon filter */}
          <div className="ml-auto flex flex-wrap gap-2">
            <button
              onClick={() => setActiveHorizon("all")}
              className="label-mono text-[0.62rem] px-2 py-0.5 rounded transition-all"
              style={activeHorizon === "all"
                ? { color: "#aeb9d2", background: "rgba(46,64,97,0.5)", border: "1px solid #2e4061" }
                : { color: "#67738f", border: "1px solid transparent" }
              }
            >
              <T v={{ en: "All", zh: "全部" }} />
            </button>
            {HORIZON_ORDER.map(hk => (
              <button
                key={hk}
                onClick={() => setActiveHorizon(hk)}
                className="label-mono text-[0.62rem] px-2 py-0.5 rounded transition-all"
                style={activeHorizon === hk
                  ? { color: HORIZON_META[hk].color, background: `${HORIZON_META[hk].color}15`, border: `1px solid ${HORIZON_META[hk].color}40` }
                  : { color: "#67738f", border: "1px solid transparent" }
                }
              >
                {t(HORIZON_META[hk].label, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFutures.map((future, i) => {
            const hk = toHorizonKey(future.horizon.en);
            const hMeta = HORIZON_META[hk];

            return (
              <div
                key={i}
                className="holo rise-in"
                style={{ borderColor: `${future.accent}28` }}
              >
                {/* horizon badge */}
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="label-mono text-[0.58rem] uppercase tracking-widest px-1.5 py-0.5 rounded"
                    style={{
                      color: hMeta.color,
                      background: `${hMeta.color}14`,
                      border: `1px solid ${hMeta.color}30`,
                    }}
                  >
                    {t(hMeta.label, lang)}
                  </span>
                  <span
                    className="w-1.5 h-1.5 rounded-full ml-auto"
                    style={{ background: future.accent }}
                  />
                </div>

                {/* name */}
                <div className="mono text-[0.85rem] font-semibold mb-2" style={{ color: future.accent }}>
                  {t(future.name, lang)}
                </div>

                {/* desc */}
                <p className="text-ghost-400 text-[0.75rem] leading-relaxed">
                  {t(future.desc, lang)}
                </p>
              </div>
            );
          })}
        </div>

        {/* sober closing note */}
        <div className="holo mt-6 flex items-start gap-3">
          <span className="w-1 h-full min-h-[2rem] rounded-full flex-shrink-0 mt-0.5" style={{ background: "rgba(240,189,92,0.4)" }} />
          <p className="text-[0.75rem] text-ghost-500 leading-relaxed">
            <T v={{
              en: "The history of civilization is the history of stretching coordinated service to a larger scale than seemed possible. The next stretch — the planetary — is the hardest, and may be the one that decides everything.",
              zh: "文明的历史，就是一部把被协调的服务，伸展到比看似可能更大的尺度之上的历史。下一次伸展——行星级的——是最艰难的一次，也或许，是那决定一切的一次。",
            }} />
          </p>
        </div>
      </div>
    </section>
  );
}
