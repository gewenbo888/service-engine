"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { DEV_INDICATORS, DEV_STAGES, DevIndicator, DevStage } from "./content";

function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "");
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16),
  ];
}

/* ─── compounding curve canvas ─────────────────────────────── */
function CompoundingCurveCanvas({
  stageIndex,
  stages,
}: {
  stageIndex: number;
  stages: DevStage[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const animRef = useRef(0); // 0→1 animation target
  const currentRef = useRef(0);
  const { lang } = useLang();

  const drawCurve = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width / (window.devicePixelRatio || 1);
    const H = canvas.height / (window.devicePixelRatio || 1);
    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const padL = 42, padR = 16, padT = 14, padB = 28;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    // background grid
    ctx.strokeStyle = "rgba(79,147,245,0.06)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const x = padL + (i / 4) * chartW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + chartH);
      ctx.stroke();
    }

    // axes
    ctx.strokeStyle = "rgba(94,109,141,0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + chartH);
    ctx.lineTo(padL + chartW, padT + chartH);
    ctx.stroke();

    // draw one curve per stage up to current
    for (let si = 0; si <= stageIndex; si++) {
      const stage = stages[si];
      const nextLevel = si < stageIndex ? stages[si + 1]?.level ?? stage.level : stage.level;
      const alpha = si === stageIndex ? Math.min(1, currentRef.current * 1.4) : 1;
      const [r, g, b] = hexToRgb(stage.accent);

      // compounding curve: x goes from (si/stages.length) to ((si+1)/stages.length)
      const xStart = padL + (si / stages.length) * chartW;
      const xEnd = padL + ((si + 1) / stages.length) * chartW;
      const yStart = padT + chartH - (stage.level / 100) * chartH;
      const yEnd = padT + chartH - (nextLevel / 100) * chartH;

      // animated progress along current segment
      const progress = si < stageIndex ? 1 : currentRef.current;
      const actualXEnd = xStart + (xEnd - xStart) * progress;
      const actualYEnd = yStart + (yEnd - yStart) * progress;

      // filled area gradient
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
      areaGrad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.18})`);
      areaGrad.addColorStop(1, `rgba(${r},${g},${b},0.02)`);

      // exponential growth within segment (cubic bezier control)
      const cp1x = xStart + (actualXEnd - xStart) * 0.2;
      const cp1y = yStart;
      const cp2x = xStart + (actualXEnd - xStart) * 0.7;
      const cp2y = actualYEnd;

      ctx.beginPath();
      ctx.moveTo(xStart, padT + chartH);
      ctx.lineTo(xStart, yStart);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, actualXEnd, actualYEnd);
      ctx.lineTo(actualXEnd, padT + chartH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // curve line
      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, actualXEnd, actualYEnd);
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.9})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // dot at end
      ctx.beginPath();
      ctx.arc(actualXEnd, actualYEnd, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(7,11,21,0.8)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // stage label on x-axis
      if (progress > 0.3) {
        ctx.font = `500 8px "Inter", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.85})`;
        const labelX = xStart + (actualXEnd - xStart) / 2;
        ctx.fillText(t(stage.name, lang), labelX, padT + chartH + 16);
      }
    }

    // y-axis labels
    ctx.font = `9px monospace`;
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(94,109,141,0.5)";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * chartH;
      ctx.fillText(`${100 - i * 25}%`, padL - 5, y + 3);
    }

    // axis labels
    ctx.font = `8px "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(94,109,141,0.5)";
    ctx.fillText(t({ en: "Human development level", zh: "人类发展水平" }, lang), padL + chartW / 2, H - 2);

    ctx.save();
    ctx.translate(10, padT + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(t({ en: "capacity", zh: "能力" }, lang), 0, 0);
    ctx.restore();

    ctx.restore();
  }, [stageIndex, stages, lang]);

  // animate on stage change
  useEffect(() => {
    animRef.current = 0;
    currentRef.current = 0;

    const animate = () => {
      currentRef.current = Math.min(1, currentRef.current + 0.025);
      animRef.current = currentRef.current;
      drawCurve();
      if (currentRef.current < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [stageIndex, drawCurve]);

  // resize
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const el = containerRef.current;
      const canvas = canvasRef.current;
      if (!el || !canvas) return;
      const w = el.clientWidth;
      const h = 180;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      drawCurve();
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [drawCurve]);

  return (
    <div ref={containerRef} className="w-full">
      <canvas ref={canvasRef} className="block w-full" />
    </div>
  );
}

/* ─── gauge ring SVG ──────────────────────────────────────────── */
function GaugeRing({
  value,
  accent,
  size = 56,
}: {
  value: number;
  accent: string;
  size?: number;
}) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (value / 100);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(30,40,60,0.9)"
        strokeWidth={4}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={accent}
        strokeWidth={4}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease", opacity: 0.85 }}
      />
    </svg>
  );
}

/* ─── indicator card ─────────────────────────────────────────── */
function IndicatorCard({
  indicator,
  active,
  stageLevel,
}: {
  indicator: DevIndicator;
  active: boolean;
  stageLevel: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const { lang } = useLang();

  // each indicator has a "current level" derived from stage
  const levels: Record<string, number[]> = {
    survival:   [22, 52, 75, 95],
    literacy:   [8,  42, 88, 98],
    vaccination:[10, 60, 80, 96],
    schooling:  [5,  38, 90, 99],
    research:   [2,  10, 35, 85],
    mobility:   [12, 28, 52, 76],
  };
  const stageIdx = DEV_STAGES.findIndex((s) => s.level === stageLevel);
  const clampedIdx = Math.max(0, Math.min(3, stageIdx >= 0 ? stageIdx : 0));
  const val = levels[indicator.key]?.[clampedIdx] ?? 50;

  return (
    <button
      onClick={() => setExpanded((v) => !v)}
      className={[
        "holo group relative flex flex-col gap-2 rounded-xl p-4 text-left transition-all duration-200",
        expanded ? "ring-1" : "hover:border-opacity-60",
      ].join(" ")}
      style={expanded ? { boxShadow: `0 0 0 1px ${indicator.accent}40` } : {}}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div
            className="font-mono text-[0.62rem] uppercase tracking-[0.12em]"
            style={{ color: indicator.accent }}
          >
            <T v={indicator.name} />
          </div>
          <div
            className="mt-0.5 font-mono text-2xl font-bold leading-none"
            style={{ color: indicator.accent }}
          >
            {val}%
          </div>
        </div>
        <div className="relative flex-shrink-0">
          <GaugeRing value={val} accent={indicator.accent} size={52} />
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[0.5rem]"
            style={{ color: indicator.accent }}
          >
          </div>
        </div>
      </div>

      {/* compounds text */}
      <div
        className={`overflow-hidden text-[0.7rem] leading-relaxed text-ghost-400 transition-all duration-300 ${
          expanded ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className={lang === "zh" ? "zh" : ""}>
          <T v={indicator.compounds} />
        </p>
      </div>

      {/* expand hint */}
      <div className="font-mono text-[0.52rem] uppercase tracking-[0.12em] text-ghost-600 transition group-hover:text-ghost-400">
        {expanded ? (
          <T v={{ en: "↑ hide", zh: "↑ 收起" }} />
        ) : (
          <T v={{ en: "↓ how it compounds", zh: "↓ 如何复利" }} />
        )}
      </div>
    </button>
  );
}

/* ─── main component ─────────────────────────────────────────── */
export default function HumanDevelopmentDashboard() {
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stage = DEV_STAGES[stageIdx];

  // auto-play
  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setStageIdx((i) => {
          if (i >= DEV_STAGES.length - 1) {
            setPlaying(false);
            return i;
          }
          return i + 1;
        });
      }, 1800);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing]);

  function handlePlay() {
    if (stageIdx >= DEV_STAGES.length - 1) setStageIdx(0);
    setPlaying((v) => !v);
  }

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label-mono">
            <T v={{ en: "Civilization invests in its population", zh: "文明投资于其人口" }} />
          </div>
          <p className="mt-0.5 font-mono text-[0.62rem] text-ghost-500">
            <T v={{
              en: "Human development is the highest-return, longest-deferred investment.",
              zh: "人类发展，是回报最高、推迟最久的投资。",
            }} />
          </p>
        </div>
      </div>

      {/* ── Stage progression panel ── */}
      <div className="holo space-y-4 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="label-mono text-[0.58rem]">
              <T v={{ en: "Stage progression", zh: "阶段演进" }} />
            </div>
            <div
              className="display mt-1 text-xl"
              style={{ color: stage.accent }}
            >
              <T v={stage.name} />
            </div>
            <p className="mt-1 max-w-lg text-[0.75rem] leading-relaxed text-ghost-400">
              <T v={stage.mark} />
            </p>
          </div>

          {/* human-capital level badge */}
          <div className="text-right">
            <div className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ghost-500">
              <T v={{ en: "Dev. level", zh: "发展水平" }} />
            </div>
            <div
              className="font-mono text-3xl font-bold leading-none"
              style={{ color: stage.accent }}
            >
              {stage.level}
            </div>
            <div className="font-mono text-[0.5rem] text-ghost-500">/100</div>
          </div>
        </div>

        {/* compounding curve chart */}
        <div className="overflow-hidden rounded-lg bg-ink-900/60">
          <CompoundingCurveCanvas stageIndex={stageIdx} stages={DEV_STAGES} />
        </div>

        {/* stage selector */}
        <div className="flex flex-wrap items-center gap-3">
          {/* play/pause */}
          <button
            onClick={handlePlay}
            className="flex items-center gap-1.5 rounded-lg border border-azure-500/30 bg-azure-500/10 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-azure-400 transition hover:bg-azure-500/20"
          >
            {playing ? (
              <T v={{ en: "⏸ Pause", zh: "⏸ 暂停" }} />
            ) : (
              <T v={{ en: "▶ Play progression", zh: "▶ 播放演进" }} />
            )}
          </button>

          {/* stage buttons */}
          {DEV_STAGES.map((s, i) => (
            <button
              key={s.key}
              onClick={() => { setStageIdx(i); setPlaying(false); }}
              className={[
                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] transition",
                i === stageIdx
                  ? "border-opacity-60 text-ghost-50"
                  : "border-ink-600/60 text-ghost-500 hover:border-opacity-40 hover:text-ghost-300",
              ].join(" ")}
              style={
                i === stageIdx
                  ? { borderColor: `${s.accent}60`, background: `${s.accent}18`, color: s.accent }
                  : {}
              }
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.accent }} />
              <T v={s.name} />
            </button>
          ))}
        </div>
      </div>

      {/* ── Indicator grid ── */}
      <div>
        <div className="label-mono mb-3">
          <T v={{ en: "Six compounding indicators", zh: "六项复利指标" }} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DEV_INDICATORS.map((ind) => (
            <IndicatorCard
              key={ind.key}
              indicator={ind}
              active
              stageLevel={stage.level}
            />
          ))}
        </div>
      </div>

      {/* thesis quote */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-900/8 p-5">
        <div className="label-mono text-amber-400/70">
          <T v={{ en: "The core thesis", zh: "核心论点" }} />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-amber-200/80">
          <T v={{
            en: "To develop a person is the longest-term and highest-return form of public service there is — and the one most easily deferred, because the payoff arrives long after the budget that funded it.",
            zh: "发展一个人，是一切公共服务中，回报期最长、回报率也最高的一种——也是最容易被推迟的一种，因为它的收益，远在资助它的那笔预算之后，才会抵达。",
          }} />
        </p>
        <div className="mt-4 grid grid-cols-3 gap-4">
          {[
            { label: { en: "Return horizon", zh: "回报时期" }, val: { en: "10–40 yrs", zh: "10–40年" }, color: "#f0bd5c" },
            { label: { en: "Compounding", zh: "复利效应" }, val: { en: "Each person builds more", zh: "每人创造更多" }, color: "#36d2e0" },
            { label: { en: "Risk of deferral", zh: "推迟的风险" }, val: { en: "Talent wasted", zh: "才华浪费" }, color: "#e05050" },
          ].map((item, i) => (
            <div key={i}>
              <div className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ghost-500">
                <T v={item.label} />
              </div>
              <div
                className="mt-0.5 font-mono text-[0.7rem] font-semibold"
                style={{ color: item.color }}
              >
                <T v={item.val} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
