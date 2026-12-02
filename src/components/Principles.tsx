import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

/** A signal packet running along an SVG route (normalised with pathLength=100). */
function Signal({ d, dur, delay = 0 }: { d: string; dur: number; delay?: number }) {
  return (
    <path
      d={d}
      pathLength={100}
      fill="none"
      stroke="#f5f5f5"
      strokeWidth={1.6}
      strokeLinecap="round"
      className="route-signal motion-only"
      style={
        {
          strokeDasharray: "3 97",
          "--route-len": "-100",
          "--route-dur": `${dur}s`,
          animationDelay: `${delay}s`,
        } as React.CSSProperties
      }
    />
  );
}

function Module({ x, y, w, h, label, strong = false }: { x: number; y: number; w: number; h: number; label: string; strong?: boolean }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={3} fill={strong ? "#1a1a1a" : "#111"} stroke={strong ? "#a8a8a8" : "#3a3a3a"} />
      {/* port ticks */}
      <path d={`M ${x - w / 2 + 6} ${y - h / 2} v 3 M ${x + w / 2 - 6} ${y - h / 2} v 3`} stroke="#555" />
      <text x={x} y={y + 3} textAnchor="middle" fontSize={7.5} letterSpacing={1} fill={strong ? "#f0f0f0" : "#b5b5b5"} className="font-mono">
        {label}
      </text>
    </g>
  );
}

/* ---------- 01: multi-agent network on orthogonal buses ---------- */
function NodesVisual() {
  const routes = [
    "M 140 106 V 62 H 95",
    "M 140 106 V 62 H 185",
    "M 140 134 V 178 H 95",
    "M 140 134 V 178 H 185",
    "M 62 74 V 166",
    "M 218 74 V 166",
  ];
  return (
    <svg viewBox="0 0 280 240" className="h-full w-full" aria-hidden="true">
      {routes.map((d) => (
        <path key={d} d={d} fill="none" stroke="#2e2e2e" strokeWidth={1} />
      ))}
      {routes.map((d, i) => (
        <Signal key={`s-${d}`} d={d} dur={2.6 + (i % 3) * 0.5} delay={i * 0.45} />
      ))}
      <Module x={140} y={120} w={88} h={28} label="ORCHESTRATOR" strong />
      <Module x={62} y={62} w={66} h={24} label="PLAN" />
      <Module x={218} y={62} w={66} h={24} label="IMPLEMENT" />
      <Module x={62} y={178} w={66} h={24} label="SECURITY" />
      <Module x={218} y={178} w={66} h={24} label="TEST" />
      <text x={140} y={222} textAnchor="middle" fontSize={7.5} letterSpacing={1.6} fill="#5c5c5c" className="font-mono">
        SCOPED ROLES · ROUTED MESSAGES
      </text>
    </svg>
  );
}

/* ---------- 02: feedback circuit with a human checkpoint ---------- */
function LoopVisual() {
  const loop = "M 70 60 H 210 V 170 H 70 Z";
  return (
    <svg viewBox="0 0 280 240" className="h-full w-full" aria-hidden="true">
      <path d={loop} fill="none" stroke="#2e2e2e" strokeWidth={1} />
      <Signal d={loop} dur={6} />
      <Signal d={loop} dur={6} delay={3} />
      <Module x={70} y={60} w={64} h={24} label="INTENT" />
      <Module x={210} y={60} w={64} h={24} label="AGENTS" />
      <Module x={210} y={170} w={64} h={24} label="EVIDENCE" />
      {/* the human checkpoint: a gate every cycle must pass */}
      <g>
        <rect x={38} y={155} width={64} height={30} rx={3} fill="#1b1b1b" stroke="#d6d6d6" />
        <path d="M 46 160 v 20 M 94 160 v 20" stroke="#d6d6d6" strokeWidth={1.4} />
        <text x={70} y={173} textAnchor="middle" fontSize={8.5} letterSpacing={1.4} fill="#f5f5f5" className="font-mono">
          HUMAN
        </text>
      </g>
      <path d="M 136 56 l 6 4 l -6 4 M 206 112 l 4 6 l 4 -6 M 144 166 l -6 4 l 6 4 M 66 118 l 4 -6 l 4 6" fill="none" stroke="#8a8a8a" />
      <text x={140} y={222} textAnchor="middle" fontSize={7.5} letterSpacing={1.6} fill="#5c5c5c" className="font-mono">
        EVERY CYCLE PASSES A HUMAN CHECKPOINT
      </text>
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
