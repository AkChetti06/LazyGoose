"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SceneSlot } from "./three/SceneSlot";

const ease = [0.22, 1, 0.36, 1] as const;
export function Hero() {
  const reduced = useReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: reduced ? { duration: 0 } : { duration: 0.65, delay, ease },
  });
  return (
    <section id="overview" aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line bg-void pb-14 pt-28 sm:pt-36 lg:pb-24 lg:pt-40">
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <motion.p {...rise(0.05)} className="mb-7 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span className="h-2 w-2 bg-silver" aria-hidden="true" /> Research / Software engineering
            </motion.p>
            <h1 id="hero-title" className="font-display text-[clamp(3.05rem,6.6vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.06em]">
              <motion.span {...rise(0.12)} className="block text-platinum">Autonomy.</motion.span>
              <motion.span {...rise(0.2)} className="mt-2 block text-[0.66em] tracking-[-0.045em] text-silver">With accountability.</motion.span>
            </h1>
            <motion.p {...rise(0.3)} className="mt-7 max-w-lg text-[16px] leading-relaxed text-muted sm:text-[17px]">
              LazyGoose explores a new paradigm in software engineering, where autonomous AI agents collaborate, human feedback continuously guides development, and independent verification evaluates every critical step.
            </motion.p>
            <motion.div {...rise(0.38)} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#architecture" className="btn-chrome group inline-flex items-center justify-center gap-2 rounded-[5px] px-5 py-3.5 text-[14px] font-medium">
                Explore the Architecture <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a href="#research" className="btn-ghost inline-flex items-center justify-center rounded-[5px] px-5 py-3.5 text-[14px] text-silver">View Research</a>
            </motion.div>
          </div>
          <motion.div {...rise(0.25)} className="overflow-hidden rounded-md border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <span>LG / Emblem study</span><span>01 — CAD</span>
            </div>
            <div className="fine-grid relative h-[310px] bg-[#101010] sm:h-[410px]">
              <span className="absolute left-3 top-3 h-3 w-3 border-l border-t border-steel/60" aria-hidden="true" />
              <span className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-steel/60" aria-hidden="true" />
              <SceneSlot variant="hero" className="h-full w-full" />
            </div>
            <div className="grid grid-cols-3 divide-x divide-line border-t border-line text-[10px] font-mono text-muted">
              {["Agent collaboration", "Human feedback", "Verification"].map((label, i) => <div key={label} className="px-3 py-3"><span className="mb-1 block text-steel">0{i + 1}</span><span className="text-silver">{label}</span></div>)}
            </div>
          </motion.div>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
          {[
            ["01", "Specialised agents", "Collaborative software development"],
            ["02", "Human-in-the-loop", "Continuous guidance and approval"],
            ["03", "Independent verification", "Evidence before integration"],
          ].map(([n, title, detail]) => <div key={n} className="bg-abyss p-4 sm:p-5"><span className="font-mono text-[10px] text-steel">{n} /</span><h2 className="mt-2 text-sm font-medium text-platinum">{title}</h2><p className="mt-1 text-xs text-muted">{detail}</p></div>)}
        </div>
      </div>
    </section>
  );
}
