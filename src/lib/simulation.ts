/**
 * Scripted, illustrative workflow for the command-centre demo.
 * Nothing here talks to a backend: every event, diff and finding is a fixed
 * teaching example written for this page.
 */

export type AgentId = "human" | "plan" | "impl" | "sec" | "test" | "verify";
export type AgentStatus = "idle" | "working" | "done" | "flagged" | "waiting";
export type LogLevel = "info" | "warn" | "fail" | "pass" | "human";

export type DiffLine = { t: "+" | "-" | " "; s: string };
export type Finding = { id: string; sev: "HIGH" | "MEDIUM" | "INFO"; src: string; text: string; resolved?: boolean };

export type LogEntry = { id: number; at: number; src: string; level: LogLevel; msg: string };

export type Phase = "idle" | "running" | "awaiting" | "approved";

export type SimState = {
  phase: Phase;
  step: number; // 0 = nothing yet, 1..8 = timeline steps reached
  round: number; // human revision rounds requested
  agents: Record<AgentId, AgentStatus>;
  diff: { version: string; file: string; lines: DiffLine[] } | null;
  findings: Finding[];
  verdict: { state: "rejected" | "passed"; text: string } | null;
  logs: LogEntry[];
  clock: number; // simulated ms
};

export const AGENTS: { id: AgentId; name: string; role: string }[] = [
  { id: "human", name: "Human Operator", role: "Intent · approval" },
  { id: "plan", name: "Planning Agent", role: "Decomposition" },
  { id: "impl", name: "Implementation Agent", role: "Proposes changes" },
  { id: "sec", name: "Security Agent", role: "Adversarial review" },
  { id: "test", name: "Testing Agent", role: "Requirement tests" },
  { id: "verify", name: "Independent Verifier", role: "Accept / reject" },
];

export const TIMELINE = [
  "Objective submitted",
  "Plan decomposed",
  "Change proposed",
  "Security issue identified",
  "Verification rejects change",
  "Implementation revises",
  "Revision verified",
  "Human approval requested",
];

export const OBJECTIVE =
  "Add rate limiting to POST /api/login so a single client cannot brute-force credentials.";

const IDLE_AGENTS: Record<AgentId, AgentStatus> = {
  human: "idle",
  plan: "idle",
  impl: "idle",
  sec: "idle",
  test: "idle",
  verify: "idle",
};

export const INITIAL: SimState = {
  phase: "idle",
  step: 0,
  round: 0,
  agents: IDLE_AGENTS,
  diff: null,
  findings: [],
  verdict: null,
  logs: [],
  clock: 0,
};

const V1: DiffLine[] = [
  { t: " ", s: 'import { router } from "./router";' },
  { t: "+", s: 'import { rateLimit } from "./lib/rate-limit";' },
  { t: "+", s: "" },
  { t: "+", s: "const loginLimiter = rateLimit({" },
  { t: "+", s: "  windowMs: 60_000," },
  { t: "+", s: "  max: 5," },
  { t: "+", s: '  key: (req) => req.headers["x-forwarded-for"] ?? req.ip,' },
  { t: "+", s: "});" },
  { t: " ", s: "" },
  { t: " ", s: 'router.post("/api/login",' },
  { t: "+", s: "  loginLimiter," },
  { t: " ", s: "  async (req, res) => { /* … */ });" },
];

const V2: DiffLine[] = [
  { t: " ", s: 'import { router } from "./router";' },
  { t: " ", s: 'import { rateLimit } from "./lib/rate-limit";' },
  { t: "+", s: 'import { normalise } from "./lib/identity";' },
  { t: " ", s: "" },
  { t: " ", s: "const loginLimiter = rateLimit({" },
  { t: " ", s: "  windowMs: 60_000," },
  { t: " ", s: "  max: 5," },
  { t: "-", s: '  key: (req) => req.headers["x-forwarded-for"] ?? req.ip,' },
  { t: "+", s: "  // req.ip is resolved by the single trusted proxy only" },
  { t: "+", s: "  key: (req) => `${req.ip}:${normalise(req.body.username)}`," },
  { t: " ", s: "});" },
  { t: " ", s: "" },
  { t: "+", s: 'test("spoofed X-Forwarded-For cannot reset the limit", …);' },
];

const V3: DiffLine[] = [
  { t: " ", s: "const loginLimiter = rateLimit({" },
  { t: "-", s: "  windowMs: 60_000," },
  { t: "-", s: "  max: 5," },
  { t: "+", s: '  strategy: "sliding-window",' },
  { t: "+", s: "  windowMs: 60_000, max: 5," },
  { t: " ", s: "  key: (req) => `${req.ip}:${normalise(req.body.username)}`," },
  { t: "+", s: "  onLimit: (res, retryAfterS) =>" },
  { t: "+", s: '    res.set("Retry-After", String(retryAfterS)).status(429).end(),' },
  { t: " ", s: "});" },
  { t: " ", s: "" },
  { t: "+", s: 'test("returns 429 with Retry-After once limit is reached", …);' },
];

export type ScriptEvent = { wait: number; apply: (s: SimState) => SimState };

let logSeq = 0;
function log(s: SimState, src: string, level: LogLevel, msg: string): SimState {
  return { ...s, logs: [...s.logs, { id: ++logSeq, at: s.clock, src, level, msg }] };
}
function agents(s: SimState, patch: Partial<Record<AgentId, AgentStatus>>): SimState {
  return { ...s, agents: { ...s.agents, ...patch } };
}
function tick(ms: number) {
  return (s: SimState) => ({ ...s, clock: s.clock + ms });
}
function ev(wait: number, ...fns: ((s: SimState) => SimState)[]): ScriptEvent {
  return { wait, apply: (s) => fns.reduce((acc, f) => f(acc), tick(wait)(s)) };
}

export const MAIN_SCRIPT: ScriptEvent[] = [
  ev(
    200,
    (s) => ({ ...s, phase: "running", step: 1 }),
    (s) => agents(s, { human: "done" }),
    (s) => log(s, "HUMAN", "human", `Objective submitted: "${OBJECTIVE}"`),
  ),
  ev(
    900,
    (s) => agents(s, { plan: "working" }),
    (s) => log(s, "PLAN", "info", "Decomposing objective into reviewable steps…"),
  ),
  ev(
    1300,
    (s) => ({ ...s, step: 2 }),
    (s) => agents(s, { plan: "done" }),
    (s) => log(s, "PLAN", "info", "Plan: (1) add limiter middleware  (2) key by client identity  (3) tests from acceptance criteria"),
  ),
  ev(
    800,
    (s) => agents(s, { impl: "working" }),
    (s) => log(s, "IMPL", "info", "Drafting change in restricted workspace…"),
  ),
  ev(
    1400,
    (s) => ({ ...s, step: 3, diff: { version: "v1", file: "src/routes/auth.ts", lines: V1 } }),
    (s) => agents(s, { impl: "done", sec: "working", test: "working" }),
    (s) => log(s, "IMPL", "info", "Proposed diff v1 (+9 −0). Submitted for review — not merged."),
  ),
  ev(
    1500,
    (s) => ({
      ...s,
      step: 4,
      findings: [
        {
          id: "SEC-01",
          sev: "HIGH",
          src: "Security Agent",
          text: "Limiter key trusts the client-supplied X-Forwarded-For header. Rotating the header value bypasses the limit entirely.",
        },
      ],
    }),
    (s) => agents(s, { sec: "flagged" }),
    (s) => log(s, "SEC", "warn", "SEC-01 [HIGH] Rate-limit key derived from spoofable header."),
  ),
  ev(
    900,
    (s) => ({
      ...s,
      findings: [
        ...s.findings,
        {
          id: "TST-01",
          sev: "MEDIUM",
          src: "Testing Agent",
          text: "Acceptance criterion “single client cannot bypass the limit” has no covering test.",
        },
      ],
    }),
    (s) => agents(s, { test: "flagged", verify: "working" }),
    (s) => log(s, "TEST", "warn", "TST-01 [MEDIUM] No test covers header spoofing."),
  ),
  ev(
    1400,
    (s) => ({
      ...s,
      step: 5,
      verdict: { state: "rejected", text: "Rejected — 1 unresolved high-severity finding; acceptance criterion not evidenced." },
    }),
    (s) => agents(s, { verify: "flagged" }),
    (s) => log(s, "VERIFY", "fail", "REJECTED v1 — returned to Implementation with findings SEC-01, TST-01."),
  ),
  ev(
    1000,
    (s) => agents(s, { impl: "working", sec: "idle", test: "idle", verify: "idle" }),
    (s) => log(s, "IMPL", "info", "Revising against SEC-01 and TST-01…"),
  ),
  ev(
    1500,
    (s) => ({ ...s, step: 6, diff: { version: "v2", file: "src/routes/auth.ts", lines: V2 } }),
    (s) => agents(s, { impl: "done", sec: "working", test: "working" }),
    (s) => log(s, "IMPL", "info", "Proposed diff v2 (+4 −1). Key now uses proxy-resolved IP + normalised username."),
  ),
  ev(
    1300,
    (s) => ({ ...s, findings: s.findings.map((f) => ({ ...f, resolved: true })) }),
    (s) => agents(s, { sec: "done", test: "done", verify: "working" }),
    (s) => log(s, "SEC", "pass", "SEC-01 resolved. No new findings."),
    (s) => log(s, "TEST", "pass", "Spoofing test added and traced to acceptance criterion."),
  ),
  ev(
    1400,
    (s) => ({
      ...s,
      step: 7,
      verdict: { state: "passed", text: "Passed — no blocking findings. 1 informational note for the reviewer." },
      findings: [
        ...s.findings,
        {
          id: "INF-01",
          sev: "INFO",
          src: "Independent Verifier",
          text: "Fixed-window limiting allows short bursts at window boundaries. Acceptable, but worth a human decision.",
        },
      ],
    }),
    (s) => agents(s, { verify: "done" }),
    (s) => log(s, "VERIFY", "pass", "PASSED v2 — evidence summary forwarded to human reviewer."),
  ),
  ev(
    800,
    (s) => ({ ...s, step: 8, phase: "awaiting" }),
    (s) => agents(s, { human: "waiting" }),
    (s) => log(s, "SYSTEM", "human", "Awaiting human decision: approve or request revision."),
  ),
];

export const REVISION_SCRIPT: ScriptEvent[] = [
  ev(
    100,
    (s) => ({ ...s, phase: "running", round: s.round + 1, step: 5, verdict: null }),
    (s) => agents(s, { human: "done" }),
    (s) => log(s, "HUMAN", "human", 'Revision requested: "Use a sliding window and return a Retry-After header."'),
  ),
  ev(
    900,
    (s) => agents(s, { impl: "working", sec: "idle", test: "idle", verify: "idle" }),
    (s) => log(s, "IMPL", "info", "Applying human feedback…"),
  ),
  ev(
    1400,
    (s) => ({
      ...s,
      step: 6,
      diff: { version: `v${2 + s.round}`, file: "src/routes/auth.ts", lines: V3 },
      findings: s.findings.map((f) => (f.id === "INF-01" ? { ...f, resolved: true } : f)),
    }),
    (s) => agents(s, { impl: "done", sec: "working", test: "working" }),
    (s) => log(s, "IMPL", "info", `Proposed diff v${2 + s.round} (+5 −2). Sliding window, 429 with Retry-After.`),
  ),
  ev(
    1300,
    (s) => agents(s, { sec: "done", test: "done", verify: "working" }),
    (s) => log(s, "SEC", "pass", "No new findings."),
    (s) => log(s, "TEST", "pass", "Retry-After test added and traced to feedback."),
  ),
  ev(
    1300,
    (s) => ({ ...s, step: 7, verdict: { state: "passed", text: "Passed — revision satisfies human feedback. No blocking findings." } }),
    (s) => agents(s, { verify: "done" }),
    (s) => log(s, "VERIFY", "pass", `PASSED v${2 + s.round} — evidence summary forwarded to human reviewer.`),
  ),
  ev(
    700,
    (s) => ({ ...s, step: 8, phase: "awaiting" }),
    (s) => agents(s, { human: "waiting" }),
    (s) => log(s, "SYSTEM", "human", "Awaiting human decision: approve or request revision."),
  ),
];

export const APPROVE_SCRIPT: ScriptEvent[] = [
  ev(
    100,
    (s) => ({ ...s, phase: "running" }),
    (s) => agents(s, { human: "done" }),
    (s) => log(s, "HUMAN", "human", `Approved ${s.diff?.version ?? ""} with recorded rationale.`),
  ),
  ev(
    1000,
    (s) => ({ ...s, phase: "approved" }),
    (s) => log(s, "SYSTEM", "pass", "Controlled integration: change staged with full decision trace (simulated)."),
  ),
];
