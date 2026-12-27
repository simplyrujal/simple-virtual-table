import type { ComponentType, CSSProperties, HTMLAttributes, ReactNode } from "react";

export type CellRenderer<T> =
  | ((props: CellProps<T>) => ReactNode)
  | ComponentType<CellProps<T>>;

export type ColumnStyle = CSSProperties;

export type RowAttributes = Omit<HTMLAttributes<HTMLDivElement>, "children">;

type IgnoredKeyword =
  | "$schema" | "$id" | "$comment" | "default" | "examples"
  | "required" | "additionalProperties" | "patternProperties" | "propertyNames"
  | "minProperties" | "maxProperties" | "dependencies" | "dependentRequired"
  | "dependentSchemas" | "if" | "then" | "else" | "not" | "nullable"
  | "minimum" | "maximum" | "exclusiveMinimum" | "exclusiveMaximum"
  | "multipleOf" | "minLength" | "maxLength" | "pattern" | "minItems"
  | "maxItems" | "uniqueItems" | "contains" | "readOnly" | "writeOnly"
  | "deprecated" | "contentEncoding" | "contentMediaType";

/** A JSON Schema describing one row (or an array of rows). */
export interface TableSchema extends Partial<Record<IgnoredKeyword, unknown>> {
  $ref?: string;
  $defs?: Record<string, TableSchema | boolean>;
  definitions?: Record<string, TableSchema | boolean>;
  type?: string | readonly string[];
  title?: string;
  description?: string;
  format?: string;
  const?: unknown;
  enum?: readonly unknown[];
  oneOf?: readonly (TableSchema | boolean)[];
  anyOf?: readonly (TableSchema | boolean)[];
  allOf?: readonly (TableSchema | boolean)[];
  properties?: Record<string, TableSchema | boolean>;
  items?: TableSchema | boolean | readonly (TableSchema | boolean)[];
}

export type RowKey = string | number;

export interface DetailStatus {
  status: "loading" | "error";
  error?: unknown;
  retry: () => void;
}

export interface RowDetail<T> {
  /** `data` is what `load` returned for this row. */
  render: (row: T, index: number, data: any) => ReactNode;
  /**
   * Fetches the data for one row, such as an API call using its id. Runs when
   * the row opens; the result stays with that row while it sorts and scrolls.
   */
  load?: (row: T) => unknown;
  /** Replaces the default loading and error messages. */
  renderStatus?: (state: DetailStatus) => ReactNode;
  /** Slide open and closed. Defaults to `true`. */
  animated?: boolean;
  /** Panel height in px. Measured from the content when omitted. */
  height?: number | ((row: T) => number);
  /** Rows that return `false` have nothing to open. */
  canExpand?: (row: T) => boolean;
  /** Keep at most one row open. */
  single?: boolean;
}

export type SortDirection = "asc" | "desc";

export interface SortState {
  key: string;
  direction: SortDirection;
}

export type ColumnAlign = "left" | "center" | "right";

export type ColumnFormat<T> =
  | "text"
  | "number"
  | "date"
  | "datetime"
  | ({ type: "number" } & Intl.NumberFormatOptions)
  | ({ type: "date" | "datetime" } & Intl.DateTimeFormatOptions)
  | ((value: any, row: T) => string);

/** Reads the span from a field of the row. */
export interface SpanField {
  field: string;
}

export type ColumnSpan<T> =
  | number
  | SpanField
  | ((row: T, index: number, rows: readonly T[]) => number | undefined);

export interface VisibleRule {
  field: string;
  /** One value, or a list of accepted values. */
  equals: unknown;
}

export interface ColumnUi<T = any> {
  title?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: ColumnAlign;
  hidden?: boolean;
  sortable?: boolean;
  /** Orders two non-empty values. Empty values always come last. */
  compare?: (a: any, b: any, rowA: T, rowB: T) => number;
  format?: ColumnFormat<T>;
  /** Computes the value instead of reading it from the row. */
  value?: (row: T) => unknown;
  /** Leaves the cell blank on rows that do not match. */
  visibleWhen?: VisibleRule | ((row: T) => boolean);
  /** `"auto"` merges neighbouring rows that hold the same value. */
  rowSpan?: "auto" | ColumnSpan<T>;
  colSpan?: ColumnSpan<T>;
  /** A name from the `cells` prop, or the renderer itself. */
  cell?: string | CellRenderer<T>;
  cellOptions?: Record<string, unknown>;
  className?: string;
  style?: ColumnStyle;
}

export interface UiSchema<T = any> {
  /** Column keys in display order. `"*"` stands for every column not listed. */
  order?: readonly string[];
  /** Initial sort. */
  sort?: SortState;
  /** Settings by column key. Nested fields use a path such as `"address.city"`. */
  columns?: Record<string, ColumnUi<T>>;
}

export interface CellProps<T = any> {
  value: any;
  /** The value after formatting. */
  text: string;
  row: T;
  /** Position of the row as displayed. */
  index: number;
  /** Column key. */
  column: string;
  options: Record<string, any>;
}

export type ColumnKind =
  | "text"
  | "number"
  | "boolean"
  | "date"
  | "datetime"
  | "list"
  | "object";

export interface Column<T> {
  key: string;
  title: string;
  description?: string;
  hidden: boolean;
  sortable: boolean;
  /** Changes only when the way the column sorts changes. */
  sortId: string;
  kind: ColumnKind;
  labelled: boolean;
  align: ColumnAlign;
  ui: ColumnUi<T>;
  cell?: CellRenderer<T>;
  isVisible: (row: T) => boolean;
  value: (row: T) => unknown;
  text: (row: T) => string;
}
