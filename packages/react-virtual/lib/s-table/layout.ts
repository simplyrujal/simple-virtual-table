export const DEFAULT_WIDTH = 150;

export const JUSTIFY = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
} as const;

export const stripeColor = (index: number): string =>
  index % 2 === 0 ? "#ffffff" : "#fafafa";

export const indexRange = (start: number, end: number): number[] =>
  Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);
