"use client";

import { useState, useRef, useEffect } from "react";
import { T, useLang, t } from "./lang";
import { SERVICE_EPOCHS, ServiceEpoch } from "./content";

export default function ServiceLadder() {
  const { lang } = useLang();
  const [selected, setSelected] = useState<string>(SERVICE_EPOCHS[SERVICE_EPOCHS.length - 1].key);
  const svgRef = useRef<SVGSVGElement>(null);

  const selectedEpoch = SERVICE_EPOCHS.find((e) => e.key === selected) ?? SERVICE_EPOCHS[0];

  // Layout constants
  // On mobile we stack vertically; on wider screens we do a rising staircase.
  // We'll use an SVG-based layout with absolute positions computed here.
  const n = SERVICE_EPOCHS.length; // 7

  // Each rung is slightly larger and higher than the previous
  // Heights go from small at bottom-left to large at top-right (ascending left-to-right)
  const svgW = 700;
  const svgH = 380;
  const padX = 40;
  const padBottom = 30;

  // Step widths grow slightly
  const stepW = (svgW - padX * 2) / n;
  // Heights: epoch 0 is lowest (small), epoch n-1 is highest (large)
  const minH = 28;
  const maxH = 90;

  type RungLayout = { x: number; y: number; w: number; h: number; cx: number; cy: number };
  const rungs: RungLayout[] = SERVICE_EPOCHS.map((_, i) => {
    const h = minH + ((maxH - minH) * i) / (n - 1);
    const w = stepW * 0.82;
    const x = padX + i * stepW + stepW * 0.09;
    const y = svgH - padBottom - h;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  });

  // Flow path connecting rung midpoints
  const pathD = rungs
    .map((r, i) =>
      i === 0
        ? `M ${r.cx} ${r.cy}`
        : `L ${r.cx} ${r.cy}`
    )
    .join(" ");

  return (
    <div className="w-full space-y-6">
      {/* SVG Ladder */}
      <div className="w-full overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full"
          style={{ minWidth: 320, maxHeight: 400 }}
          aria-label={lang === "en" ? "Service Epochs Ladder" : "服务纪元阶梯"}
        >
          {/* Flow line along rung centers */}
          <path
            d={pathD}
            fill="none"
            stroke="rgba(79,147,245,0.35)"
            strokeWidth="1.5"
            strokeDasharray="6 4"
            className="flow"
          />

          {/* Connecting vertical line for staircase effect */}
          {rungs.map((r, i) => {
            if (i === 0) return null;
            const prev = rungs[i - 1];
            return (
              <line
                key={`connector-${i}`}
                x1={prev.x + prev.w}
                y1={prev.y + prev.h}
                x2={r.x}
                y2={r.y + r.h}
                stroke="rgba(79,147,245,0.18)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Rungs */}
          {SERVICE_EPOCHS.map((epoch, i) => {
            const r = rungs[i];
            const isSelected = epoch.key === selected;
            const accent = epoch.accent;

            // Glow filter id per rung
            const filterId = `glow-${epoch.key}`;

            return (
              <g
                key={epoch.key}
                onClick={() => setSelected(epoch.key)}
                style={{ cursor: "pointer" }}
                role="button"
                aria-pressed={isSelected}
                aria-label={t(epoch.name, lang)}
              >
                <defs>
                  <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation={isSelected ? "4" : "2"} result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Shadow/base */}
                <rect
                  x={r.x + 2}
                  y={r.y + 3}
                  width={r.w}
                  height={r.h}
                  rx={4}
                  fill="rgba(7,11,21,0.5)"
                />

                {/* Main rung */}
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  rx={4}
                  fill={isSelected ? `${accent}33` : "rgba(15,22,38,0.85)"}
                  stroke={accent}
                  strokeWidth={isSelected ? 1.8 : 0.8}
                  filter={isSelected ? `url(#${filterId})` : undefined}
                  style={{ transition: "fill 0.3s, stroke-width 0.2s" }}
                />

                {/* Accent top strip */}
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={4}
                  rx={4}
                  fill={accent}
                  opacity={isSelected ? 0.9 : 0.45}
                />

                {/* Era label */}
                <text
                  x={r.cx}
                  y={r.y + 18}
                  textAnchor="middle"
                  fontSize={9}
                  fontFamily="JetBrains Mono, monospace"
                  fill="rgba(174,185,210,0.7)"
                  letterSpacing="0.02em"
                >
                  {t(epoch.era, lang)}
                </text>

                {/* Name — only show when rung is tall enough or selected */}
                {(r.h >= 52 || isSelected) && (
                  <text
                    x={r.cx}
                    y={r.y + r.h / 2 + (r.h >= 60 ? 6 : 4)}
                    textAnchor="middle"
                    fontSize={r.h >= 70 ? 11 : 10}
                    fontFamily="Bricolage Grotesque, system-ui, sans-serif"
                    fontWeight="600"
                    fill={isSelected ? accent : "rgba(212,217,234,0.85)"}
                    style={{ transition: "fill 0.2s" }}
                  >
                    {t(epoch.name, lang)}
                  </text>
                )}

                {/* Index number */}
                <text
                  x={r.x + 7}
                  y={r.y + r.h - 6}
                  fontSize={8}
                  fontFamily="JetBrains Mono, monospace"
                  fill={accent}
                  opacity={0.6}
                >
                  {String(i + 1).padStart(2, "0")}
                </text>
              </g>
            );
          })}

          {/* Ascending arrow */}
          <line
            x1={padX}
            y1={svgH - padBottom + 12}
            x2={svgW - padX}
            y2={svgH - padBottom + 12}
            stroke="rgba(79,147,245,0.2)"
            strokeWidth="1"
          />
          <polygon
            points={`${svgW - padX + 2},${svgH - padBottom + 12} ${svgW - padX - 5},${svgH - padBottom + 8} ${svgW - padX - 5},${svgH - padBottom + 16}`}
            fill="rgba(79,147,245,0.35)"
          />
          <text
            x={padX}
            y={svgH - 4}
            fontSize={9}
            fontFamily="JetBrains Mono, monospace"
            fill="rgba(107,122,153,0.7)"
            letterSpacing="0.08em"
          >
            {lang === "en" ? "SCALE OF ORGANIZED SERVICE →" : "有组织服务的规模 →"}
          </text>
        </svg>
      </div>

      {/* Detail panel */}
      <div
        className="holo rounded-xl p-5 space-y-3 rise-in"
        key={selected}
        style={{ borderColor: `${selectedEpoch.accent}44` }}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className="label-mono text-[0.65rem]"
            style={{ color: selectedEpoch.accent }}
          >
            <T v={selectedEpoch.era} />
          </span>
          <span
            className="w-1 h-1 rounded-full inline-block"
            style={{ background: selectedEpoch.accent }}
          />
          <span
            className="display text-base font-semibold"
            style={{ color: selectedEpoch.accent }}
          >
            <T v={selectedEpoch.name} />
          </span>
        </div>
        <div className="rule-civic" />
        <p className="text-ghost-100 text-sm leading-relaxed">
          <T v={selectedEpoch.gain} />
        </p>
        {/* Step dots */}
        <div className="flex gap-1.5 pt-1 flex-wrap">
          {SERVICE_EPOCHS.map((e) => (
            <button
              key={e.key}
              onClick={() => setSelected(e.key)}
              className="w-2 h-2 rounded-full transition-all duration-200"
              style={{
                background: e.key === selected ? e.accent : `${e.accent}44`,
                transform: e.key === selected ? "scale(1.5)" : "scale(1)",
              }}
              aria-label={t(e.name, lang)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
