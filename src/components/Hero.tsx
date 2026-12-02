"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { SceneSlot } from "./three/SceneSlot";

const ease = [0.22, 1, 0.36, 1] as const;

const STAGES = [
  { n: "01", label: "Agent output", at: 0.18 },
  { n: "02", label: "Independent verification", at: 0.42 },
  { n: "03", label: "Human approval", at: 0.66 },
];

/**
 * Full-bleed hero. The stage stays pinned for one extra viewport of normal
 * scrolling; over that distance the sculpture is swept by a verification
 * plane and the three gates behind it energise in sequence.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const s = STAGES.reduce((acc, st, i) => (v >= st.at ? i : acc), -1);
    setStage(s);
  });

  const copyOpacity = useTransform(scrollYProgress, [0, 0.32], [1, reduced ? 1 : 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.32], [0, reduced ? 0 : -40]);
  const sweepOpacity = useTransform(scrollYProgress, [0.22, 0.36, 0.92, 1], [0, 1, 1, reduced ? 1 : 0.6]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: reduced ? { duration: 0 } : { duration: 1.1, delay, ease },
  });

  return (
    <section ref={ref} id="overview" aria-labelledby="hero-title" className="relative h-[185svh] bg-void">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <SceneSlot variant="hero" className="!absolute inset-0" />
        {/* edge falloff so the stage melts into the page */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-[42%] bg-gradient-to-r from-void/80 to-transparent lg:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-void via-void/70 to-transparent lg:hidden" />

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-24 sm:px-8 lg:justify-center lg:pb-0">
          <motion.div style={{ opacity: copyOpacity, y: copyY }} className="max-w-[40rem]">
            <motion.p
              {...rise(0.1)}
              className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.22em] text-muted"
            >
              <span className="inline-block h-1.5 w-1.5 bg-silver" aria-hidden="true" />
              Multi-agent software engineering
              <span className="text-steel" aria-hidden="true">/</span>
              Security by design
            </motion.p>
            <h1
              id="hero-title"
              className="font-display text-[clamp(3.3rem,9.4vw,8.6rem)] font-medium leading-[0.9] tracking-[-0.055em]"
            >
              <motion.span {...rise(0.22)} className="metal-text block pb-[0.05em] pr-[0.06em]">
                Autonomy.
              </motion.span>
              <motion.span
                {...rise(0.36)}
                className="block pb-[0.08em] pr-[0.06em] text-[0.5em] tracking-[-0.04em] text-silver sm:whitespace-nowrap"
              >
                <span className="metal-text-soft">With accountability.</span>
              </motion.span>
            </h1>
            <motion.p {...rise(0.52)} className="mt-8 max-w-[31rem] text-[15.5px] leading-relaxed text-muted sm:text-[17px]">
              LazyGoose explores a new paradigm in software engineering, where autonomous AI agents collaborate, human
              feedback continuously guides development, and independent verification evaluates every critical step.
            </motion.p>
            <motion.div {...rise(0.66)} className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href="#architecture"
                className="btn-chrome group inline-flex items-center justify-center gap-2 rounded-[6px] px-5 py-3.5 text-[14px] font-medium"
              >
                Explore the Architecture
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a
                href="#research"
                className="btn-ghost inline-flex items-center justify-center rounded-[6px] px-5 py-3.5 text-[14px] text-silver transition-colors"
              >
                View Research
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Pinned sweep caption: explains what the visitor is watching. */}
        <motion.div
          style={{ opacity: sweepOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14"
        >
          <p className="max-w-md font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.15] tracking-[-0.03em] text-platinum">
            Every critical step is evaluated
            <span className="text-steel"> by a process that did not produce it.</span>
          </p>
          <ol className="mt-6 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[10.5px] uppercase tracking-[0.18em]">
            {STAGES.map((s, i) => (
              <li
                key={s.n}
                className={`flex items-center gap-2.5 transition-colors duration-500 ${i <= stage ? "text-platinum" : "text-steel"}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-px w-6 transition-colors duration-500 ${i <= stage ? "bg-platinum" : "bg-line"}`}
                />
                {s.n} {s.label}
              </li>
            ))}
          </ol>
        </motion.div>

        <motion.p
          {...rise(1.1)}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-6 hidden font-mono text-[10px] tracking-[0.18em] text-steel md:block"
        >
          FIG. 00 — LAZYGOOSE, AT REST · CERAMIC / TITANIUM
        </motion.p>
      </div>
    </section>
  );
}
