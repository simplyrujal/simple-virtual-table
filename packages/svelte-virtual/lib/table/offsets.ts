export interface RowOffsets {
  /** Distance from the top of the body to a row. */
  top: (index: number) => number;
  /** Row under a position. Extra space belongs to the row above it. */
  rowAt: (y: number) => number;
  /** First row at or after `index` with extra space below it. */
  nextExtra: (index: number) => number;
}

const firstWhere = (length: number, test: (i: number) => boolean): number => {
  let low = 0;
  let high = length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (test(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
};

export const createOffsets = (
  rowHeight: number,
  extraHeights?: ReadonlyMap<number, number>,
): RowOffsets => {
  const extras = [...(extraHeights ?? [])]
    .filter(([, height]) => height > 0)
    .sort(([a], [b]) => a - b)
    .map(([index, height]) => ({ index, height, before: 0 }));
  let sum = 0;
  for (const extra of extras) {
    extra.before = sum;
    sum += extra.height;
  }

  const endOf = ({ index, height, before }: (typeof extras)[number]) =>
    (index + 1) * rowHeight + before + height;

  return {
    top: (index) => {
      const last = extras[firstWhere(extras.length, (i) => extras[i]!.index >= index) - 1];
      return index * rowHeight + (last ? last.before + last.height : 0);
    },
    rowAt: (y) => {
      const position = firstWhere(extras.length, (i) => endOf(extras[i]!) > y);
      const before = extras[position - 1];
      const row = Math.floor((y - (before ? before.before + before.height : 0)) / rowHeight);
      return Math.min(row, extras[position]?.index ?? Number.POSITIVE_INFINITY);
    },
    nextExtra: (index) =>
      extras[firstWhere(extras.length, (i) => extras[i]!.index >= index)]?.index ??
      Number.POSITIVE_INFINITY,
  };
};
