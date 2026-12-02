/**
 * The LazyGoose mark, defined once as a list of path commands in a 100×100
 * box (SVG coordinates, y pointing down). The same definition drives the SVG
 * logo and the extruded 3D emblem, so the brand stays geometrically identical
 * across every surface.
 */
export type GooseCmd =
  | readonly ["M", number, number]
  | readonly ["L", number, number]
  | readonly ["Q", number, number, number, number]
  | readonly ["Z"];

export const GOOSE_OUTLINE: readonly GooseCmd[] = [
  ["M", 4, 60],
  ["L", 30, 55],
  ["Q", 52, 52, 58, 44],
  ["L", 61, 22],
  ["Q", 62, 10, 73, 9],
  ["L", 80, 10],
  ["L", 96, 18],
  ["L", 81, 21],
  ["Q", 74, 22, 73, 29],
  ["L", 72, 45],
  ["Q", 86, 55, 80, 69],
  ["Q", 73, 80, 52, 80],
  ["L", 28, 78],
  ["Z"],
];

/** Eye, as a circle — cut out of the extrusion, punched through the logo. */
export const GOOSE_EYE = { cx: 72.5, cy: 15.5, r: 2.2 } as const;

/** Engraved wing chevron (decorative stroke only). */
export const GOOSE_WING: readonly (readonly [number, number])[] = [
  [24, 62],
  [50, 60],
  [66, 66],
];

export function goosePathD(): string {
  return GOOSE_OUTLINE.map((c) => c.join(" ")).join(" ");
}

export function gooseEyeD(): string {
  const { cx, cy, r } = GOOSE_EYE;
  return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`;
}

export const REPO_URL = "https://github.com/AkChetti06/LazyGoose";
export const PROJECT_TITLE =
  "LazyGoose: Security-Aware Multi-Agent Software Engineering through Continuous Human Feedback and Independent Verification";
