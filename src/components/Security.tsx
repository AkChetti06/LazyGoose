"use client";

import { useRef } from "react";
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

const LAYERS = [
  { size: 92, label: "L5 · HUMAN APPROVAL" },
  { size: 76, label: "L4 · INDEPENDENT VERIFICATION" },
  { size: 60, label: "L3 · ADVERSARIAL REVIEW" },
  { size: 45, label: "L2 · EXECUTION BOUNDARY" },
  { size: 31, label: "L1 · SCOPED PERMISSIONS" },
];

function LayeredCore() {
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px]" style={{ perspective: "1200px" }}>
      {LAYERS.map((l, i) => (
        <div
          key={l.label}
          className="absolute left-1/2 top-[42%] rounded-full border"
          style={{
            width: `${l.size}%`,
            aspectRatio: "1",
            transform: `translate(-50%, -50%) rotateX(64deg) translateZ(${(i - 2) * -14}px)`,
            borderColor: `rgba(192,192,192,${0.14 + i * 0.07})`,
            background: `radial-gradient(circle, rgba(255,255,255,${0.012 + i * 0.008}) 55%, rgba(255,255,255,0.05) 100%)`,
            boxShadow: i === 0 ? "0 0 80px -20px rgba(255,255,255,0.12)" : undefined,
          }}
        >
          <div
            className={`absolute inset-[3px] rounded-full border border-dashed border-white/10 ${i % 2 ? "anim-spin-slow" : "anim-spin-slower"}`}
          />
        </div>
      ))}

      {/* scanning ripples travelling outward through every layer */}
      {[0, 1].map((i) => (
        <div
          key={i}
          className="motion-only absolute left-1/2 top-[42%] aspect-square w-[96%] rounded-full border border-white/50"
          style={{
            animation: `lg-ripple 5.2s cubic-bezier(0.3,0.1,0.3,1) ${i * 2.6}s infinite`,
            boxShadow: "0 0 24px rgba(255,255,255,0.18), inset 0 0 24px rgba(255,255,255,0.08)",
            opacity: 0,
          }}
        />
      ))}

      {/* metallic core */}
      <div className="absolute left-1/2 top-[36%] aspect-square w-[17%] -translate-x-1/2 -translate-y-1/2">
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #ffffff 0%, #d9d9d9 14%, #7a7a7a 42%, #1d1d1d 72%, #4a4a4a 100%)",
            boxShadow:
              "0 30px 60px -10px rgba(0,0,0,0.9), 0 0 60px rgba(255,255,255,0.12), inset -6px -10px 24px rgba(0,0,0,0.6)",
          }}
        />
        <div
          className="absolute inset-[-28%] rounded-full border border-silver/20 anim-spin-slow"
          style={{ borderTopColor: "rgba(245,245,245,0.7)" }}
        />
      </div>
      <div className="absolute left-1/2 top-[48%] h-[4%] w-[20%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-md" />

      {/* layer callouts */}
      <ul className="absolute inset-0 hidden font-mono text-[9.5px] tracking-[0.16em] text-steel sm:block" aria-hidden="true">
        {LAYERS.map((l, i) => (
          <li
            key={l.label}
            className="absolute right-0 flex items-center gap-2"
            style={{ top: `${8 + i * 6}%` }}
          >
            <span className="h-px w-6 bg-line sm:w-10" />
            <span className={i === 1 ? "text-silver" : undefined}>{l.label}</span>
          </li>
        ))}
      </ul>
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
            <LayeredCore />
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
