import { ArrowRight } from "lucide-react";
import { SceneSlot } from "./three/SceneSlot";
import { Reveal } from "./ui/Reveal";

export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-line/60 pb-28 pt-10 sm:pb-36">
      {/* spotlight */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 -z-10 h-[720px] w-[900px] -translate-x-1/2"
        style={{
          background:
            "radial-gradient(ellipse 38% 60% at 50% 0%, rgba(255,255,255,0.12), rgba(255,255,255,0.03) 45%, transparent 70%)",
        }}
      />
      <div aria-hidden="true" className="absolute left-1/2 top-0 -z-10 h-[520px] w-px -translate-x-1/2 bg-gradient-to-b from-white/30 to-transparent" />

      <SceneSlot variant="cta" className="mx-auto h-[360px] w-full max-w-3xl sm:h-[460px]" />

      <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
        <Reveal>
          <h2 id="cta-title" className="font-display font-medium leading-[0.98] tracking-[-0.045em]">
            <span className="block text-[clamp(1.5rem,3.4vw,2.6rem)] tracking-[-0.03em] text-muted">The future of software engineering</span>
            <span className="metal-text-soft mt-3 block pb-[0.05em] text-[clamp(2.4rem,7vw,5.6rem)]">should be intelligent.</span>
            <span className="metal-text block pb-[0.08em] text-[clamp(2.4rem,7vw,5.6rem)]">And accountable.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mx-auto mt-8 max-w-xl text-[15.5px] leading-relaxed text-muted">
            Exploring the intersection of autonomous development, human judgement, and independent verification.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mx-auto mt-12 flex max-w-xl items-center gap-5">
            <span className="hairline-x flex-1" aria-hidden="true" />
            <a
              href="#demo"
              className="btn-chrome group inline-flex shrink-0 items-center gap-2 rounded-[7px] px-6 py-3.5 text-[14px] font-medium"
            >
              Explore LazyGoose
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <span className="hairline-x flex-1" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
