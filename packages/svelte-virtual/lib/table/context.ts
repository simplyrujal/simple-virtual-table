import type { RowOffsets } from "./offsets";
import type { CellShape, CellSpan, SpanCell } from "./spans";

export const tableContextKey = Symbol("table-context");
export const fullWidthContextKey = Symbol("full-width-context");
export const theadContextKey = Symbol("thead-context");
export const tbodyContextKey = Symbol("tbody-context");
export const trContextKey = Symbol("tr-context");
export const rowIndexContextKey = Symbol("row-index-context");

export type GetCellSpan = (
  row: number,
  col: number
) => Partial<CellSpan> | null | undefined;

export interface CellHandle extends CellShape {
  readonly element: HTMLElement | undefined;
}

export interface ThHandle extends CellHandle {
  readonly width: number;
  readonly maxWidth: number | undefined;
}

export interface CellRegistry<T> {
  add(cell: T): void;
  mounted(cell: T): () => void;
  columnOf(cell: T): number;
}

export interface HeaderSource {
  readonly headerHeight: number;
  readonly widths: number[];
  readonly maxWidths: (number | undefined)[];
}

export interface TableContext {
  readonly totalData: number | undefined;
  readonly rowHeight: number;
  readonly offsets: RowOffsets;
  readonly height: number;
  readonly overscan: number;
  readonly scrollTop: number;
  readonly headerHeight: number;
  readonly resizable: boolean;
  readonly contentWidth: number;
  readonly viewportWidth: number;
  readonly prefixWidths: number[];
  readonly columnCount: number;
  readonly getCellSpan: GetCellSpan | undefined;
  setHeader(header: HeaderSource | null): void;
  setColumnWidth(index: number, width: number): void;
}

export interface TheadContext {
  readonly cells: CellRegistry<ThHandle>;
}

export interface TbodyContext {
  readonly totalData: number;
  readonly rowSpans: readonly SpanCell[];
  registerRow(rowIndex: number, shapes: CellShape[]): () => void;
  spanAt(row: number, col: number): CellSpan | null;
  isCovered(row: number, col: number): boolean;
  maxRowSpan(row: number): number;
}

export interface TrContext {
  readonly rowsBelow: number;
  readonly cells: CellRegistry<CellHandle>;
  gapStart(cell: CellHandle): number;
  spanAt(col: number): CellSpan | null;
}
