import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

/* ---------- 01: interconnected computational nodes ---------- */
function NodesVisual() {
  const nodes: [number, number][] = [
    [40, 40], [130, 28], [210, 70], [70, 120], [160, 132], [240, 150], [110, 200], [200, 215],
  ];
  const links: [number, number][] = [
    [0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [6, 7], [5, 7], [1, 3],
  ];
  return (
    <svg viewBox="0 0 280 240" className="h-full w-full" aria-hidden="true">
      {links.map(([a, b], i) => {
        const d = `M ${nodes[a][0]} ${nodes[a][1]} L ${nodes[b][0]} ${nodes[b][1]}`;
        return (
          <g key={i}>
            <path d={d} stroke="#333" strokeWidth={1} />
            <path d={d} stroke="#e5e5e5" strokeWidth={1} strokeDasharray="1 18" className="anim-dash" style={{ animationDuration: `${5 + (i % 3)}s` }} />
            <circle r={1.8} fill="#fff" className="motion-only">
              <animateMotion dur={`${2.4 + (i % 4) * 0.6}s`} repeatCount="indefinite" path={d} begin={`${i * 0.3}s`} />
            </circle>
          </g>
        );
      })}
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={i === 4 ? 11 : 7} fill="url(#p-metal)" stroke="#888" strokeWidth={0.6} />
          {i === 4 && <circle r={17} fill="none" stroke="#666" strokeDasharray="2 3" className="anim-spin-slow" style={{ transformOrigin: "center", transformBox: "fill-box" }} />}
        </g>
      ))}
      <defs>
        <linearGradient id="p-metal" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fafafa" />
          <stop offset="0.5" stopColor="#8a8a8a" />
          <stop offset="1" stopColor="#d0d0d0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---------- 02: circulating feedback loop ---------- */
function LoopVisual() {
  const steps = [
    { x: 18, y: 38, text: "INTENT" },
    { x: 156, y: 38, text: "AGENTS" },
    { x: 156, y: 158, text: "REVIEW" },
    { x: 18, y: 158, text: "FEEDBACK" },
  ];
  return (
    <svg viewBox="0 0 280 240" className="h-full w-full" aria-hidden="true">
      <path d="M120 58H156 M208 78V158 M156 178H120 M69 158V78" fill="none" stroke="#666" strokeWidth="1.2" />
      <path d="M149 54L156 58L149 62 M204 151L208 158L212 151 M127 174L120 178L127 182 M65 85L69 78L73 85" fill="none" stroke="#bbb" />
      {steps.map(s => <g key={s.text}><rect x={s.x} y={s.y} width="102" height="40" rx="3" fill="#151515" stroke="#555" /><text x={s.x+51} y={s.y+23} textAnchor="middle" fontSize="9" fill="#ddd" className="font-mono">{s.text}</text></g>)}
      <rect x="91" y="99" width="98" height="36" rx="3" fill="#222" stroke="#888" />
      <text x="140" y="121" textAnchor="middle" fontSize="8" letterSpacing="1" fill="#ddd" className="font-mono">HUMAN</text>
      <path d="M140 78V99 M140 135V158" stroke="#777" strokeDasharray="3 3" />
    </svg>
  );
}

/* ---------- 03: verification gates scanning code ---------- */
function GatesVisual() {
  const lines = [64, 120, 88, 40, 132, 72, 104, 56, 96, 118];
  return (
    <div className="relative h-full w-full overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 flex flex-col justify-center gap-[9px] pl-8">
        {lines.map((w, i) => (
          <div key={i} className="flex items-center gap-2" style={{ paddingLeft: `${(i % 3) * 14}px` }}>
            <span className="w-4 font-mono text-[8px] text-steel/60">{i + 1}</span>
            <span className="h-[5px] rounded-[1px] bg-graphite" style={{ width: `${w}px` }} />
            {i % 4 === 1 && <span className="h-[5px] w-6 rounded-[1px] bg-steel/50" />}
          </div>
        ))}
      </div>
      {[0, 1, 2].map((g) => (
        <div
          key={g}
          className="absolute bottom-4 top-10 border-l border-silver/30 bg-gradient-to-r from-white/[0.05] to-transparent"
          style={{ left: `${56 + g * 13}%`, width: "11%", transform: `skewY(-8deg)` }}
        >
          <span className="absolute -top-4 left-1 font-mono text-[8px] tracking-[0.16em] text-steel">G{g + 1}</span>
        </div>
      ))}
      <div className="motion-only absolute inset-x-0 top-0 h-[10%]" style={{ animation: "lg-scan-y 4.5s cubic-bezier(0.45,0,0.55,1) infinite" }}>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/80 to-transparent" />
        <div className="h-8 w-full bg-gradient-to-b from-white/[0.07] to-transparent" />
      </div>
    </div>
  );
}

const PRINCIPLES = [
  {
    n: "01",
    title: "Multi-Agent Collaboration",
    body: "Specialised agents collaborate across the software engineering lifecycle, with clearly defined responsibilities.",
    Visual: NodesVisual,
    meta: "ROLE ISOLATION · SCOPED TASKS",
  },
  {
    n: "02",
    title: "Continuous Human Feedback",
    body: "Human guidance remains integrated into the development process rather than being limited to an initial instruction.",
    Visual: LoopVisual,
    meta: "CHECKPOINTS · REDIRECTION",
  },
  {
    n: "03",
    title: "Independent Verification",
    body: "Generated outputs are evaluated through a separate verification process before critical integration decisions.",
    Visual: GatesVisual,
    meta: "SEPARATION · EVIDENCE",
  },
];

export function Principles() {
  return (
    <section aria-labelledby="principles-title" className="relative border-t border-line/60 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionLabel index="03">Core principles</SectionLabel>
            <Reveal>
              <h2 id="principles-title" className="mt-6 max-w-2xl font-display text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-[1] tracking-[-0.04em]">
                <span className="metal-text-soft">Three commitments, held together.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-[14.5px] leading-relaxed text-muted">
              Each principle compensates for a weakness of the others. Collaboration without verification
              compounds errors; verification without human judgement lacks intent.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-3">
          {PRINCIPLES.map(({ n, title, body, Visual, meta }, i) => (
            <Reveal key={n} delay={i * 0.12} className="group relative flex flex-col bg-void">
              <div className="relative h-64 border-b border-line bg-abyss">
                <div className="fine-grid-sm absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
                <div className="relative h-full p-4">
                  <Visual />
                </div>
                <span className="absolute right-4 top-4 font-mono text-[10px] tracking-[0.2em] text-steel">FIG.{n}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <span className="font-mono text-[12px] text-silver">{n} —</span>
                <h3 className="mt-3 font-display text-[1.6rem] leading-tight tracking-[-0.025em] text-platinum">{title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{body}</p>
                <p className="mt-auto pt-8 font-mono text-[9.5px] tracking-[0.2em] text-steel">{meta}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
