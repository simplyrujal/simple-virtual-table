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

export const spanAt = (
  layout: SpanLayout,
  row: number,
  col: number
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

export interface CellShape {
  colIndex?: number;
  colSpan: number;
  rowSpan: number;
}

export const placeCells = (
  shapes: readonly CellShape[],
  isTaken: (col: number) => boolean,
): number[] => {
  let cursor = 0;
  return shapes.map(({ colIndex, colSpan }) => {
    let col = colIndex ?? cursor;
    while (colIndex === undefined && isTaken(col)) col++;
    cursor = col + colSpan;
    return col;
  });
};

export const reachesRow = (cell: SpanCell, row: number): boolean =>
  cell.row < row && cell.row + cell.rowSpan > row;

export const coveredColumns = (
  cells: readonly SpanCell[],
  row: number,
): number[] => {
  const cols: number[] = [];
  for (const cell of cells) {
    if (!reachesRow(cell, row)) continue;
    for (let i = 0; i < cell.colSpan; i++) cols.push(cell.col + i);
  }
  return cols;
};

// Rows above the window stay mounted while one of their cells spans into it.
// Walking bottom-up also keeps rows that span into another pinned row.
export const pinnedRows = (
  cells: readonly SpanCell[],
  startIndex: number,
): number[] => {
  const pinned: number[] = [];
  const above = cells
    .filter((cell) => cell.row < startIndex)
    .sort((a, b) => b.row - a.row);
  for (const cell of above) {
    if (pinned[0] === cell.row) continue;
    if ([startIndex, ...pinned].some((row) => reachesRow(cell, row))) {
      pinned.unshift(cell.row);
    }
  }
  return pinned;
};

export const resolveRowSpans = (
  rows: ReadonlyMap<number, readonly CellShape[]>,
): SpanCell[] => {
  const cells: SpanCell[] = [];
  for (const row of [...rows.keys()].sort((a, b) => a - b)) {
    const shapes = rows.get(row) ?? [];
    const covered = coveredColumns(cells, row);
    const cols = placeCells(shapes, (col) => covered.includes(col));
    shapes.forEach(({ rowSpan, colSpan }, i) => {
      if (rowSpan > 1) cells.push({ row, col: cols[i] ?? 0, rowSpan, colSpan });
    });
  }
  return cells;
};
