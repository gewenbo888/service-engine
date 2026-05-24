"use client";

import { useState, useEffect, useRef } from "react";
import { T, useLang, t } from "./lang";
import { DIGITAL_CONCEPTS, GOV_MODES } from "./content";

/* ── per-stage metric values (0–1) ─────────────────────────────── */
const STAGE_METRICS: Record<string, {
  adminCost: number;   // lower = better
  speed: number;
  reach: number;
  accountability: number;
  surveillanceRisk: number;
}> = {
  manual:     { adminCost: 0.92, speed: 0.18, reach: 0.35, accountability: 0.90, surveillanceRisk: 0.08 },
  digitized:  { adminCost: 0.55, speed: 0.62, reach: 0.70, accountability: 0.70, surveillanceRisk: 0.28 },
  datadriven: { adminCost: 0.28, speed: 0.84, reach: 0.88, accountability: 0.45, surveillanceRisk: 0.65 },
  ai:         { adminCost: 0.10, speed: 0.96, reach: 0.95, accountability: 0.28, surveillanceRisk: 0.88 },
};

const METRIC_LABELS = {
  adminCost:       { en: "Admin cost / citizen", zh: "每公民行政成本" },
  speed:           { en: "Speed & reach", zh: "速度与触及" },
  reach:           { en: "Population covered", zh: "覆盖人口" },
  accountability:  { en: "Human accountability", zh: "人的问责性" },
  surveillanceRisk:{ en: "Surveillance risk", zh: "监控风险" },
};

// bar colours: green-ish for good-direction, amber for risk
const METRIC_GOOD: Record<string, boolean> = {
  adminCost: false,       // lower is better → invert for display
  speed: true,
  reach: true,
  accountability: true,
  surveillanceRisk: false, // higher is worse → amber
};

/* ── animated meter bar ─────────────────────────────────────────── */
function MetricBar({
  label, value, good, animKey,
}: {
  label: string; value: number; good: boolean; animKey: string;
}) {
  const [displayed, setDisplayed] = useState(value);
  useEffect(() => {
    let start: number | null = null;
    const from = displayed;
    const to = value;
    const dur = 500;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      setDisplayed(from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animKey, value]);

  // For adminCost and surveillanceRisk lower is better; flip display logic
  const barVal = good ? displayed : 1 - displayed;
  const color = good
    ? "rgba(54,210,224,0.85)"
    : displayed > 0.6
      ? "rgba(217,162,62,0.9)"
      : "rgba(79,147,245,0.7)";

  const pct = Math.round(displayed * 100);

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="label-mono text-ghost-300 text-[0.68rem] uppercase tracking-widest">{label}</span>
        <span className="mono text-[0.72rem]" style={{ color: good ? "#36d2e0" : "#f0bd5c" }}>
          {good ? `${pct}%` : `${pct}%`}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-ink-700 overflow-hidden">
        <div
          className="h-full rounded-full transition-none"
          style={{ width: `${barVal * 100}%`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>
    </div>
  );
}

/* ── flip card for a digital concept ───────────────────────────── */
function ConceptCard({ concept, lang }: { concept: typeof DIGITAL_CONCEPTS[0]; lang: "en" | "zh" }) {
  const [open, setOpen] = useState(false);

  return (
    <button
      onClick={() => setOpen(v => !v)}
      className="holo text-left w-full transition-all duration-300 hover:border-azure-500/60 focus:outline-none group"
      style={{ borderColor: open ? `${concept.accent}60` : undefined }}
    >
      {/* header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full flex-shrink-0 pulse" style={{ background: concept.accent }} />
        <span className="label-mono text-[0.7rem] uppercase tracking-widest" style={{ color: concept.accent }}>
          {t(concept.name, lang)}
        </span>
        <span className="ml-auto mono text-ghost-500 text-[0.65rem] group-hover:text-azure-400 transition">
          {open ? "▲ close" : "▼ expand"}
        </span>
      </div>

      {!open && (
        <p className="text-ghost-400 text-[0.75rem] leading-relaxed line-clamp-2">
          {t(concept.gloss, lang)}
        </p>
      )}

      {open && (
        <div className="rise-in space-y-2">
          <p className="text-ghost-300 text-[0.78rem] leading-relaxed">
            {t(concept.gloss, lang)}
          </p>
          <div className="mt-2 pt-2 border-t" style={{ borderColor: `${concept.accent}30` }}>
            <span className="label-mono text-[0.62rem] text-amber-500 uppercase tracking-widest block mb-1">
              <T v={{ en: "Tension", zh: "张力" }} />
            </span>
            <p className="mono text-[0.75rem]" style={{ color: concept.accent }}>
              {t(concept.tension, lang)}
            </p>
          </div>
        </div>
      )}
    </button>
  );
}

/* ── blinking caret ─────────────────────────────────────────────── */
function Caret() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setOn(v => !v), 520);
    return () => clearInterval(id);
  }, []);
  return <span className="inline-block w-[0.6ch] h-[1em] bg-azure-400 ml-0.5 translate-y-[1px]" style={{ opacity: on ? 1 : 0 }} />;
}

/* ── main component ─────────────────────────────────────────────── */
export default function DigitalGovernanceConsole() {
  const { lang } = useLang();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeMode = GOV_MODES[activeIdx];
  const metrics = STAGE_METRICS[activeMode.key];
  const animKey = activeMode.key;

  return (
    <section className="space-y-8">
      {/* title bar */}
      <div className="holo flex items-center gap-3 py-3 px-5">
        <span className="w-2 h-2 rounded-full bg-azure-400 pulse" />
        <span className="label-mono text-[0.68rem] text-azure-400 uppercase tracking-widest">
          <T v={{ en: "GOV_MODE_CONSOLE v2.4", zh: "治理模式控制台 v2.4" }} />
        </span>
        <Caret />
        <span className="ml-auto label-mono text-[0.62rem] text-ghost-500">
          <T v={{ en: "STAGE", zh: "阶段" }} /> {activeIdx + 1}/4
        </span>
      </div>

      {/* stage stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {GOV_MODES.map((mode, i) => (
          <button
            key={mode.key}
            onClick={() => setActiveIdx(i)}
            className={`holo text-left group transition-all duration-200 focus:outline-none ${activeIdx === i ? "" : "opacity-60 hover:opacity-90"}`}
            style={activeIdx === i ? { borderColor: mode.accent, boxShadow: `0 0 14px ${mode.accent}30` } : {}}
          >
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: mode.accent, boxShadow: activeIdx === i ? `0 0 6px ${mode.accent}` : "none" }}
              />
              <span className="label-mono text-[0.6rem] uppercase tracking-widest text-ghost-500">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mono text-[0.78rem] font-semibold leading-tight" style={{ color: mode.accent }}>
              {t(mode.name, lang)}
            </div>
          </button>
        ))}
      </div>

      {/* active stage detail + metrics */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* logic + cost */}
        <div className="holo space-y-4" style={{ borderColor: `${activeMode.accent}40` }}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: activeMode.accent, boxShadow: `0 0 8px ${activeMode.accent}` }} />
            <span className="display text-[1rem] font-semibold" style={{ color: activeMode.accent }}>
              {t(activeMode.name, lang)}
            </span>
          </div>
          <div>
            <span className="label-mono text-[0.62rem] text-azure-400 uppercase tracking-widest block mb-1">
              <T v={{ en: "Operating logic", zh: "运行逻辑" }} />
            </span>
            <p className="text-ghost-300 text-[0.82rem] leading-relaxed">
              {t(activeMode.logic, lang)}
            </p>
          </div>
          <div className="pt-3 border-t border-ink-600">
            <span className="label-mono text-[0.62rem] text-amber-500 uppercase tracking-widest block mb-1">
              <T v={{ en: "Trade-off", zh: "权衡" }} />
            </span>
            <p className="mono text-[0.78rem] text-amber-300 leading-relaxed">
              {t(activeMode.cost, lang)}
            </p>
          </div>
        </div>

        {/* animated metric gauges */}
        <div className="holo space-y-1">
          <div className="flex items-center gap-2 mb-4">
            <span className="label-mono text-[0.62rem] text-ghost-500 uppercase tracking-widest">
              <T v={{ en: "System readout", zh: "系统读数" }} />
            </span>
          </div>
          {(Object.keys(metrics) as Array<keyof typeof metrics>).map(key => (
            <MetricBar
              key={key}
              label={t(METRIC_LABELS[key], lang)}
              value={metrics[key]}
              good={METRIC_GOOD[key]}
              animKey={`${animKey}-${key}`}
            />
          ))}
          {/* dual-edge note */}
          <p className="mt-3 pt-3 border-t border-ink-600 text-[0.68rem] text-ghost-500 leading-relaxed mono">
            <T v={{
              en: "↑ speed & reach, ↓ admin cost — but ↑ surveillance risk as stages advance.",
              zh: "阶段推进：速度与触及↑，行政成本↓——但监控风险同步↑。",
            }} />
          </p>
        </div>
      </div>

      {/* divider */}
      <div className="rule-civic" />

      {/* concept cards grid */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <span className="label-mono text-[0.7rem] text-teal-400 uppercase tracking-widest">
            <T v={{ en: "Digital concept registry", zh: "数字概念注册表" }} />
          </span>
          <span className="label-mono text-[0.6rem] text-ghost-600">
            — <T v={{ en: "click to expand", zh: "点击展开" }} />
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DIGITAL_CONCEPTS.map(c => (
            <ConceptCard key={c.key} concept={c} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}
