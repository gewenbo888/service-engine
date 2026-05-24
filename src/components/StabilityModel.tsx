"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { PILLARS, PROFILES } from "./content";

type ProfileKey = "tribal" | "imperial" | "welfare" | "fragile";

export default function StabilityModel() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Set<ProfileKey>>(new Set(["tribal", "imperial", "welfare", "fragile"]));
  const [hoveredPillar, setHoveredPillar] = useState<number | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<number | null>(null);
  const animProgress = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dimensionsRef = useRef({ w: 560, h: 420 });
  const hoveredRef = useRef<number | null>(null);
  const activeRef = useRef(active);
  const langRef = useRef(lang);

  hoveredRef.current = hoveredPillar;
  activeRef.current = active;
  langRef.current = lang;

  const N = PILLARS.length;
  const TWO_PI = Math.PI * 2;

  function getAxisPoints(cx: number, cy: number, radius: number) {
    return PILLARS.map((_, i) => {
      const angle = (i / N) * TWO_PI - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        angle,
      };
    });
  }

  function getPolygonPoints(cx: number, cy: number, radius: number, values: number[], progress: number) {
    return values.map((v, i) => {
      const angle = (i / N) * TWO_PI - Math.PI / 2;
      const r = (v / 100) * radius * Math.min(progress, 1);
      return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
    });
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

    const cx = w / 2;
    const cy = h * 0.49;
    const maxR = Math.min(w, h) * 0.34;
    const curLang = langRef.current;
    const curHovered = hoveredRef.current;
    const curActive = activeRef.current;

    // Concentric grid rings (20, 40, 60, 80, 100)
    for (let ring = 1; ring <= 5; ring++) {
      const r = (ring / 5) * maxR;
      ctx.save();
      ctx.strokeStyle = ring === 5 ? "rgba(46,64,97,0.9)" : "rgba(46,64,97,0.4)";
      ctx.lineWidth = ring === 5 ? 1 : 0.5;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const angle = (i / N) * TWO_PI - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      // Ring label at top right
      ctx.font = "9px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(59,68,89,0.7)";
      ctx.textAlign = "left";
      ctx.fillText(String(ring * 20), cx + r * 0.12, cy - r + 3);
      ctx.restore();
    }

    // Axis spokes
    const axes = getAxisPoints(cx, cy, maxR);
    axes.forEach(({ x, y }, i) => {
      ctx.save();
      ctx.strokeStyle = curHovered === i ? "rgba(79,147,245,0.5)" : "rgba(46,64,97,0.6)";
      ctx.lineWidth = curHovered === i ? 1.5 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
    });

    // Profile polygons (draw in reverse so welfare (best) is on top)
    const drawOrder: ProfileKey[] = ["fragile", "tribal", "imperial", "welfare"];
    drawOrder.forEach((key) => {
      if (!curActive.has(key)) return;
      const profile = PROFILES.find(p => p.key === key)!;
      const values = PILLARS.map(p => p[key]);
      const pts = getPolygonPoints(cx, cy, maxR, values, progress);

      ctx.save();
      ctx.beginPath();
      pts.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.closePath();
      ctx.fillStyle = profile.accent + "28";
      ctx.fill();
      ctx.strokeStyle = profile.accent + "cc";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dots at vertices
      pts.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, TWO_PI);
        ctx.fillStyle = profile.accent;
        ctx.fill();
      });
      ctx.restore();
    });

    // Center dot
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, TWO_PI);
    ctx.fillStyle = "#2e4061";
    ctx.fill();
    ctx.restore();

    // Axis labels
    const labelR = maxR + 22;
    axes.forEach(({ angle }, i) => {
      const x = cx + Math.cos(angle) * labelR;
      const y = cy + Math.sin(angle) * labelR;
      const isH = curHovered === i;
      const pillar = PILLARS[i];

      ctx.save();
      ctx.font = isH
        ? `600 12px 'Inter', sans-serif`
        : `400 11px 'Inter', sans-serif`;
      ctx.fillStyle = isH ? "#f4f8ff" : "#8b9ab8";
      ctx.textAlign = Math.cos(angle) > 0.1 ? "left" : Math.cos(angle) < -0.1 ? "right" : "center";
      ctx.textBaseline = Math.sin(angle) > 0.1 ? "top" : Math.sin(angle) < -0.1 ? "bottom" : "middle";

      const labelText = (curLang === "zh" ? pillar.name.zh : pillar.name.en);
      const symText = pillar.sym;
      ctx.fillText(`${symText} · ${labelText}`, x, y);
      ctx.restore();
    });

    ctx.restore();
  }, []);

  const animate = useCallback(() => {
    animProgress.current += 0.03;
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
    const h = Math.max(340, Math.min(460, w * 0.75));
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

  useEffect(() => {
    draw(animProgress.current);
  }, [lang, active, hoveredPillar, draw]);

  function hitTestPillar(e: React.MouseEvent<HTMLCanvasElement>): number | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const { w, h } = dimensionsRef.current;
    const mx = (e.clientX - rect.left) * (w / rect.width);
    const my = (e.clientY - rect.top) * (h / rect.height);
    const cx = w / 2;
    const cy = h * 0.49;
    const maxR = Math.min(w, h) * 0.34;
    const labelR = maxR + 30;
    for (let i = 0; i < N; i++) {
      const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
      const ax = cx + Math.cos(angle) * labelR;
      const ay = cy + Math.sin(angle) * labelR;
      const dist = Math.sqrt((mx - ax) ** 2 + (my - ay) ** 2);
      if (dist < 32) return i;
    }
    return null;
  }

  function toggleProfile(key: ProfileKey) {
    setActive(prev => {
      const next = new Set(prev);
      if (next.has(key) && next.size > 1) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const displayPillar = selectedPillar !== null ? selectedPillar : hoveredPillar;

  return (
    <div className="holo space-y-4">
      <div>
        <h3 className="display text-lg azure-text">
          <T v={{ en: "Civilizational Stability Model", zh: "文明稳定性模型" }} />
        </h3>
        <p className="label-mono silver-text mt-1">
          <T v={{ en: "8-axis radar across four societal profiles", zh: "四种社会形态的8轴雷达图" }} />
        </p>
      </div>

      {/* Toggle buttons */}
      <div className="flex flex-wrap gap-2">
        {PROFILES.map(profile => (
          <button
            key={profile.key}
            onClick={() => toggleProfile(profile.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-200 ${
              active.has(profile.key)
                ? "border-current opacity-100"
                : "border-ink-600 opacity-40 hover:opacity-60"
            }`}
            style={{ color: active.has(profile.key) ? profile.accent : "#67738f", borderColor: active.has(profile.key) ? profile.accent + "80" : undefined }}
          >
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: active.has(profile.key) ? profile.accent : "#3a4459" }}
            />
            <T v={profile.name} />
          </button>
        ))}
      </div>

      <div ref={containerRef} className="w-full">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
          onMouseMove={(e) => setHoveredPillar(hitTestPillar(e))}
          onMouseLeave={() => setHoveredPillar(null)}
          onClick={(e) => {
            const i = hitTestPillar(e);
            setSelectedPillar(prev => prev === i ? null : i);
          }}
        />
      </div>

      {/* Pillar gloss */}
      <div
        className={`transition-all duration-300 overflow-hidden ${displayPillar !== null ? "max-h-32 opacity-100" : "max-h-0 opacity-0"}`}
      >
        {displayPillar !== null && (
          <div className="border-t border-ink-600 pt-3">
            <p className="label-mono azure-text">
              {PILLARS[displayPillar].sym} · <T v={PILLARS[displayPillar].name} />
            </p>
            <p className="text-xs silver-text mt-1 leading-relaxed">
              <T v={PILLARS[displayPillar].gloss} />
            </p>
            <div className="flex gap-4 mt-2 flex-wrap">
              {PROFILES.filter(p => active.has(p.key)).map(p => (
                <span key={p.key} className="mono text-xs" style={{ color: p.accent }}>
                  <T v={p.name} />: {PILLARS[displayPillar][p.key]}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Formula */}
      <div className="border-t border-ink-600 pt-3">
        <p className="mono text-[10px] silver-text leading-relaxed break-words">
          Civilizational Stability = Infrastructure + Public Trust + Institutional Capacity + Resource Coordination + Education + Healthcare + Crisis Resilience + Collective Participation
        </p>
      </div>
    </div>
  );
}
