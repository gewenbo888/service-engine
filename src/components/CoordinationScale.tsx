"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { COORD_ENTITIES } from "./content";

function formatCount(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(n % 1_000_000_000 === 0 ? 0 : 1) + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 0) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 0) + "K";
  return n.toLocaleString();
}

export default function CoordinationScale() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const animProgress = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dimensionsRef = useRef({ w: 600, h: 420 });
  const hoveredRef = useRef<number | null>(null);
  const langRef = useRef(lang);

  // keep refs in sync
  hoveredRef.current = hovered;
  langRef.current = lang;

  const PADDING = { top: 40, right: 120, bottom: 60, left: 160 };
  const MIN_LOG = Math.log10(100);   // below 150 to give visual margin
  const MAX_LOG = Math.log10(10_000_000_000);

  function logFrac(count: number): number {
    return (Math.log10(count) - MIN_LOG) / (MAX_LOG - MIN_LOG);
  }

  const draw = useCallback((progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const { w, h } = dimensionsRef.current;
    ctx.clearRect(0, 0, w * dpr, h * dpr);
    ctx.save();
    ctx.scale(dpr, dpr);

    const plotW = w - PADDING.left - PADDING.right;
    const plotH = h - PADDING.top - PADDING.bottom;
    const barH = Math.floor(plotH / COORD_ENTITIES.length);
    const barPad = Math.floor(barH * 0.2);
    const barInner = barH - barPad * 2;
    const curLang = langRef.current;
    const curHovered = hoveredRef.current;

    // Background grid lines at each power of 10
    ctx.save();
    ctx.strokeStyle = "rgba(46,64,97,0.5)";
    ctx.lineWidth = 1;
    for (let exp = 2; exp <= 10; exp++) {
      const x = PADDING.left + logFrac(Math.pow(10, exp)) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, PADDING.top);
      ctx.lineTo(x, PADDING.top + plotH);
      ctx.stroke();
    }
    ctx.restore();

    // X-axis labels (powers of 10)
    ctx.save();
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#3a4459";
    ctx.textAlign = "center";
    const axisLabels = ["10²", "10³", "10⁴", "10⁵", "10⁶", "10⁷", "10⁸", "10⁹", "10¹⁰"];
    const axisExps =   [2,    3,    4,    5,    6,    7,    8,    9,    10  ];
    for (let i = 0; i < axisLabels.length; i++) {
      const x = PADDING.left + logFrac(Math.pow(10, axisExps[i])) * plotW;
      ctx.fillText(axisLabels[i], x, PADDING.top + plotH + 18);
    }
    ctx.restore();

    // Axis line
    ctx.save();
    ctx.strokeStyle = "#22304d";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PADDING.left, PADDING.top + plotH);
    ctx.lineTo(PADDING.left + plotW, PADDING.top + plotH);
    ctx.stroke();
    ctx.restore();

    // Bars
    COORD_ENTITIES.forEach((entity, i) => {
      const barW = logFrac(entity.count) * plotW * Math.min(progress, 1);
      const y = PADDING.top + i * barH + barPad;
      const isHovered = curHovered === i;
      const accent = entity.accent;

      // Bar fill
      ctx.save();
      const grad = ctx.createLinearGradient(PADDING.left, 0, PADDING.left + barW, 0);
      grad.addColorStop(0, accent + "99");
      grad.addColorStop(1, accent + (isHovered ? "ff" : "cc"));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(PADDING.left, y, barW, barInner, 3);
      ctx.fill();

      // Hover glow
      if (isHovered) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.restore();

      // Trailing end cap dot
      if (barW > 6) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(PADDING.left + barW, y + barInner / 2, 4, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }

      // Name label (left)
      ctx.save();
      ctx.font = isHovered
        ? `600 12px 'Inter', 'Sora', sans-serif`
        : `400 11px 'Inter', 'Sora', sans-serif`;
      ctx.fillStyle = isHovered ? "#f4f8ff" : "#8b9ab8";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const label = curLang === "zh" ? entity.name.zh : entity.name.en;
      ctx.fillText(label, PADDING.left - 10, y + barInner / 2);
      ctx.restore();

      // Count label (right of bar)
      if (progress > 0.1) {
        ctx.save();
        ctx.font = `600 11px 'JetBrains Mono', monospace`;
        ctx.fillStyle = accent;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const countX = PADDING.left + logFrac(entity.count) * plotW + 10;
        ctx.fillText(formatCount(entity.count), countX, y + barInner / 2);
        ctx.restore();
      }
    });

    // "People served" axis label
    ctx.save();
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#3a4459";
    ctx.textAlign = "center";
    const axisLabel = curLang === "zh" ? "可可靠服务的人数（对数尺度）" : "people reliably served (log scale)";
    ctx.fillText(axisLabel, PADDING.left + plotW / 2, PADDING.top + plotH + 36);
    ctx.restore();

    ctx.restore();
  }, []);

  const animate = useCallback(() => {
    animProgress.current += 0.025;
    draw(animProgress.current);
    if (animProgress.current < 1) {
      rafRef.current = requestAnimationFrame(animate);
    } else {
      draw(1);
    }
  }, [draw]);

  const resize = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = container.clientWidth;
    const h = Math.max(320, Math.min(460, w * 0.65));
    dimensionsRef.current = { w, h };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    draw(animProgress.current);
  }, [draw]);

  useEffect(() => {
    const obs = new ResizeObserver(resize);
    if (containerRef.current) obs.observe(containerRef.current);
    resize();
    animProgress.current = 0;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      obs.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [resize, animate]);

  // Redraw on lang change
  useEffect(() => {
    draw(animProgress.current);
  }, [lang, draw]);

  // Redraw on hover change
  useEffect(() => {
    draw(animProgress.current);
  }, [hovered, draw]);

  function hitTest(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const { w, h } = dimensionsRef.current;
    const mx = (e.clientX - rect.left) * (w / rect.width);
    const my = (e.clientY - rect.top) * (h / rect.height);
    const plotH = h - PADDING.top - PADDING.bottom;
    const barH = plotH / COORD_ENTITIES.length;
    const barPad = barH * 0.2;
    for (let i = 0; i < COORD_ENTITIES.length; i++) {
      const y = PADDING.top + i * barH + barPad;
      if (my >= y && my <= y + barH - barPad && mx >= PADDING.left - 140 && mx <= w - PADDING.right + 60) {
        return i;
      }
    }
    return null;
  }

  const activeIndex = selected !== null ? selected : hovered;

  return (
    <div className="holo space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="display text-lg azure-text">
            <T v={{ en: "Scale of Organized Service", zh: "有组织服务的尺度" }} />
          </h3>
          <p className="label-mono silver-text mt-1">
            <T v={{ en: "How many people each form can reliably serve", zh: "每种形式能可靠服务的人数" }} />
          </p>
        </div>
        <span className="label-mono silver-text text-xs px-2 py-1 rounded border border-ink-600">
          <T v={{ en: "logarithmic scale", zh: "对数尺度" }} />
        </span>
      </div>

      <div ref={containerRef} className="w-full">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
          onMouseMove={(e) => { const i = hitTest(e); setHovered(i); }}
          onMouseLeave={() => setHovered(null)}
          onClick={(e) => {
            const i = hitTest(e);
            setSelected(prev => prev === i ? null : i);
          }}
        />
      </div>

      {/* Gloss panel */}
      <div
        className={`transition-all duration-300 overflow-hidden ${activeIndex !== null ? "max-h-32 opacity-100" : "max-h-0 opacity-0"}`}
      >
        {activeIndex !== null && (
          <div className="border-t border-ink-600 pt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 items-start">
            <span
              className="inline-block w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
              style={{ background: COORD_ENTITIES[activeIndex].accent }}
            />
            <div>
              <span className="label-mono" style={{ color: COORD_ENTITIES[activeIndex].accent }}>
                <T v={COORD_ENTITIES[activeIndex].name} />
                {" · "}
                <span className="mono">{formatCount(COORD_ENTITIES[activeIndex].count)}</span>
              </span>
              <p className="text-xs silver-text mt-1 leading-relaxed">
                <T v={COORD_ENTITIES[activeIndex].gloss} />
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Caption */}
      <p className="text-xs silver-text border-t border-ink-600 pt-3 leading-relaxed">
        <span className="mono azure-text">
          <T v={{ en: "Log scale:", zh: "对数尺度：" }} />
        </span>{" "}
        <T v={{
          en: "Each step right is ×10 more people. Equal bar-length differences represent equal multipliers — not equal absolute populations. Hover or click any row to read its gloss.",
          zh: "每向右一格，代表多十倍的人。等长的条形差值，代表等倍率——而非等绝对人口。悬停或点击任意行，读取其注释。",
        }} />
      </p>
    </div>
  );
}
