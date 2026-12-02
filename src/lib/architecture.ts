/**
 * PROPOSED CONCEPTUAL ARCHITECTURE.
 * The LazyGoose repository does not yet contain an agent implementation, so
 * everything here describes intended roles, not running components.
 */

export type NodeKind = "human" | "control" | "agent" | "gate";

export type ArchNode = {
  id: string;
  label: string;
  code: string;
  kind: NodeKind;
  responsibility: string;
  inputs: string[];
  outputs: string[];
  verification: string;
  relationships: string;
};

export const NODES: ArchNode[] = [
  {
    id: "intent",
    label: "Human Intent",
    code: "H-01",
    kind: "human",
    responsibility:
      "A person states the engineering objective, its constraints and what “done” means. Autonomy begins from explicit human intent, never from an inferred one.",
    inputs: ["Engineering objective", "Constraints and scope", "Acceptance criteria"],
    outputs: ["Task specification"],
    verification: "The objective must be concrete enough that later outputs can be checked against it.",
    relationships: "Feeds Orchestration. Re-engaged at every Human Feedback checkpoint.",
  },
  {
    id: "orch",
    label: "Orchestration",
    code: "C-01",
    kind: "control",
    responsibility:
      "Decomposes the specification into scoped work, assigns it to specialist agents, grants each the narrowest permissions it needs, and keeps a traceable record of every hand-off.",
    inputs: ["Task specification", "Human feedback", "Verification outcomes"],
    outputs: ["Scoped assignments", "Permission grants", "Decision trace"],
    verification: "Every assignment must be attributable to a stated objective or a recorded human decision.",
    relationships: "Routes work to Planning, Implementation, Security and Testing. Receives the feedback loop.",
  },
  {
    id: "plan",
    label: "Planning Agent",
    code: "A-01",
    kind: "agent",
    responsibility:
      "Turns the objective into an ordered plan of small, reviewable changes, with explicit assumptions and risks.",
    inputs: ["Scoped assignment", "Repository context"],
    outputs: ["Change plan", "Stated assumptions", "Risk notes"],
    verification: "Plans are reviewed for completeness against the acceptance criteria before implementation begins.",
    relationships: "Hands its plan to Implementation; its risk notes inform Security.",
  },
  {
    id: "impl",
    label: "Implementation Agent",
    code: "A-02",
    kind: "agent",
    responsibility:
      "Proposes concrete code changes for one plan step at a time, inside a restricted workspace. Proposes — does not merge.",
    inputs: ["Change plan", "Verification findings", "Human feedback"],
    outputs: ["Proposed diff", "Change rationale"],
    verification: "No proposed change reaches integration without passing independent verification and human approval.",
    relationships: "Revises its output when Security, Testing or Verification raise findings.",
  },
  {
    id: "sec",
    label: "Security Agent",
    code: "A-03",
    kind: "agent",
    responsibility:
      "Reviews proposed changes adversarially for vulnerabilities, unsafe patterns, secret exposure and permission creep.",
    inputs: ["Proposed diff", "Risk notes", "Threat model"],
    outputs: ["Security findings", "Severity assessment"],
    verification: "Findings are passed on as evidence — the Security Agent cannot approve its own conclusions.",
    relationships: "Reports to Independent Verification; returns findings to Implementation.",
  },
  {
    id: "test",
    label: "Testing Agent",
    code: "A-04",
    kind: "agent",
    responsibility:
      "Derives tests from the acceptance criteria rather than from the implementation, and records how each was produced.",
    inputs: ["Acceptance criteria", "Proposed diff"],
    outputs: ["Test cases", "Execution results"],
    verification: "Tests are traceable to requirements, so passing them says something about intent — not just about the code.",
    relationships: "Supplies evidence to Independent Verification.",
  },
  {
    id: "verify",
    label: "Independent Verification",
    code: "V-01",
    kind: "gate",
    responsibility:
      "A separate evaluator, isolated from the agents that produced the work, judges the change against the specification and the collected evidence.",
    inputs: ["Proposed diff", "Security findings", "Test results", "Specification"],
    outputs: ["Accept / reject decision", "Evidence summary"],
    verification: "Independence is the point: the verifier does not share context or incentives with the producing agents.",
    relationships: "Rejects back to Implementation; forwards accepted work to Human Feedback.",
  },
  {
    id: "feedback",
    label: "Human Feedback",
    code: "H-02",
    kind: "human",
    responsibility:
      "A person reviews the evidence summary and approves, requests revision, or redirects. Feedback is continuous — not limited to the first prompt.",
    inputs: ["Evidence summary", "Proposed diff"],
    outputs: ["Approval", "Revision request", "Updated intent"],
    verification: "Critical integration decisions require an explicit, recorded human decision.",
    relationships: "Loops back to Orchestration; releases approved work to Controlled Integration.",
  },
  {
    id: "integrate",
    label: "Controlled Integration",
    code: "C-02",
    kind: "control",
    responsibility:
      "Applies only approved changes, through a bounded, reversible path, with the full decision trace attached.",
    inputs: ["Approved change", "Decision trace"],
    outputs: ["Integrated change", "Audit record"],
    verification: "Integration is refused for any change lacking verification evidence or a human approval.",
    relationships: "Final stage. Its audit record closes the loop for future review.",
  },
];

export type Edge = { from: string; to: string; kind?: "loop" | "rework" };

export const EDGES: Edge[] = [
  { from: "intent", to: "orch" },
  { from: "orch", to: "plan" },
  { from: "orch", to: "impl" },
  { from: "orch", to: "sec" },
  { from: "orch", to: "test" },
  { from: "plan", to: "verify" },
  { from: "impl", to: "verify" },
  { from: "sec", to: "verify" },
  { from: "test", to: "verify" },
  { from: "verify", to: "feedback" },
  { from: "feedback", to: "integrate" },
  { from: "verify", to: "impl", kind: "rework" },
  { from: "feedback", to: "orch", kind: "loop" },
];

export type Layout = {
  w: number;
  h: number;
  pos: Record<string, [number, number]>;
  /** Custom path builders for non-straight edges. */
  curve: (e: Edge, a: [number, number], b: [number, number]) => string;
};

type P = [number, number];

/** Orthogonal route through the given points, with softened corners — like a circuit trace. */
function route(pts: P[], r = 12): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const ax = cx - ((cx - px) / (l1 || 1)) * k;
    const ay = cy - ((cy - py) / (l1 || 1)) * k;
    const bx = cx + ((nx - cx) / (l2 || 1)) * k;
    const by = cy + ((ny - cy) / (l2 || 1)) * k;
    d += ` L ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
}

export const WIDE: Layout = {
  w: 1100,
  h: 600,
  pos: {
    intent: [70, 330],
    orch: [250, 330],
    plan: [500, 140],
    impl: [500, 265],
    sec: [500, 390],
    test: [500, 515],
    verify: [740, 330],
    feedback: [900, 330],
    integrate: [1040, 330],
  },
  curve: (e, [x1, y1], [x2, y2]) => {
    if (e.kind === "loop") return route([[x1, y1 - 28], [x1, 40], [x2, 40], [x2, y2 - 28]], 16);
    if (e.kind === "rework") return route([[x1, y1 - 26], [x1, 205], [x2, 205], [x2, y2 - 24]]);
    if (y1 === y2) return `M ${x1} ${y1} L ${x2} ${y2}`;
    const mx = (x1 + x2) / 2;
    return route([[x1, y1], [mx, y1], [mx, y2], [x2, y2]]);
  },
};

export const TALL: Layout = {
  w: 360,
  h: 980,
  pos: {
    intent: [180, 50],
    orch: [180, 175],
    plan: [95, 320],
    impl: [265, 320],
    sec: [95, 460],
    test: [265, 460],
    verify: [180, 610],
    feedback: [180, 750],
    integrate: [180, 890],
  },
  curve: (e, [x1, y1], [x2, y2]) => {
    if (e.kind === "loop") return route([[x1 - 28, y1], [16, y1], [16, y2], [x2 - 28, y2]], 14);
    if (e.kind === "rework") return route([[x1 + 28, y1], [344, y1], [344, y2], [x2 + 26, y2]], 14);
    if (x1 === x2) return `M ${x1} ${y1} L ${x2} ${y2}`;
    const my = (y1 + y2) / 2;
    return route([[x1, y1], [x1, my], [x2, my], [x2, y2]]);
  },
};
