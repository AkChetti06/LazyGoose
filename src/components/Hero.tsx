"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { SceneSlot } from "./three/SceneSlot";
import { Crosshair } from "./ui/SectionLabel";

const LABELS = [
  { text: "HUMAN_IN_THE_LOOP", cls: "right-[6%] top-[24%]" },
  { text: "VERIFICATION_LAYER", cls: "right-[30%] bottom-[22%]" },
  { text: "MULTI_AGENT_SYSTEM", cls: "right-[4%] bottom-[34%]" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  // initial/animate stay identical on server and client (no hydration mismatch);
  // reduced motion only collapses the transition to an instant change.
  const rise = (d: number) => ({
    initial: { opacity: 0, y: 24, filter: "blur(8px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: reduce ? { duration: 0 } : { duration: 1.1, delay: d, ease },
  });

  return (
    <section
      ref={ref}
      id="overview"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-16 pt-28 md:items-center md:pb-0"
    >
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-void" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_60%_55%_at_70%_45%,rgba(255,255,255,0.07),transparent_70%)]"
      />
      <SceneSlot variant="hero" className="!absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-void"
      />

      {/* Conceptual interface labels (decorative, not live telemetry) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 hidden lg:block">
        {LABELS.map((l, i) => (
          <motion.div
            key={l.text}
            className={`absolute flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-steel ${l.cls}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.2, delay: 1.4 + i * 0.25 }}
          >
            <Crosshair />
            <span className="border-l border-line pl-2">{l.text}</span>
          </motion.div>
        ))}
        <div className="absolute left-6 top-28 font-mono text-[10px] leading-5 tracking-[0.18em] text-steel/80">
          <div>SYS / CONCEPT</div>
          <div>REF 0x4C47</div>
        </div>
        <div className="absolute bottom-8 right-6 font-mono text-[10px] tracking-[0.18em] text-steel/80">
          SCROLL ↓
        </div>
      </div>

      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative mx-auto w-full max-w-6xl px-5 sm:px-8"
      >
        <div className="max-w-[54rem]">
          <motion.p
            {...rise(0.1)}
            className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.24em] text-muted sm:text-[11px]"
          >
            <span className="inline-block h-1.5 w-1.5 bg-silver" aria-hidden="true" />
            Multi-agent software engineering
            <span className="text-steel" aria-hidden="true">/</span>
            Security by design
          </motion.p>

          <h1
            id="hero-title"
            className="font-display text-[clamp(3.4rem,11vw,9.5rem)] font-medium leading-[0.88] tracking-[-0.055em]"
          >
            <motion.span {...rise(0.25)} className="metal-text block pb-[0.06em] pr-[0.08em]">
              Autonomy.
            </motion.span>
            <motion.span {...rise(0.42)} className="block pb-[0.08em] pr-[0.08em] text-[0.5em] tracking-[-0.045em] text-silver/90 sm:whitespace-nowrap">
              <span className="metal-text-soft">With accountability.</span>
            </motion.span>
          </h1>

          <motion.p
            {...rise(0.6)}
            className="mt-8 max-w-[34rem] text-[15.5px] leading-relaxed text-muted sm:text-[17px]"
          >
            LazyGoose explores a new paradigm in software engineering, where autonomous AI agents
            collaborate, human feedback continuously guides development, and independent verification
            evaluates every critical step.
          </motion.p>

          <motion.div {...rise(0.75)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#architecture"
              className="btn-chrome group inline-flex items-center justify-center gap-2 rounded-[7px] px-5 py-3.5 text-[14px] font-medium"
            >
              Explore the Architecture
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href="#research"
              className="btn-ghost inline-flex items-center justify-center gap-2 rounded-[7px] px-5 py-3.5 text-[14px] text-silver transition-colors"
            >
              View Research
            </a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
