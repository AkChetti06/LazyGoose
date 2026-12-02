// A separate sculptural interpretation of the brand, not a replacement for the official logo.
type Command = readonly ["M" | "L", number, number] | readonly ["C", number, number, number, number, number, number];
export const outline: readonly Command[] = [
  ["M", 8, 58], ["C", 22, 62, 35, 47, 50, 56],
  ["C", 58, 59, 61, 56, 61, 48], ["L", 58, 30],
  ["C", 56, 15, 65, 8, 77, 10], ["C", 87, 11, 88, 17, 90, 21],
  ["L", 99, 25], ["L", 88, 31], ["C", 84, 33, 78, 30, 75, 32],
  ["C", 70, 37, 76, 49, 78, 58], ["C", 84, 77, 67, 88, 46, 88],
  ["C", 28, 88, 13, 77, 8, 58],
];
export const wing: readonly Command[] = [
  ["M", 23, 65], ["C", 38, 66, 45, 56, 60, 64],
  ["C", 58, 77, 44, 82, 32, 75], ["C", 28, 73, 25, 69, 23, 65],
];
export function svgPath(commands: readonly Command[]) {
  return commands.map(c => c.join(" ")).join(" ") + " Z";
}
