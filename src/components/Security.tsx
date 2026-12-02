"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

const OBJECTIVES = [
  { k: "Independent review", v: "Changes are evaluated by a process separate from the one that produced them." },
  { k: "Controlled agent permissions", v: "Each agent receives only the access its assigned task requires." },
  { k: "Human approval checkpoints", v: "Critical decisions wait for an explicit, recorded human decision." },
  { k: "Traceable decisions", v: "Every proposal, finding and approval can be reconstructed after the fact." },
  { k: "Secure execution boundaries", v: "Agent-proposed code runs inside bounded, isolated environments." },
  { k: "Adversarial evaluation", v: "Changes are probed as an attacker would, not only as an author would." },
  { k: "Verification before integration", v: "Nothing is integrated without evidence that it meets the specification." },
];

// Bottom → top: the order a proposed change must clear before integration.
const LAYERS = [
  { label: "Scoped permissions", detail: "Least-privilege agent access" },
  { label: "Execution boundary", detail: "Isolated runtime" },
  { label: "Adversarial review", detail: "Failure and abuse scenarios" },
  { label: "Independent verification", detail: "Evidence and acceptance checks" },
  { label: "Human approval", detail: "Explicit, recorded decision" },
];

const A = 150; // plate half-width (isometric 2:1)
const B = 75; // plate half-depth
const GAP = 58;
const CX = 190;
const BASE = 352;
const plateY = (i: number) => BASE - i * GAP;

function Plate({ i, on }: { i: number; on: boolean }) {
  const y = plateY(i);
  const top = `M ${CX} ${y - B} L ${CX + A} ${y} L ${CX} ${y + B} L ${CX - A} ${y} Z`;
  const side = `M ${CX - A} ${y} L ${CX} ${y + B} L ${CX + A} ${y} L ${CX + A} ${y + 6} L ${CX} ${y + B + 6} L ${CX - A} ${y + 6} Z`;
  // fine etched grid on the plate surface
  const grid: string[] = [];
  for (let k = 1; k < 6; k++) {
    const t = k / 6;
    grid.push(`M ${CX - A + A * t} ${y - B * t} L ${CX + A * t} ${y + B - B * t}`);
    grid.push(`M ${CX + A - A * t} ${y - B * t} L ${CX - A * t} ${y + B - B * t}`);
  }
  return (
    <g style={{ transition: "opacity 600ms" }}>
      <path d={side} fill={on ? "#1d1d1d" : "#0d0d0d"} stroke={on ? "#6a6a6a" : "#262626"} strokeWidth={0.8} style={{ transition: "all 600ms" }} />
      <path d={top} fill={on ? "url(#plate-on)" : "#0b0b0b"} stroke={on ? "#e6e6e6" : "#2e2e2e"} strokeWidth={1} style={{ transition: "all 600ms" }} />
      <path d={grid.join(" ")} stroke={on ? "#5a5a5a" : "#1c1c1c"} strokeWidth={0.6} fill="none" style={{ transition: "stroke 600ms" }} />
      {/* aperture the change passes through */}
      <path
        d={`M ${CX} ${y - 14} L ${CX + 28} ${y} L ${CX} ${y + 14} L ${CX - 28} ${y} Z`}
        fill="#050505"
        stroke={on ? "#bdbdbd" : "#333"}
        strokeWidth={0.8}
      />
    </g>
  );
}

/**
 * Layered security boundaries, drawn isometrically. A proposed change (the
 * small cube) rises through each layer in order; a layer lights once cleared.
 * Conceptual — not live telemetry.
 */
function SecurityStack() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 8), 950);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const cleared = reduce ? 5 : Math.min(step, 5);
  const cubeLevel = reduce ? 5 : Math.min(step, 5);
  const cubeY = plateY(cubeLevel) - (cubeLevel === 5 ? 44 : 0) + (cubeLevel === 0 ? 70 : 0) - 16;

  return (
    <div ref={ref} className="relative max-sm:overflow-hidden">
      <svg viewBox="0 20 680 470" className="h-auto w-full max-sm:-ml-[4%] max-sm:w-[205%] max-sm:max-w-none" role="img" aria-labelledby="stack-title stack-desc">
        <title id="stack-title">Layered security boundaries</title>
        <desc id="stack-desc">
          Five stacked layers: scoped permissions, execution boundary, adversarial review, independent verification and
          human approval. A proposed change must clear each in order before integration.
        </desc>
        <defs>
          <linearGradient id="plate-on" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a2a2a" />
            <stop offset="0.55" stopColor="#161616" />
            <stop offset="1" stopColor="#222" />
          </linearGradient>
        </defs>
        {/* the vertical route every change takes */}
        <path d={`M ${CX} ${BASE + 110} V ${plateY(4) - 70}`} stroke="#2a2a2a" strokeWidth={1} strokeDasharray="2 5" />
        {LAYERS.map((_, i) => (
          <Plate key={i} i={i} on={i < cleared} />
        ))}
        {/* the change: a small isometric cube */}
        <g style={{ transform: `translateY(${cubeY}px)`, transition: reduce ? undefined : "transform 800ms cubic-bezier(0.22,1,0.36,1)" }}>
          <path d={`M ${CX} -10 L ${CX + 14} -3 L ${CX} 4 L ${CX - 14} -3 Z`} fill="#f2f2f2" />
          <path d={`M ${CX - 14} -3 L ${CX} 4 L ${CX} 18 L ${CX - 14} 11 Z`} fill="#9a9a9a" />
          <path d={`M ${CX + 14} -3 L ${CX} 4 L ${CX} 18 L ${CX + 14} 11 Z`} fill="#6a6a6a" />
        </g>
        {/* leader lines + labels (an HTML legend replaces these on small screens) */}
        {LAYERS.map((l, i) => {
          const y = plateY(i);
          const on = i < cleared;
          return (
            <g key={l.label} className="max-sm:hidden" style={{ transition: "opacity 600ms" }}>
              <path d={`M ${CX + A + 6} ${y} H ${CX + A + 40}`} stroke={on ? "#9a9a9a" : "#2e2e2e"} strokeWidth={1} />
              <text x={CX + A + 48} y={y - 3} fontSize={12.5} fill={on ? "#f5f5f5" : "#6a6a6a"} style={{ transition: "fill 600ms" }}>
                {l.label}
              </text>
              <text x={CX + A + 48} y={y + 13} fontSize={9.5} letterSpacing={1.2} fill="#5c5c5c" className="font-mono">
                {`L${i + 1} · ${l.detail.toUpperCase()}`}
              </text>
            </g>
          );
        })}
        <text x={CX} y={plateY(4) - 84} textAnchor="middle" fontSize={9.5} letterSpacing={2} fill={cleared >= 5 ? "#e6e6e6" : "#4a4a4a"} className="font-mono" style={{ transition: "fill 600ms" }}>
          INTEGRATION
        </text>
        <text x={CX} y={BASE + 124} textAnchor="middle" fontSize={9.5} letterSpacing={2} fill="#6a6a6a" className="font-mono">
          PROPOSED CHANGE
        </text>
      </svg>
      <ol className="mt-4 grid gap-2 sm:hidden" aria-hidden="true">
        {[...LAYERS].reverse().map((l) => {
          const i = LAYERS.indexOf(l);
          const on = i < cleared;
          return (
            <li key={l.label} className="flex items-baseline gap-3 border-b border-line/60 pb-2">
              <span className={`font-mono text-[10px] ${on ? "text-silver" : "text-steel"}`}>L{i + 1}</span>
              <span className={`text-[13px] transition-colors duration-500 ${on ? "text-platinum" : "text-muted"}`}>{l.label}</span>
              <span className="ml-auto text-right text-[11px] text-steel">{l.detail}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-steel">Conceptual model · not live telemetry</p>
    </div>
  );
}

export function Security() {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={ref}
      id="security"
      onPointerMove={onMove}
      aria-labelledby="security-title"
      className="relative overflow-hidden border-t border-line/60 bg-abyss py-28 sm:py-36"
    >
      <div aria-hidden="true" className="pointer-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionLabel index="04">Security</SectionLabel>
        <Reveal>
          <h2 id="security-title" className="mt-6 max-w-4xl font-display text-[clamp(2.3rem,5.6vw,4.4rem)] font-medium leading-[0.98] tracking-[-0.045em]">
            <span className="block text-platinum">Security is not an afterthought.</span>
            <span className="metal-text block">It is part of the architecture.</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <SecurityStack />
          </Reveal>

          <div>
            <p className="mb-6 inline-flex items-center gap-2 border-l border-silver/40 pl-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted">
              Design objectives — research targets, not implemented guarantees
            </p>
            <ul className="divide-y divide-line border-y border-line">
              {OBJECTIVES.map((o, i) => (
                <Reveal as="li" key={o.k} delay={i * 0.04} className="group grid grid-cols-[2.25rem_1fr] gap-3 py-4">
                  <span className="pt-0.5 font-mono text-[11px] text-steel">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[15px] font-medium text-platinum">{o.k}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{o.v}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
