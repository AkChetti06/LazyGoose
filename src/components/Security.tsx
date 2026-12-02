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
  { label: "Human approval", detail: "Explicit decision checkpoint" },
  { label: "Independent verification", detail: "Evidence and acceptance checks" },
  { label: "Adversarial review", detail: "Failure and abuse scenarios" },
  { label: "Execution boundary", detail: "Isolated runtime" },
  { label: "Scoped permissions", detail: "Least-privilege agent access" },
];

function LayeredCore() {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-[#101010]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
        <span>Verification stack</span><span>Concept / 05 layers</span>
      </div>
      <div className="fine-grid relative grid gap-3 px-4 py-6 sm:px-8">
        {LAYERS.map((layer, i) => (
          <div key={layer.label} className="relative flex items-center gap-4 rounded-[3px] border border-line bg-[#171717] px-4 py-4 shadow-[0_4px_0_#080808]">
            <span className="font-mono text-xs text-steel">L{5-i}</span>
            <div className="min-w-0 flex-1 border-l border-line pl-4">
              <div className="text-sm font-medium text-platinum">{layer.label}</div>
              <div className="mt-1 text-xs text-muted">{layer.detail}</div>
            </div>
            <span className="h-2 w-2 border border-silver/60" aria-hidden="true" />
          </div>
        ))}
      </div>
      <div className="border-t border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Research model · not live telemetry</div>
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
