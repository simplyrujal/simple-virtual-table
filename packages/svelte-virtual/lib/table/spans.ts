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

export const coverKey = spanKey;

export interface BuildLayoutOptions {
  startIndex: number;
  endIndex: number;
  columnCount: number;
  rows: unknown[][];
  resolve: (row: number, col: number) => CellSpan | null | undefined;
}

export const buildSpanLayout = ({
  startIndex,
  endIndex,
  columnCount,
  rows,
  resolve,
}: BuildLayoutOptions): SpanLayout => {
  const cells: SpanCell[] = [];
  const covered = new Set<number>();

  for (let row = startIndex; row < endIndex; row++) {
    const rowCells = rows[row];
    if (!rowCells) continue;

    let col = 0;
    for (let i = 0; i < rowCells.length; i++) {
      while (col < columnCount && covered.has(spanKey(row, col, columnCount))) {
        col++;
      }
      if (col >= columnCount) break;

      const span = resolve(row, col) ?? { rowSpan: 1, colSpan: 1 };
      const rowSpan = Math.min(clampSpan(span.rowSpan), endIndex - row);
      const colSpan = Math.min(clampSpan(span.colSpan), columnCount - col);

      cells.push({ row, col, rowSpan, colSpan });

      for (let r = row; r < row + rowSpan; r++) {
        for (let c = col; c < col + colSpan; c++) {
          if (r === row && c === col) continue;
          covered.add(spanKey(r, c, columnCount));
        }
      }

      col += colSpan;
    }
  }

  return { cells, covered };
};

export const spanAt = (
  layout: SpanLayout,
  row: number,
  col: number,
  columnCount: number
): CellSpan | null => {
  const cell = layout.cells.find((c) => c.row === row && c.col === col);
  return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
};

export const isCovered = (
  layout: SpanLayout,
  row: number,
  col: number,
  columnCount: number
): boolean => layout.covered.has(spanKey(row, col, columnCount));
