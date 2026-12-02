import { Reveal, Rule } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

const CHALLENGES = [
  {
    title: "Unverified generated code",
    body: "Code that compiles and reads plausibly can still be wrong. Without an explicit verification step, plausibility is mistaken for correctness.",
    tag: "CORRECTNESS",
  },
  {
    title: "Security vulnerabilities",
    body: "Generated changes can introduce injection paths, unsafe defaults, leaked secrets or excessive permissions — often in code no one asked to touch.",
    tag: "SECURITY",
  },
  {
    title: "Compounding agent errors",
    body: "When agents build on each other's output, a small early mistake becomes the foundation for every later step.",
    tag: "PROPAGATION",
  },
  {
    title: "Insufficient human oversight",
    body: "A single prompt at the start is not oversight. Humans need meaningful checkpoints where their judgement can still change the outcome.",
    tag: "OVERSIGHT",
  },
  {
    title: "Unreliable self-evaluation",
    body: "A model asked to grade its own work shares the blind spots that produced it. Evaluation needs a separate vantage point.",
    tag: "EVALUATION",
  },
  {
    title: "Lack of traceability",
    body: "If no one can reconstruct why a change was made, by which agent, and who approved it, accountability is impossible.",
    tag: "ACCOUNTABILITY",
  },
];

export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="relative border-t border-line/60 bg-abyss py-28 sm:py-36">
      <div className="mx-auto grid max-w-6xl gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.35fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionLabel index="02">The problem</SectionLabel>
          <Reveal>
            <h2 id="problem-title" className="mt-6 font-display text-[clamp(2.3rem,5.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">
              <span className="block text-platinum">Generating code is easy.</span>
              <span className="block text-steel">Establishing trust is harder.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-muted">
              Autonomous agents can now produce large volumes of code quickly. The open question is not
              whether they can write it — it is how anyone can know when to trust what they wrote.
            </p>
          </Reveal>
          <div aria-hidden="true" className="mt-12 hidden font-mono text-[10px] leading-6 tracking-[0.18em] text-steel lg:block">
            <div>{"// FAILURE MODES UNDER STUDY"}</div>
            <div>{`// COUNT: ${String(CHALLENGES.length).padStart(2, "0")}`}</div>
          </div>
        </div>

        <ol className="relative">
          {CHALLENGES.map((c, i) => (
            <li key={c.title} className="relative">
              <Rule />
              <Reveal delay={0.05} className="grid grid-cols-[3.5rem_1fr] gap-x-4 py-8 sm:grid-cols-[4.5rem_1fr_auto] sm:py-10">
                <span className="font-mono text-[12px] text-steel">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-[1.45rem] leading-tight tracking-[-0.02em] text-platinum sm:text-[1.7rem]">
                    {c.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-muted">{c.body}</p>
                </div>
                <span className="col-start-2 mt-4 self-start font-mono text-[9.5px] tracking-[0.22em] text-steel sm:col-start-3 sm:mt-1.5">
                  {c.tag}
                </span>
              </Reveal>
            </li>
          ))}
          <li aria-hidden="true">
            <Rule />
          </li>
        </ol>
      </div>
    </section>
  );
}
