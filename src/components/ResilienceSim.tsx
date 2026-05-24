"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { SHOCKS, RESILIENCE_LEVERS, SYSTEM_PRESETS } from "./content";

/* ── simulation constants ─────────────────────────────────────── */
const SIM_STEPS = 120;       // total time steps
const SHOCK_AT  = 30;        // shock hits at step 30
const COLLAPSE_THRESHOLD = 0.18;

type SimPoint = { t: number; v: number };

/** Compute the civic-function curve given levers and shock. */
function runSim(
  levers: Record<string, number>,
  shockSeverity: number,
): SimPoint[] {
  const resilience =
    (levers.redundancy ?? 0) * 0.22 +
    (levers.reserves   ?? 0) * 0.22 +
    (levers.surge      ?? 0) * 0.20 +
    (levers.coordination ?? 0) * 0.18 +
    (levers.trust      ?? 0) * 0.18;

  // net impact at hit: high resilience buffers the drop
  const dropDepth = shockSeverity * (1 - resilience * 0.85);
  const criticalResilience = 0.35;
  const willCollapse = resilience < criticalResilience && dropDepth > 0.58;

  const pts: SimPoint[] = [];
  let v = 1.0;

  for (let i = 0; i <= SIM_STEPS; i++) {
    if (i < SHOCK_AT) {
      // steady state with tiny noise
      v = 1.0 + (Math.sin(i * 0.4) * 0.01);
    } else {
      const elapsed = i - SHOCK_AT;
      const shockDuration = 18;

      if (willCollapse) {
        // function falls past threshold and keeps falling
        const baseAtHit = 1 - dropDepth;
        if (elapsed <= shockDuration) {
          v = 1.0 - dropDepth * (elapsed / shockDuration);
        } else {
          // cascading collapse: accelerating decline
          const cascadeElapsed = elapsed - shockDuration;
          const cascadeRate = 0.012 + (1 - resilience) * 0.025;
          v = Math.max(0, (1 - dropDepth) - cascadeRate * cascadeElapsed);
        }
      } else {
        // absorbed or strained-but-recovered
        const baseAtHit = 1 - dropDepth;
        if (elapsed <= shockDuration) {
          // drop phase
          v = 1.0 - dropDepth * (elapsed / shockDuration);
        } else {
          // recovery phase — speed depends on resilience
          const recoveryElapsed = elapsed - shockDuration;
          const recoveryRate = resilience * 0.04;
          v = Math.min(1, baseAtHit + recoveryRate * recoveryElapsed);
          v += Math.sin(recoveryElapsed * 0.5) * 0.008 * (1 - resilience);
        }
      }
    }
    pts.push({ t: i, v: Math.max(0, Math.min(1.05, v)) });
  }
  return pts;
}

function getOutcome(
  levers: Record<string, number>,
  shockSeverity: number,
): "absorbed" | "strained" | "collapsed" {
  const resilience =
    (levers.redundancy ?? 0) * 0.22 +
    (levers.reserves   ?? 0) * 0.22 +
    (levers.surge      ?? 0) * 0.20 +
    (levers.coordination ?? 0) * 0.18 +
    (levers.trust      ?? 0) * 0.18;
  const dropDepth = shockSeverity * (1 - resilience * 0.85);
  const criticalResilience = 0.35;
  if (resilience < criticalResilience && dropDepth > 0.58) return "collapsed";
  if (dropDepth > 0.35) return "strained";
  return "absorbed";
}

const OUTCOME_LABEL = {
  absorbed:  { en: "Shock absorbed", zh: "冲击已吸收" },
  strained:  { en: "Strained — but recovered", zh: "承压——但已恢复" },
  collapsed: { en: "Cascading collapse", zh: "级联崩溃" },
};
const OUTCOME_COLOR = {
  absorbed:  "#36d2e0",
  strained:  "#f0bd5c",
  collapsed: "#d9a23e",
};

/* ── canvas chart ─────────────────────────────────────────────── */
function SimChart({
  points,
  playing,
  shockFired,
  accentColor,
  outcome,
}: {
  points: SimPoint[];
  playing: boolean;
  shockFired: boolean;
  accentColor: string;
  outcome: "absorbed" | "strained" | "collapsed";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const progressRef = useRef(shockFired ? SIM_STEPS : 0);

  const draw = useCallback((progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const PAD_L = 42, PAD_R = 16, PAD_T = 14, PAD_B = 32;
    const cW = W - PAD_L - PAD_R;
    const cH = H - PAD_T - PAD_B;

    ctx.clearRect(0, 0, W, H);

    // background
    ctx.fillStyle = "rgba(7,11,21,0.9)";
    ctx.fillRect(0, 0, W, H);

    // grid lines
    ctx.strokeStyle = "rgba(46,64,97,0.35)";
    ctx.lineWidth = 0.6;
    for (let i = 0; i <= 4; i++) {
      const y = PAD_T + cH * (1 - i / 4);
      ctx.beginPath();
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(PAD_L + cW, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(148,161,189,0.5)";
      ctx.font = `${10 * dpr / dpr}px 'JetBrains Mono', monospace`;
      ctx.fillText(`${i * 25}%`, 0, y + 3.5);
    }

    // shock marker
    if (shockFired) {
      const shockX = PAD_L + (SHOCK_AT / SIM_STEPS) * cW;
      ctx.strokeStyle = "rgba(217,162,62,0.5)";
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(shockX, PAD_T);
      ctx.lineTo(shockX, PAD_T + cH);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // collapse threshold line
    const threshY = PAD_T + cH * (1 - COLLAPSE_THRESHOLD);
    ctx.strokeStyle = "rgba(217,100,62,0.3)";
    ctx.setLineDash([2, 5]);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(PAD_L, threshY);
    ctx.lineTo(PAD_L + cW, threshY);
    ctx.stroke();
    ctx.setLineDash([]);

    const visiblePts = points.filter(p => p.t <= progress);
    if (visiblePts.length < 2) return;

    // filled area under curve
    const lineColor = accentColor;
    ctx.beginPath();
    ctx.moveTo(PAD_L, PAD_T + cH);
    visiblePts.forEach(p => {
      const x = PAD_L + (p.t / SIM_STEPS) * cW;
      const y = PAD_T + cH * (1 - p.v);
      ctx.lineTo(x, y);
    });
    const lastPt = visiblePts[visiblePts.length - 1];
    ctx.lineTo(PAD_L + (lastPt.t / SIM_STEPS) * cW, PAD_T + cH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, PAD_T, 0, PAD_T + cH);
    grad.addColorStop(0, `${lineColor}22`);
    grad.addColorStop(1, `${lineColor}05`);
    ctx.fillStyle = grad;
    ctx.fill();

    // the curve itself
    ctx.beginPath();
    visiblePts.forEach((p, i) => {
      const x = PAD_L + (p.t / SIM_STEPS) * cW;
      const y = PAD_T + cH * (1 - p.v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // leading dot
    const last = visiblePts[visiblePts.length - 1];
    const lx = PAD_L + (last.t / SIM_STEPS) * cW;
    const ly = PAD_T + cH * (1 - last.v);
    const glowR = ctx.createRadialGradient(lx, ly, 0, lx, ly, 10);
    glowR.addColorStop(0, `${lineColor}88`);
    glowR.addColorStop(1, `${lineColor}00`);
    ctx.beginPath();
    ctx.arc(lx, ly, 10, 0, Math.PI * 2);
    ctx.fillStyle = glowR;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();

    // x-axis labels
    ctx.fillStyle = "rgba(148,161,189,0.45)";
    ctx.font = `9px 'JetBrains Mono', monospace`;
    ctx.fillText("T=0", PAD_L, H - 6);
    const shockLabelX = PAD_L + (SHOCK_AT / SIM_STEPS) * cW - 14;
    if (shockFired) ctx.fillText("SHOCK", shockLabelX, H - 6);
    ctx.fillText("T=max", PAD_L + cW - 26, H - 6);
  }, [points, shockFired, accentColor]);

  // animate reveal
  useEffect(() => {
    if (!playing) {
      draw(SIM_STEPS);
      return;
    }
    progressRef.current = 0;
    const animate = () => {
      progressRef.current = Math.min(progressRef.current + 1.5, SIM_STEPS);
      draw(progressRef.current);
      if (progressRef.current < SIM_STEPS) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [playing, draw]);

  // redraw on resize
  useEffect(() => {
    const ro = new ResizeObserver(() => draw(progressRef.current));
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, [draw]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

/* ── main component ───────────────────────────────────────────── */
export default function ResilienceSim() {
  const { lang } = useLang();

  const initLevers = () =>
    Object.fromEntries(RESILIENCE_LEVERS.map(l => [l.key, 0.5]));

  const [levers, setLevers] = useState<Record<string, number>>(initLevers);
  const [selectedShock, setSelectedShock] = useState(SHOCKS[0]);
  const [simPoints, setSimPoints] = useState<SimPoint[]>([]);
  const [outcome, setOutcome] = useState<"absorbed" | "strained" | "collapsed">("absorbed");
  const [playing, setPlaying] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const fireShock = () => {
    const pts = runSim(levers, selectedShock.severity);
    const out = getOutcome(levers, selectedShock.severity);
    setSimPoints(pts);
    setOutcome(out);
    setPlaying(true);
    setHasRun(true);
    setTimeout(() => setPlaying(false), (SIM_STEPS / 1.5) * (1000 / 60) + 200);
  };

  const reset = () => {
    setSimPoints([]);
    setHasRun(false);
    setPlaying(false);
    setActivePreset(null);
    setLevers(initLevers());
  };

  const loadPreset = (presetKey: string) => {
    const preset = SYSTEM_PRESETS.find(p => p.key === presetKey);
    if (!preset) return;
    setLevers({ ...preset.levers });
    setActivePreset(presetKey);
    setHasRun(false);
    setSimPoints([]);
  };

  const setLever = (key: string, v: number) => {
    setLevers(prev => ({ ...prev, [key]: v }));
    setActivePreset(null);
  };

  const resilience =
    (levers.redundancy ?? 0) * 0.22 +
    (levers.reserves   ?? 0) * 0.22 +
    (levers.surge      ?? 0) * 0.20 +
    (levers.coordination ?? 0) * 0.18 +
    (levers.trust      ?? 0) * 0.18;

  return (
    <section className="space-y-7">
      {/* header */}
      <div className="holo flex flex-wrap items-center gap-3 py-3 px-5">
        <span className="w-2 h-2 rounded-full bg-amber-500 pulse" />
        <span className="label-mono text-[0.68rem] text-amber-400 uppercase tracking-widest">
          <T v={{ en: "Civic Stress Simulator", zh: "公民压力模拟器" }} />
        </span>
        {hasRun && (
          <span
            className="ml-auto label-mono text-[0.72rem] px-2 py-0.5 rounded"
            style={{
              color: OUTCOME_COLOR[outcome],
              background: `${OUTCOME_COLOR[outcome]}18`,
              border: `1px solid ${OUTCOME_COLOR[outcome]}40`,
            }}
          >
            {t(OUTCOME_LABEL[outcome], lang)}
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* LEFT: controls */}
        <div className="space-y-5">
          {/* presets */}
          <div>
            <span className="label-mono text-[0.62rem] text-ghost-500 uppercase tracking-widest block mb-2">
              <T v={{ en: "Load preset", zh: "加载预设" }} />
            </span>
            <div className="flex gap-3">
              {SYSTEM_PRESETS.map(p => (
                <button
                  key={p.key}
                  onClick={() => loadPreset(p.key)}
                  className="flex-1 holo py-2 text-center transition-all hover:opacity-90 focus:outline-none"
                  style={activePreset === p.key ? { borderColor: `${p.accent}70`, boxShadow: `0 0 12px ${p.accent}25` } : {}}
                >
                  <div className="mono text-[0.78rem] font-semibold" style={{ color: p.accent }}>
                    {t(p.name, lang)}
                  </div>
                  <div className="text-[0.65rem] text-ghost-500 mt-0.5">{t(p.desc, lang)}</div>
                </button>
              ))}
            </div>
          </div>

          {/* resilience levers */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="label-mono text-[0.62rem] text-teal-400 uppercase tracking-widest">
                <T v={{ en: "Resilience levers", zh: "韧性杠杆" }} />
              </span>
              <span
                className="ml-auto mono text-[0.72rem] px-2 py-0.5 rounded"
                style={{
                  color: resilience > 0.55 ? "#36d2e0" : resilience > 0.35 ? "#f0bd5c" : "#d9a23e",
                  background: resilience > 0.55 ? "#36d2e015" : resilience > 0.35 ? "#f0bd5c15" : "#d9a23e15",
                }}
              >
                <T v={{ en: "Total resilience", zh: "综合韧性" }} /> {Math.round(resilience * 100)}%
              </span>
            </div>
            {RESILIENCE_LEVERS.map(lever => (
              <div key={lever.key} className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="label-mono text-[0.68rem] text-ghost-300 uppercase tracking-wide">
                    {t(lever.name, lang)}
                  </span>
                  <span className="mono text-[0.68rem] text-azure-400">
                    {Math.round((levers[lever.key] ?? 0.5) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0} max={1} step={0.01}
                  value={levers[lever.key] ?? 0.5}
                  onChange={e => setLever(lever.key, parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{ accentColor: "#36d2e0" }}
                />
                <p className="text-[0.62rem] text-ghost-600 mt-0.5 leading-snug">
                  {t(lever.note, lang)}
                </p>
              </div>
            ))}
          </div>

          {/* shock selector */}
          <div>
            <span className="label-mono text-[0.62rem] text-ghost-500 uppercase tracking-widest block mb-2">
              <T v={{ en: "Select shock", zh: "选择冲击" }} />
            </span>
            <div className="flex flex-wrap gap-2">
              {SHOCKS.map(shock => (
                <button
                  key={shock.key}
                  onClick={() => setSelectedShock(shock)}
                  className="holo py-1 px-3 text-[0.72rem] mono transition-all focus:outline-none"
                  style={
                    selectedShock.key === shock.key
                      ? { color: shock.accent, borderColor: `${shock.accent}60`, boxShadow: `0 0 8px ${shock.accent}25` }
                      : { color: "rgba(148,161,189,0.6)" }
                  }
                >
                  {t(shock.name, lang)}
                  <span className="ml-1 text-[0.6rem] opacity-60">
                    {Math.round(shock.severity * 100)}
                  </span>
                </button>
              ))}
            </div>
            {selectedShock && (
              <p className="mt-2 text-[0.7rem] text-ghost-500 leading-relaxed">
                {t(selectedShock.hits, lang)}
              </p>
            )}
          </div>

          {/* fire / reset */}
          <div className="flex gap-3">
            <button
              onClick={fireShock}
              className="flex-1 py-2.5 rounded-xl mono text-[0.82rem] font-semibold tracking-wider transition-all focus:outline-none"
              style={{
                background: `${selectedShock.accent}18`,
                border: `1px solid ${selectedShock.accent}50`,
                color: selectedShock.accent,
                boxShadow: `0 0 12px ${selectedShock.accent}20`,
              }}
            >
              <T v={{ en: "⚡ Fire shock", zh: "⚡ 发动冲击" }} />
            </button>
            {hasRun && (
              <button
                onClick={reset}
                className="py-2.5 px-4 rounded-xl mono text-[0.78rem] text-ghost-500 border border-ink-600 hover:border-ghost-600 hover:text-ghost-400 transition-all focus:outline-none"
              >
                <T v={{ en: "Reset", zh: "重置" }} />
              </button>
            )}
          </div>
        </div>

        {/* RIGHT: chart + outcome */}
        <div className="flex flex-col gap-4">
          <div
            className="holo flex-1"
            style={{ minHeight: 260, position: "relative", overflow: "hidden" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="label-mono text-[0.62rem] text-ghost-500 uppercase tracking-widest">
                <T v={{ en: "Civic function over time", zh: "公共功能随时间变化" }} />
              </span>
            </div>
            <div style={{ height: 240 }}>
              {hasRun ? (
                <SimChart
                  points={simPoints}
                  playing={playing}
                  shockFired={hasRun}
                  accentColor={
                    outcome === "collapsed" ? "#d9a23e"
                    : outcome === "strained" ? "#f0bd5c"
                    : "#36d2e0"
                  }
                  outcome={outcome}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-full border border-azure-500/20 mx-auto flex items-center justify-center">
                      <span className="text-azure-500 text-xl">⚡</span>
                    </div>
                    <p className="mono text-[0.72rem] text-ghost-600">
                      <T v={{ en: "Set levers and fire a shock", zh: "调节杠杆后发动冲击" }} />
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* outcome verdict */}
          {hasRun && (
            <div
              className="holo rise-in"
              style={{ borderColor: `${OUTCOME_COLOR[outcome]}40` }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: OUTCOME_COLOR[outcome], boxShadow: `0 0 8px ${OUTCOME_COLOR[outcome]}` }}
                />
                <span className="display font-semibold text-[0.9rem]" style={{ color: OUTCOME_COLOR[outcome] }}>
                  {t(OUTCOME_LABEL[outcome], lang)}
                </span>
              </div>
              <p className="text-[0.72rem] text-ghost-400 leading-relaxed">
                {outcome === "collapsed" && (
                  <T v={{
                    en: "Resilience fell below the critical threshold. The shock exceeded the system's capacity to absorb it — cascading failure has begun.",
                    zh: "韧性跌破临界阈值。冲击超出了系统的吸收能力——级联失效已经开始。",
                  }} />
                )}
                {outcome === "strained" && (
                  <T v={{
                    en: "The shock caused significant stress and a deep drop in function — but reserves and coordination enabled eventual recovery.",
                    zh: "冲击造成了显著的压力与功能的深度下降——但储备与协调最终实现了恢复。",
                  }} />
                )}
                {outcome === "absorbed" && (
                  <T v={{
                    en: "High resilience cushioned the blow. Civic function dipped but recovered quickly — the slack that looked like waste proved essential.",
                    zh: "高韧性缓冲了打击。公共功能短暂下降，但迅速恢复——那些看似浪费的冗余，证明了其不可或缺性。",
                  }} />
                )}
              </p>
              <div className="mt-2 pt-2 border-t border-ink-600 mono text-[0.68rem] text-ghost-600">
                <T v={{ en: "Shock:", zh: "冲击：" }} /> <span style={{ color: selectedShock.accent }}>{t(selectedShock.name, lang)}</span>
                {" · "}
                <T v={{ en: "Severity:", zh: "强度：" }} /> {Math.round(selectedShock.severity * 100)}%
                {" · "}
                <T v={{ en: "Resilience:", zh: "韧性：" }} /> {Math.round(resilience * 100)}%
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
