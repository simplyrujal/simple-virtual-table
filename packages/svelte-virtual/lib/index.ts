export { default as STable } from "./s-table/s-table.svelte";
export { default as Table } from "./table/table.svelte";
export { default as Tr } from "./table/tr.svelte";
export { default as Tbody } from "./table/tbody.svelte";
export { default as Thead } from "./table/thead.svelte";
export { default as Td } from "./table/td.svelte";
export { default as Th } from "./table/th.svelte";

export type { CellSpan, SpanCell, SpanLayout } from "./table/spans";
export type {
  CellProps,
  CellRenderer,
  ColumnFormat,
  ColumnSpan,
  ColumnUi,
  DetailStatus,
  RowDetail,
  RowKey,
  SortDirection,
  SortState,
  TableSchema,
  UiSchema,
  VisibleRule,
} from "./s-table/types";
