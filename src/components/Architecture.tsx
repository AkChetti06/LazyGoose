"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { EDGES, NODES, TALL, WIDE, type ArchNode, type Layout, type NodeKind } from "@/lib/architecture";
import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

const byId = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<string, ArchNode>;

function neighbours(id: string) {
  const s = new Set<string>([id]);
  for (const e of EDGES) {
    if (e.from === id) s.add(e.to);
    if (e.to === id) s.add(e.from);
  }
  return s;
}

function Glyph({ kind, x, y, on }: { kind: NodeKind; x: number; y: number; on: boolean }) {
  const stroke = on ? "#f5f5f5" : "#5a5a5a";
  const fill = on ? "url(#arch-metal-on)" : "url(#arch-metal)";
  if (kind === "human")
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={26} fill="none" stroke={stroke} strokeOpacity={0.5} strokeDasharray="2 4" />
        <circle r={17} fill={fill} stroke={stroke} strokeWidth={1} />
        <circle r={4} fill={on ? "#050505" : "#2a2a2a"} />
      </g>
    );
  if (kind === "gate")
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-22} y={-22} width={44} height={44} transform="rotate(45)" fill={fill} stroke={stroke} />
        <rect x={-13} y={-13} width={26} height={26} transform="rotate(45)" fill="none" stroke={on ? "#050505" : "#3a3a3a"} />
        <path d="M-6 0 L-2 4 L6 -5" fill="none" stroke={on ? "#050505" : "#777"} strokeWidth={1.6} />
      </g>
    );
  if (kind === "control")
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-20} y={-20} width={40} height={40} rx={3} fill={fill} stroke={stroke} />
        <path d="M-10 -4h20M-10 4h20" stroke={on ? "#050505" : "#3a3a3a"} />
      </g>
    );
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${Math.cos(a) * 21},${Math.sin(a) * 21}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points={hex} fill={fill} stroke={stroke} />
      <circle r={5} fill="none" stroke={on ? "#050505" : "#3a3a3a"} />
    </g>
  );
}

function Graph({
  layout,
  active,
  onHover,
  onSelect,
  selected,
  className,
}: {
  layout: Layout;
  active: string;
  selected: string;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const lit = useMemo(() => neighbours(active), [active]);
  const paths = useMemo(
    () => EDGES.map((e) => ({ e, d: layout.curve(e, layout.pos[e.from], layout.pos[e.to]) })),
    [layout],
  );

  return (
    <div className={`relative w-full ${className ?? ""}`} style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="arch-metal" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#3a3a3a" />
            <stop offset="0.5" stopColor="#1a1a1a" />
            <stop offset="1" stopColor="#2c2c2c" />
          </linearGradient>
          <linearGradient id="arch-metal-on" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#a5a5a5" />
            <stop offset="0.6" stopColor="#e8e8e8" />
            <stop offset="1" stopColor="#8a8a8a" />
          </linearGradient>
        </defs>

        {paths.map(({ e, d }, i) => {
          const on = lit.has(e.from) && lit.has(e.to) && (e.from === active || e.to === active);
          const special = e.kind === "loop" || e.kind === "rework";
          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.path
                d={d}
                fill="none"
                stroke={on ? "#c0c0c0" : "#2e2e2e"}
                strokeWidth={on ? 1.3 : 1}
                strokeDasharray={special ? "3 5" : undefined}
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, margin: "-15% 0px" }}
                transition={reduce ? { duration: 0 } : { duration: 1.4, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                style={{ transition: "stroke 300ms, stroke-width 300ms" }}
              />
              {!special && (
                <path
                  d={d}
                  fill="none"
                  stroke="#f5f5f5"
                  strokeOpacity={on ? 0.75 : 0.12}
                  strokeWidth={1}
                  strokeDasharray="1.5 22"
                  className="anim-dash"
                  style={{ transition: "stroke-opacity 300ms" }}
                />
              )}
              <circle r={on ? 2.6 : 1.8} fill="#ffffff" opacity={on ? 1 : 0.35} className="motion-only">
                <animateMotion dur={`${special ? 5.5 : 3 + (i % 4) * 0.5}s`} repeatCount="indefinite" path={d} begin={`${(i * 0.37) % 2}s`} />
              </circle>
            </g>
          );
        })}

        {NODES.map((n) => {
          const [x, y] = layout.pos[n.id];
          return <Glyph key={n.id} kind={n.kind} x={x} y={y} on={lit.has(n.id)} />;
        })}

        {/* Edge annotations */}
        {layout === WIDE && (
          <g className="font-mono" fontSize={9.5} letterSpacing={1.6} fill="#6f6f6f">
            <text x={575} y={10} textAnchor="middle">CONTINUOUS FEEDBACK LOOP</text>
            <text x={640} y={252} textAnchor="middle">REWORK ON REJECT</text>
          </g>
        )}
      </svg>

      {NODES.map((n) => {
        const [x, y] = layout.pos[n.id];
        const isSel = selected === n.id;
        return (
          <button
            key={n.id}
            type="button"
            aria-pressed={isSel}
            aria-controls="arch-detail"
            onMouseEnter={() => onHover(n.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(n.id)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(n.id)}
            className="group absolute flex -translate-x-1/2 -translate-y-[30px] flex-col items-center rounded-md"
            style={{ left: `${(x / layout.w) * 100}%`, top: `${(y / layout.h) * 100}%` }}
          >
            <span className="block h-[60px] w-[60px] rounded-full" aria-hidden="true" />
            <span
              className={`mt-1 w-[7.5rem] text-center font-mono text-[10px] uppercase leading-[1.35] tracking-[0.14em] transition-colors sm:text-[10.5px] ${
                isSel ? "text-platinum" : "text-steel group-hover:text-silver"
              }`}
            >
              {n.label}
            </span>
            <span className="font-mono text-[9px] tracking-[0.2em] text-steel/70">{n.code}</span>
          </button>
        );
      })}
    </div>
  );
}

function Detail({ node }: { node: ArchNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={node.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="grid gap-6 lg:grid-cols-[1fr_1.7fr] lg:gap-10"
      >
        <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-2xl tracking-[-0.02em] text-platinum">{node.label}</h3>
          <span className="font-mono text-[10px] tracking-[0.2em] text-steel">{node.code}</span>
        </div>
        <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{node.responsibility}</p>
        </div>

        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
          <div className="bg-abyss p-4">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Inputs</dt>
            <dd className="mt-2 space-y-1 text-[13px] text-silver">
              {node.inputs.map((i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-steel" aria-hidden="true">→</span>
                  {i}
                </div>
              ))}
            </dd>
          </div>
          <div className="bg-abyss p-4">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Outputs</dt>
            <dd className="mt-2 space-y-1 text-[13px] text-silver">
              {node.outputs.map((i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-steel" aria-hidden="true">←</span>
                  {i}
                </div>
              ))}
            </dd>
          </div>
          <div className="bg-abyss p-4 sm:col-span-2">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Verification requirement</dt>
            <dd className="mt-2 text-[13px] leading-relaxed text-silver">{node.verification}</dd>
          </div>
          <div className="bg-abyss p-4 sm:col-span-2">
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Relationships</dt>
            <dd className="mt-2 text-[13px] leading-relaxed text-silver">{node.relationships}</dd>
          </div>
        </dl>
      </motion.div>
    </AnimatePresence>
  );
}

export function Architecture() {
  const [selected, setSelected] = useState("orch");
  const [hover, setHover] = useState<string | null>(null);
  const active = hover ?? selected;

  return (
    <section id="architecture" aria-labelledby="arch-title" className="relative border-t border-line/60 py-28 sm:py-36">
      <div aria-hidden="true" className="fine-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_50%_40%,black,transparent_75%)]" />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <SectionLabel index="01">System architecture</SectionLabel>
            <Reveal>
              <h2 id="arch-title" className="mt-6 font-display text-[clamp(2.4rem,6vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.045em]">
                <span className="metal-text-soft block">Intelligence is distributed.</span>
                <span className="block text-steel">Trust is engineered.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="text-[15px] leading-relaxed text-muted">
              Work moves from human intent, through specialist agents, to a verifier that did not produce
              it — and back to a human before anything is integrated. Select a node to inspect its role.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-sm border border-line bg-surface/60 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-silver">
              <span className="h-1.5 w-1.5 rounded-full bg-silver anim-pulse" aria-hidden="true" />
              Proposed conceptual architecture
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-6">
          <div className="brushed relative overflow-hidden rounded-[10px] border border-line px-4 py-10 sm:px-8">
            <div className="pointer-events-none absolute left-4 top-3 font-mono text-[9.5px] tracking-[0.2em] text-steel/80">
              FIG.01 — HUMAN INTENT → ORCHESTRATION → SPECIALISTS → VERIFICATION → FEEDBACK → INTEGRATION
            </div>
            <Graph
              layout={WIDE}
              active={active}
              selected={selected}
              onHover={setHover}
              onSelect={setSelected}
              className="mt-4 hidden md:block"
            />
            <Graph
              layout={TALL}
              active={active}
              selected={selected}
              onHover={setHover}
              onSelect={setSelected}
              className="mx-auto mt-6 max-w-[360px] md:hidden"
            />
          </div>

          <aside
            id="arch-detail"
            aria-live="polite"
            className="glass relative rounded-[10px] border border-line p-6 sm:p-8"
          >
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Node inspector</p>
            <Detail node={byId[active]} />
          </aside>
        </div>

        <p className="mt-6 max-w-3xl font-mono text-[11px] leading-relaxed text-steel">
          Note — The LazyGoose repository does not yet contain an agent implementation. Roles, interfaces and
          checkpoints above describe the intended design direction and may change as the research progresses.
        </p>
      </div>
    </section>
  );
}
