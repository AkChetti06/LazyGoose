import { ArrowUpRight } from "lucide-react";
import { REPO_URL } from "@/lib/goose";
import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";
import { GithubIcon } from "./ui/GithubIcon";

const AREAS = [
  {
    code: "R.01",
    title: "Multi-agent software engineering",
    q: "How should responsibilities be divided between agents so that errors are contained rather than compounded?",
  },
  {
    code: "R.02",
    title: "Human-in-the-loop systems",
    q: "Where in the lifecycle does human judgement change outcomes most, and how can checkpoints stay lightweight?",
  },
  {
    code: "R.03",
    title: "AI security",
    q: "What new attack surfaces appear when agents write, review and execute code with delegated permissions?",
  },
  {
    code: "R.04",
    title: "Independent verification",
    q: "What degree of separation between producer and verifier is needed for evaluation to be meaningful?",
  },
  {
    code: "R.05",
    title: "Software reliability",
    q: "Can verification evidence be made specific enough to predict whether a change will hold up in practice?",
  },
  {
    code: "R.06",
    title: "Evaluation and accountability",
    q: "How should decisions be recorded so that every integrated change can be traced to an agent and an approver?",
  },
];

const OUTPUTS = [
  { k: "Research documentation", d: "Project scope, terminology and design rationale." },
  { k: "Methodology", d: "How workflows, agents and verifiers will be evaluated." },
  { k: "Technical reports", d: "Architecture and security design write-ups." },
  { k: "Findings", d: "Results will be published here once they exist." },
];

export function Research() {
  return (
    <section id="research" aria-labelledby="research-title" className="relative border-t border-line/60 bg-abyss py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <SectionLabel index="06">Research</SectionLabel>
            <Reveal>
              <h2 id="research-title" className="mt-6 font-display text-[clamp(2.2rem,5vw,3.9rem)] font-medium leading-[1] tracking-[-0.04em]">
                <span className="metal-text-soft">Towards trustworthy autonomous software engineering.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="text-[15px] leading-relaxed text-muted">
              LazyGoose is an early-stage research project. Its aim is to study how multi-agent systems can
              produce software that people can reasonably trust — by combining role separation, continuous human
              feedback and verification that is independent of generation.
            </p>
          </Reveal>
        </div>

        {/* focus areas */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((a, i) => (
            <Reveal key={a.code} delay={(i % 3) * 0.08} className="group relative bg-abyss p-7 transition-colors duration-500 hover:bg-surface">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-steel">
                <span>{a.code}</span>
                <span className="h-px w-10 bg-line transition-all duration-500 group-hover:w-16 group-hover:bg-silver/50" aria-hidden="true" />
              </div>
              <h3 className="mt-8 font-display text-[1.35rem] leading-tight tracking-[-0.02em] text-platinum">{a.title}</h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                <span className="mr-1.5 font-mono text-[10px] tracking-[0.16em] text-steel">OPEN QUESTION</span>
                {a.q}
              </p>
            </Reveal>
          ))}
        </div>

        {/* publications ledger */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <h3 className="font-display text-2xl tracking-[-0.02em] text-platinum">Publications &amp; documentation</h3>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-muted">
              Nothing has been published yet. This ledger will list reports and results as they are released —
              no entry will appear here before the work it describes exists.
            </p>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost group mt-8 inline-flex items-center gap-3 rounded-[7px] px-4 py-3 text-[13px] text-silver"
            >
              <GithubIcon className="h-4 w-4" />
              Follow the repository
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Reveal>

          <Reveal delay={0.1}>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Planned research outputs and their status</caption>
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.2em] text-steel">
                  <th scope="col" className="py-3 pr-4 font-normal">Output</th>
                  <th scope="col" className="hidden py-3 pr-4 font-normal sm:table-cell">Scope</th>
                  <th scope="col" className="py-3 text-right font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {OUTPUTS.map((o) => (
                  <tr key={o.k} className="border-b border-line/70">
                    <th scope="row" className="py-4 pr-4 text-[14px] font-normal text-platinum">
                      {o.k}
                      <span className="mt-1 block text-[12.5px] text-muted sm:hidden">{o.d}</span>
                    </th>
                    <td className="hidden py-4 pr-4 text-[13px] text-muted sm:table-cell">{o.d}</td>
                    <td className="py-4 text-right">
                      <span className="inline-block whitespace-nowrap border border-line px-2 py-1 font-mono text-[9.5px] tracking-[0.18em] text-steel">
                        FORTHCOMING
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
