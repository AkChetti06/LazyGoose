"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw, Undo2 } from "lucide-react";
import {
  AGENTS,
  APPROVE_SCRIPT,
  INITIAL,
  MAIN_SCRIPT,
  OBJECTIVE,
  REVISION_SCRIPT,
  TIMELINE,
  type AgentStatus,
  type LogLevel,
  type ScriptEvent,
  type SimState,
} from "@/lib/simulation";
import { Reveal } from "./ui/Reveal";
import { SectionLabel } from "./ui/SectionLabel";

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: "IDLE",
  working: "ACTIVE",
  done: "DONE",
  flagged: "FLAGGED",
  waiting: "WAITING",
};

function StatusDot({ s }: { s: AgentStatus }) {
  const cls =
    s === "working"
      ? "bg-platinum anim-pulse"
      : s === "done"
        ? "bg-silver"
        : s === "flagged"
          ? "border border-platinum bg-transparent"
          : s === "waiting"
            ? "bg-platinum anim-blink"
            : "bg-graphite";
  return <span aria-hidden="true" className={`inline-block h-1.5 w-1.5 rounded-full ${cls}`} />;
}

const LEVEL_TAG: Record<LogLevel, string> = {
  info: "   ",
  warn: "WRN",
  fail: "ERR",
  pass: " OK",
  human: " ◆ ",
};

function Panel({ title, meta, children, className }: { title: string; meta?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col border-line bg-abyss ${className ?? ""}`}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{title}</h3>
        {meta && <div className="font-mono text-[10px] tracking-[0.14em] text-steel">{meta}</div>}
      </div>
      {children}
    </div>
  );
}

export function Demo() {
  const [state, setState] = useState<SimState>(INITIAL);
  const timers = useRef<number[]>([]);
  const logBox = useRef<HTMLDivElement>(null);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const run = useCallback((script: ScriptEvent[]) => {
    clear();
    let acc = 0;
    for (const e of script) {
      acc += e.wait;
      timers.current.push(window.setTimeout(() => setState((s) => e.apply(s)), acc));
    }
  }, []);

  useEffect(() => clear, []);

  useEffect(() => {
    const el = logBox.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.logs.length]);

  const start = () => {
    setState(INITIAL);
    run(MAIN_SCRIPT);
  };
  const reset = () => {
    clear();
    setState(INITIAL);
  };
  const approve = () => run(APPROVE_SCRIPT);
  const revise = () => run(REVISION_SCRIPT);

  const awaiting = state.phase === "awaiting";
  const running = state.phase === "running";

  return (
    <section id="demo" aria-labelledby="demo-title" className="relative border-t border-line/60 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <div>
            <SectionLabel index="05">Engineering demonstration</SectionLabel>
            <Reveal>
              <h2 id="demo-title" className="mt-6 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-[1] tracking-[-0.04em]">
                <span className="metal-text-soft block">One change, end to end.</span>
                <span className="block text-steel">Rejected, revised, then decided by a human.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="text-[14.5px] leading-relaxed text-muted">
              Step through a scripted example of the proposed workflow. Verification is designed to say no —
              and the final decision is always yours.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.05} className="mt-14">
          <div className="overflow-hidden rounded-[10px] border border-line bg-void shadow-[0_40px_120px_-40px_rgba(255,255,255,0.08)]">
            {/* window bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/70 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full border border-steel/60" />
                  <span className="h-2.5 w-2.5 rounded-full border border-steel/60" />
                  <span className="h-2.5 w-2.5 rounded-full border border-steel/60" />
                </div>
                <span className="font-mono text-[11px] text-muted">lazygoose / command-centre</span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-sm border border-silver/30 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-silver">
                Illustrative simulation · scripted · no backend
              </span>
            </div>

            {/* objective */}
            <div className="flex flex-col gap-1 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Objective</span>
              <p className="font-mono text-[12.5px] text-platinum">
                <span className="text-steel">$ </span>
                {OBJECTIVE}
              </p>
            </div>

            <div className="grid gap-px bg-line lg:grid-cols-[250px_1fr_1fr]">
              {/* agents + timeline */}
              <Panel title="Agents" meta={state.round > 0 ? `ROUND ${state.round + 1}` : undefined}>
                <ul className="divide-y divide-line/70">
                  {AGENTS.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] text-platinum">{a.name}</p>
                        <p className="font-mono text-[9.5px] tracking-[0.1em] text-steel">{a.role}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] text-muted">
                        <StatusDot s={state.agents[a.id]} />
                        {STATUS_LABEL[state.agents[a.id]]}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line px-4 py-4">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Timeline</p>
                  <ol className="relative space-y-2.5">
                    <span aria-hidden="true" className="absolute bottom-1 left-[5px] top-1 w-px bg-line" />
                    {TIMELINE.map((t, i) => {
                      const n = i + 1;
                      const done = state.step > n || (state.step === n && state.phase !== "running") || state.phase === "approved";
                      const current = state.step === n && !done;
                      return (
                        <li key={t} className="relative flex items-center gap-3" aria-current={current ? "step" : undefined}>
                          <span
                            aria-hidden="true"
                            className={`relative z-10 grid h-[11px] w-[11px] place-items-center border ${
                              done ? "border-silver bg-silver" : current ? "border-platinum bg-void" : "border-graphite bg-void"
                            }`}
                          >
                            {current && <span className="h-1 w-1 bg-platinum anim-pulse" />}
                          </span>
                          <span className={`text-[12px] ${done ? "text-silver" : current ? "text-platinum" : "text-steel"}`}>{t}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </Panel>

              {/* diff + findings */}
              <Panel
                title="Proposed change"
                meta={state.diff ? `${state.diff.file} · ${state.diff.version}` : "—"}
              >
                <div className="min-h-[220px] overflow-x-auto px-0 py-3 font-mono text-[11.5px] leading-[1.75]">
                  {state.diff ? (
                    <pre className="min-w-max">
                      {state.diff.lines.map((l, i) => (
                        <div
                          key={`${state.diff!.version}-${i}`}
                          className={`flex px-4 ${
                            l.t === "+"
                              ? "border-l-2 border-silver/70 bg-white/[0.045] text-platinum"
                              : l.t === "-"
                                ? "border-l-2 border-steel/40 text-steel line-through decoration-steel/50"
                                : "border-l-2 border-transparent text-muted"
                          }`}
                        >
                          <span className="mr-3 w-3 select-none text-steel">{l.t === " " ? "" : l.t}</span>
                          <span>{l.s || " "}</span>
                        </div>
                      ))}
                    </pre>
                  ) : (
                    <p className="px-4 pt-14 text-center text-[11px] tracking-[0.12em] text-steel">
                      NO CHANGE PROPOSED YET
                    </p>
                  )}
                </div>
                <div className="border-t border-line px-4 py-3">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Verification findings</p>
                  {state.findings.length === 0 ? (
                    <p className="font-mono text-[11px] text-steel">None recorded.</p>
                  ) : (
                    <ul className="space-y-2">
                      {state.findings.map((f) => (
                        <li key={f.id} className={`rounded-sm border p-2.5 ${f.resolved ? "border-line opacity-60" : "border-silver/30 bg-white/[0.03]"}`}>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.14em]">
                            <span className="text-platinum">{f.id}</span>
                            <span className={`border px-1 ${f.sev === "HIGH" ? "border-platinum text-platinum" : "border-steel text-muted"}`}>{f.sev}</span>
                            <span className="text-steel">{f.src}</span>
                            {f.resolved && <span className="ml-auto text-silver">RESOLVED</span>}
                          </div>
                          <p className="mt-1.5 text-[12.5px] leading-snug text-silver">{f.text}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {state.verdict && (
                    <p
                      className={`mt-3 flex items-start gap-2 border-l-2 pl-3 font-mono text-[11px] leading-relaxed ${
                        state.verdict.state === "passed" ? "border-silver text-platinum" : "border-platinum text-platinum"
                      }`}
                    >
                      <span className="tracking-[0.16em]">{state.verdict.state === "passed" ? "PASS" : "REJECT"}</span>
                      <span className="text-muted">{state.verdict.text}</span>
                    </p>
                  )}
                </div>
              </Panel>

              {/* event log */}
              <Panel title="Event log" meta="SIMULATED">
                <div
                  ref={logBox}
                  role="log"
                  aria-live="polite"
                  aria-label="Simulated event log"
                  tabIndex={0}
                  className="h-[420px] overflow-y-auto px-4 py-3 font-mono text-[11px] leading-[1.7] lg:h-auto lg:min-h-[420px] lg:flex-1 lg:basis-0"
                >
                  {state.logs.length === 0 && (
                    <p className="text-steel">
                      Ready. Press <span className="text-silver">Start workflow</span> to run the example.
                      <span className="anim-blink ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-silver" aria-hidden="true" />
                    </p>
                  )}
                  {state.logs.map((l) => (
                    <div key={l.id} className="grid grid-cols-[4.2rem_3.2rem_1fr] gap-1">
                      <span className="text-steel">T+{(l.at / 1000).toFixed(1).padStart(4, "0")}s</span>
                      <span className={l.level === "human" ? "text-platinum" : "text-steel"}>
                        {l.src}
                      </span>
                      <span
                        className={
                          l.level === "fail"
                            ? "text-platinum"
                            : l.level === "warn"
                              ? "text-silver"
                              : l.level === "pass"
                                ? "text-silver"
                                : l.level === "human"
                                  ? "text-platinum"
                                  : "text-muted"
                        }
                      >
                        {l.level !== "info" && <span className="mr-1 text-steel">[{LEVEL_TAG[l.level].trim()}]</span>}
                        {l.msg}
                      </span>
                    </div>
                  ))}
                  {state.phase === "approved" && (
                    <p className="mt-3 border-t border-line pt-3 text-silver">— end of simulated run —</p>
                  )}
                </div>
              </Panel>
            </div>

            {/* controls */}
            <div className="flex flex-col gap-3 border-t border-line bg-surface/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-[10.5px] tracking-[0.12em] text-muted" aria-live="polite">
                {state.phase === "idle" && "STATUS · READY"}
                {running && "STATUS · RUNNING"}
                {awaiting && "STATUS · HUMAN DECISION REQUIRED"}
                {state.phase === "approved" && "STATUS · APPROVED · INTEGRATION STAGED (SIMULATED)"}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={start}
                  disabled={running || awaiting}
                  className="btn-ghost inline-flex items-center justify-center gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] text-silver disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {state.phase === "approved" ? "Run again" : "Start workflow"}
                </button>
                <button
                  type="button"
                  onClick={revise}
                  disabled={!awaiting}
                  className="btn-ghost inline-flex items-center justify-center gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] text-silver disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Request Revision
                </button>
                <button
                  type="button"
                  onClick={approve}
                  disabled={!awaiting}
                  className="btn-chrome inline-flex items-center justify-center gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="btn-ghost inline-flex items-center justify-center gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] text-silver"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </Reveal>
        <p className="mt-5 max-w-3xl font-mono text-[11px] leading-relaxed text-steel">
          This command centre is a scripted, client-side illustration of the proposed workflow. It is not
          connected to a LazyGoose backend, and its code, findings and timings are teaching examples.
        </p>
      </div>
    </section>
  );
}
