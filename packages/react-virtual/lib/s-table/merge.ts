import type { RowOffsets } from "../table/offsets";
import { buildSpanLayout, normalizeSpan, type CellSpan } from "../table/spans";
import { readField } from "./columns";
import type { Column, ColumnSpan } from "./types";

interface Runs {
  start: Int32Array;
  end: Int32Array;
}

export interface PlacedCell {
  col: number;
  colSpan: number;
  /** Row whose value fills the cell. */
  owner: number;
}

export interface MergeModel {
  getCellSpan: (row: number, col: number) => CellSpan | null;
  cellsIn: (startIndex: number, endIndex: number) => Map<number, PlacedCell[]>;
}

const readSpan = <T>(
  span: ColumnSpan<T> | undefined,
  rows: readonly T[],
  index: number,
): number => {
  if (span === undefined) return 1;
  if (typeof span === "number") return normalizeSpan(span);
  const row = rows[index] as T;
  if (typeof span === "function") return normalizeSpan(span(row, index, rows));
  const value = readField(row, span.field);
  return normalizeSpan(typeof value === "number" ? value : 1);
};

const buildRuns = (count: number, lengthAt: (index: number) => number): Runs => {
  const start = new Int32Array(count);
  const end = new Int32Array(count);
  for (let index = 0; index < count; ) {
    const next = Math.min(count, index + lengthAt(index));
    start.fill(index, index, next);
    end.fill(next, index, next);
    index = next;
  }
  return { start, end };
};

export const separateCells = (columnCount: number, index: number): PlacedCell[] =>
  Array.from({ length: columnCount }, (_, col) => ({ col, colSpan: 1, owner: index }));

const createColSpans = <T>(columns: readonly Column<T>[], rows: readonly T[]) => {
  const wide = columns
    .map((_, col) => col)
    .filter((col) => columns[col]?.ui.colSpan !== undefined);
  const at = (row: number, col: number): number =>
    readSpan(columns[col]?.ui.colSpan, rows, row);
  const covers = (row: number, col: number): boolean =>
    wide.some((from) => from < col && from + at(row, from) > col);
  return { at, covers };
};

const isEmpty = (value: unknown): boolean =>
  value === null || value === undefined || value === "";

const equalRunLength = (
  valueAt: (row: number) => unknown,
  startsOuterRun: (row: number) => boolean,
  count: number,
) => (index: number): number => {
  const value = valueAt(index);
  if (isEmpty(value)) return 1;
  let next = index + 1;
  while (next < count && !startsOuterRun(next) && Object.is(valueAt(next), value)) next++;
  return next - index;
};

const resolveRuns = <T>(
  columns: readonly Column<T>[],
  rows: readonly T[],
  isCovered: (row: number, col: number) => boolean,
): (Runs | null)[] => {
  const autoRuns: Runs[] = [];

  return columns.map((column, col) => {
    const { rowSpan } = column.ui;
    if (rowSpan === undefined) return null;
    if (rowSpan !== "auto") {
      return buildRuns(rows.length, (index) => readSpan(rowSpan, rows, index));
    }
    const valueAt = (row: number): unknown => {
      if (isCovered(row, col)) return undefined;
      const value = column.value(rows[row] as T);
      return value instanceof Date ? value.getTime() : value;
    };
    const startsOuterRun = (row: number): boolean =>
      autoRuns.some(({ start }) => start[row] === row);
    const runs = buildRuns(
      rows.length,
      equalRunLength(valueAt, startsOuterRun, rows.length),
    );
    autoRuns.push(runs);
    return runs;
  });
};

// Row spans are resolved for the whole list up front. Asking about a row in the
// middle of a merged cell returns what is left of it, so the first rendered row
// can draw the rest of a merge that began far above the window. A merge is also
// split below an expanded row, where its detail panel takes the full width.
export const createMergeModel = <T>(
  columns: readonly Column<T>[],
  rows: readonly T[],
): ((offsets: RowOffsets) => MergeModel) | null => {
  if (!columns.some(({ ui }) => ui.rowSpan !== undefined || ui.colSpan !== undefined)) {
    return null;
  }
  const colSpans = createColSpans(columns, rows);
  const runs = resolveRuns(columns, rows, colSpans.covers);
  const ownerOf = (row: number, col: number): number => runs[col]?.start[row] ?? row;

  const spanAt = (row: number, col: number, offsets: RowOffsets): CellSpan | null => {
    if (row >= rows.length) return null;
    const end = runs[col]?.end[row] ?? row + 1;
    return {
      rowSpan: Math.min(end, offsets.nextExtra(row) + 1) - row,
      colSpan: colSpans.at(ownerOf(row, col), col),
    };
  };

  return (offsets) => {
    const getCellSpan: MergeModel["getCellSpan"] = (row, col) =>
      spanAt(row, col, offsets);

    const cellsIn: MergeModel["cellsIn"] = (startIndex, endIndex) => {
      const { cells } = buildSpanLayout({
        startIndex,
        endIndex,
        columnCount: columns.length,
        resolve: getCellSpan,
      });
      const byRow = new Map<number, PlacedCell[]>();
      for (const { row, col, colSpan } of cells) {
        const placed = byRow.get(row) ?? [];
        placed.push({ col, colSpan, owner: ownerOf(row, col) });
        byRow.set(row, placed);
      }
      return byRow;
    };

    return { getCellSpan, cellsIn };
  };
};
