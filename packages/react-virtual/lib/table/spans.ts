export interface CellSpan {
  rowSpan: number;
  colSpan: number;
}

export interface SpanCell extends CellSpan {
  row: number;
  col: number;
}

export interface SpanLayout {
  cells: SpanCell[];
  covered: Set<number>;
}

const spanKey = (row: number, col: number, columns: number): number =>
  row * columns + col;

const clampSpan = (value: number | undefined): number => {
  if (value === undefined || !Number.isFinite(value) || value < 1) return 1;
  return Math.floor(value);
};

export const normalizeSpan = clampSpan;

export const isCovered = (
  layout: SpanLayout,
  row: number,
  col: number,
  columns: number,
): boolean => layout.covered.has(spanKey(row, col, columns));

export interface BuildLayoutOptions {
  startIndex: number;
  endIndex: number;
  columnCount: number;
  resolve: (row: number, col: number) => CellSpan | null | undefined;
}

export const buildSpanLayout = ({
  startIndex,
  endIndex,
  columnCount,
  resolve,
}: BuildLayoutOptions): SpanLayout => {
  const cells: SpanCell[] = [];
  const covered = new Set<number>();
  const columns = Math.max(1, columnCount);

  for (let row = startIndex; row < endIndex; row++) {
    let col = 0;
    let guard = 0;
    while (col < columns && guard++ < columns * 4) {
      while (col < columns && covered.has(spanKey(row, col, columns))) col++;
      if (col >= columns) break;

      const span = resolve(row, col) ?? { rowSpan: 1, colSpan: 1 };
      const clampedRow = Math.min(clampSpan(span.rowSpan), endIndex - row);
      const clampedCol = Math.min(clampSpan(span.colSpan), columns - col);

      cells.push({ row, col, rowSpan: clampedRow, colSpan: clampedCol });

      for (let r = row; r < row + clampedRow; r++) {
        for (let c = col; c < col + clampedCol; c++) {
          if (r === row && c === col) continue;
          covered.add(spanKey(r, c, columns));
        }
      }

      col += clampedCol;
    }
  }

  return { cells, covered };
};
