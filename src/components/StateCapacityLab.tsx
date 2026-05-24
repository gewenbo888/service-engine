"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { T, useLang, t } from "./lang";
import {
  GOV_TRADITIONS,
  CAPACITY_AXES,
  CAPACITY_LEVERS,
  GovTradition,
} from "./content";

/* ─── helpers ─── */
function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function drawHexRadar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  values: number[], // 6 values 0-100
  accent: string,
  alpha: number,
  axisLabels: string[],
  drawLabels: boolean
) {
  const n = 6;
  const angleStep = (Math.PI * 2) / n;
  const startAngle = -Math.PI / 2;

  // Background rings
  for (let ring = 1; ring <= 4; ring++) {
    const r = (radius * ring) / 4;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = "rgba(46,64,97,0.4)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  // Axis lines
  for (let i = 0; i < n; i++) {
    const angle = startAngle + i * angleStep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
    ctx.strokeStyle = "rgba(46,64,97,0.5)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  // Data polygon
  const rgb = hexToRgb(accent);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const angle = startAngle + i * angleStep;
    const r = (radius * values[i]) / 100;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha * 0.18})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha * 0.85})`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Vertex dots
  for (let i = 0; i < n; i++) {
    const angle = startAngle + i * angleStep;
    const r = (radius * values[i]) / 100;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
    ctx.fill();
  }

  // Axis labels
  if (drawLabels) {
    ctx.font = "10px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(174,185,210,0.75)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const labelR = radius + 22;
      const x = cx + labelR * Math.cos(angle);
      const y = cy + labelR * Math.sin(angle);
      const label = axisLabels[i] ?? "";
      // Break long labels into two lines
      const words = label.split(/[\s\/·]+/);
      if (words.length > 2) {
        const mid = Math.ceil(words.length / 2);
        ctx.fillText(words.slice(0, mid).join(" "), x, y - 6);
        ctx.fillText(words.slice(mid).join(" "), x, y + 6);
      } else {
        ctx.fillText(label, x, y);
      }
    }
  }
}

/* ─── throughput calculation ─── */
function calcThroughput(levers: Record<string, number>): number {
  const vals = Object.values(levers).map((v) => v / 100);
  // Weakest-link multiplicative: each lever contributes, but the minimum dominates
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const min = Math.min(...vals);
  // Formula: throughput is dragged toward the minimum
  return Math.pow(min, 0.45) * Math.pow(avg, 0.55) * 100;
}

type ThroughputVerdict = { en: string; zh: string };
function getVerdict(score: number): ThroughputVerdict {
  if (score >= 85) return { en: "Orders given — and reliably arrive.", zh: "命令下达——且可靠地抵达。" };
  if (score >= 70) return { en: "Most tasks get done; weak links introduce friction.", zh: "大多数任务完成；弱环节引入摩擦。" };
  if (score >= 50) return { en: "The machinery functions in parts but not as a whole.", zh: "机器各部分运转，却无法作为整体运转。" };
  if (score >= 30) return { en: "Commands are issued and often absorbed without effect.", zh: "命令被下达，却常被消化而无效果。" };
  return { en: "The order is given and does not arrive.", zh: "命令被下达，而仅仅，不会抵达。" };
}

const DEFAULT_LEVERS: Record<string, number> = {
  reach: 65,
  fiscal: 60,
  merit: 55,
  rules: 50,
};

export default function StateCapacityLab() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set(["modern"]));
  const [levers, setLevers] = useState<Record<string, number>>(DEFAULT_LEVERS);
  const [focusTradition, setFocusTradition] = useState<GovTradition | null>(
    GOV_TRADITIONS.find((g) => g.key === "modern") ?? null
  );

  const throughput = calcThroughput(levers);
  const verdict = getVerdict(throughput);

  const axisLabels = CAPACITY_AXES.map((a) => t(a, lang));

  // Draw radar on canvas
  const drawRadar = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const radius = Math.min(W, H) / 2 - 36;

    const selectedTraditions = GOV_TRADITIONS.filter((g) => selected.has(g.key));
    const drawLabels = true;

    // Draw each selected tradition
    selectedTraditions.forEach((trad, idx) => {
      const alpha = selectedTraditions.length === 1 ? 0.9 : 0.7;
      drawHexRadar(ctx, cx, cy, radius, trad.axes, trad.accent, alpha, axisLabels, idx === 0 || selectedTraditions.length === 1);
    });

    // Always draw labels once if multiple
    if (selectedTraditions.length > 1) {
      drawHexRadar(ctx, cx, cy, radius, new Array(6).fill(0), "#000000", 0, axisLabels, true);
    }
  }, [selected, axisLabels]);

  useEffect(() => {
    drawRadar();
  }, [drawRadar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(drawRadar);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drawRadar]);

  function toggleTradition(key: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
    const trad = GOV_TRADITIONS.find((g) => g.key === key);
    if (trad) setFocusTradition(trad);
  }

  function setLever(key: string, val: number) {
    setLevers((prev) => ({ ...prev, [key]: val }));
  }

  const meterColor =
    throughput >= 75
      ? "#4f93f5"
      : throughput >= 50
      ? "#f0bd5c"
      : "#d9a23e";

  return (
    <div className="w-full space-y-6">
      {/* Part A — Radar */}
      <div className="holo rounded-xl p-5 space-y-4">
        <p className="label-mono text-[0.65rem] azure-text">
          {lang === "en" ? "STATE CAPACITY RADAR" : "国家能力雷达"}
        </p>

        {/* Tradition selector */}
        <div className="flex flex-wrap gap-2">
          {GOV_TRADITIONS.map((trad) => {
            const isOn = selected.has(trad.key);
            return (
              <button
                key={trad.key}
                onClick={() => toggleTradition(trad.key)}
                className="px-3 py-1.5 rounded-lg text-xs transition-all duration-200 border"
                style={{
                  borderColor: isOn ? trad.accent : `${trad.accent}33`,
                  background: isOn ? `${trad.accent}1a` : "transparent",
                  color: isOn ? trad.accent : "rgba(174,185,210,0.6)",
                }}
              >
                <T v={trad.name} />
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-start">
          {/* Canvas radar */}
          <div className="flex-1 min-w-0 w-full">
            <canvas
              ref={canvasRef}
              className="w-full"
              style={{ aspectRatio: "1 / 1", maxHeight: 340 }}
              aria-label={lang === "en" ? "State capacity radar chart" : "国家能力雷达图"}
            />
          </div>

          {/* Selected tradition detail */}
          {focusTradition && (
            <div
              className="md:w-56 shrink-0 rounded-lg p-4 space-y-2 border"
              style={{
                borderColor: `${focusTradition.accent}33`,
                background: `${focusTradition.accent}0d`,
              }}
            >
              <p
                className="text-sm font-semibold display"
                style={{ color: focusTradition.accent }}
              >
                <T v={focusTradition.name} />
              </p>
              <div className="rule-civic" />
              <p className="text-ghost-200 text-xs leading-relaxed">
                <T v={focusTradition.basis} />
              </p>
              {/* Axis bars */}
              <div className="space-y-1 pt-1">
                {CAPACITY_AXES.map((axis, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-ghost-500 text-[0.6rem] w-20 shrink-0 truncate">
                      {t(axis, lang)}
                    </span>
                    <div className="flex-1 h-1 bg-ink-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${focusTradition.axes[i]}%`,
                          background: focusTradition.accent,
                          opacity: 0.75,
                        }}
                      />
                    </div>
                    <span
                      className="text-[0.6rem] mono w-6 text-right shrink-0"
                      style={{ color: `${focusTradition.accent}cc` }}
                    >
                      {focusTradition.axes[i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Part B — Capacity Levers & Throughput */}
      <div className="holo rounded-xl p-5 space-y-5">
        <p className="label-mono text-[0.65rem] teal-text">
          {lang === "en" ? "DELIVERY THROUGHPUT" : "交付吞吐"}
        </p>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CAPACITY_LEVERS.map((lever) => (
            <div key={lever.key} className="space-y-1.5">
              <div className="flex justify-between items-baseline">
                <span className="text-ghost-200 text-sm font-medium">
                  <T v={lever.name} />
                </span>
                <span className="mono text-xs azure-text">{levers[lever.key]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={levers[lever.key]}
                onChange={(e) => setLever(lever.key, Number(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #4f93f5 ${levers[lever.key]}%, rgba(46,64,97,0.5) ${levers[lever.key]}%)`,
                }}
                aria-label={t(lever.name, lang)}
              />
              <p className="text-ghost-500 text-[0.65rem] leading-snug">
                <T v={lever.note} />
              </p>
            </div>
          ))}
        </div>

        {/* Throughput meter */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between items-baseline">
            <span className="label-mono text-[0.65rem] text-ghost-400">
              {lang === "en" ? "DELIVERY THROUGHPUT" : "交付吞吐量"}
            </span>
            <span className="mono text-lg font-bold" style={{ color: meterColor }}>
              {Math.round(throughput)}
              <span className="text-xs opacity-60 ml-0.5">/100</span>
            </span>
          </div>
          {/* Bar */}
          <div className="w-full h-3 bg-ink-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${throughput}%`,
                background: `linear-gradient(to right, ${meterColor}88, ${meterColor})`,
              }}
            />
          </div>
          {/* Verdict */}
          <div
            className="rounded-lg px-4 py-3 border mt-1"
            style={{
              borderColor: `${meterColor}33`,
              background: `${meterColor}0d`,
            }}
          >
            <p className="text-sm italic" style={{ color: meterColor }}>
              &ldquo;<T v={verdict} />&rdquo;
            </p>
          </div>
          {/* Weakest link callout */}
          {(() => {
            const min = Math.min(...Object.values(levers));
            const minKey = Object.keys(levers).find((k) => levers[k] === min);
            const minLever = CAPACITY_LEVERS.find((l) => l.key === minKey);
            if (!minLever) return null;
            return (
              <p className="text-ghost-500 text-[0.7rem] pt-1">
                {lang === "en" ? "Weakest link: " : "最弱环节："}
                <span className="text-amber-400">
                  <T v={minLever.name} />
                </span>
                {lang === "en"
                  ? " — capacity is multiplicative; the weakest link caps the rest."
                  : "——能力是乘法性的；最弱环节制约其余所有。"}
              </p>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
