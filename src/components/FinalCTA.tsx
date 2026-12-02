import { ArrowRight } from "lucide-react";
import { SceneSlot } from "./three/SceneSlot";
import { Reveal } from "./ui/Reveal";

export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-line/60 pb-28 sm:pb-36">
      <div className="relative h-[58svh] min-h-[340px] w-full">
        <SceneSlot variant="cta" className="!absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void" />
      </div>

      <div className="relative mx-auto -mt-16 max-w-5xl px-5 text-center sm:-mt-20 sm:px-8">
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
