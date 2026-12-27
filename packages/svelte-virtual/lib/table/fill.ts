export interface ColumnSizing {
  widths: readonly number[];
  maxWidths: readonly (number | undefined)[];
  /** Whether the user has resized a column. */
  resized: boolean;
}

const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

const scaleToFit = (
  widths: readonly number[],
  maxWidths: ColumnSizing["maxWidths"],
  available: number,
): number[] => {
  const capped = new Map<number, number>();
  const isFlexible = (_: number, i: number) => !capped.has(i);
  for (;;) {
    const flexible = sum(widths.filter(isFlexible));
    const scale = flexible > 0 ? (available - sum([...capped.values()])) / flexible : 1;
    const over = widths
      .map((width, i) => ({ i, width, max: maxWidths[i] ?? Number.POSITIVE_INFINITY }))
      .filter(({ i, width, max }) => !capped.has(i) && width * scale > max);
    if (over.length === 0) {
      return widths.map((width, i) => capped.get(i) ?? Math.floor(width * scale));
    }
    over.forEach(({ i, width, max }) => capped.set(i, Math.max(width, max)));
  }
};

// Stretches columns in proportion to their width. After a resize only the last
// column stretches, so the edge being dragged stays under the pointer.
export const fillWidths = (
  { widths, maxWidths, resized }: ColumnSizing,
  available: number,
): number[] => {
  if (widths.length === 0 || sum(widths) >= available) return [...widths];
  const filled = resized ? [...widths] : scaleToFit(widths, maxWidths, available);
  const last = filled.length - 1;
  const lastMax = resized ? undefined : maxWidths[last];
  const rest = available - sum(filled);
  filled[last] = Math.min((filled[last] ?? 0) + rest, lastMax ?? Number.POSITIVE_INFINITY);
  return filled;
};

export const resizeColumn = (
  sizing: ColumnSizing,
  shown: readonly number[],
  index: number,
  width: number,
): ColumnSizing => {
  const last = shown.length - 1;
  const widths = shown.map((current, i) => {
    if (i === index) return width;
    return i === last ? (sizing.widths[i] ?? current) : current;
  });
  return { ...sizing, widths, resized: true };
};
