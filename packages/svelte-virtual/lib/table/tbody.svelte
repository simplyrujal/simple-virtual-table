<script lang="ts" generics="T = never">
  import { getContext, setContext, untrack, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    tableContextKey,
    tbodyContextKey,
    type TableContext,
    type TbodyContext,
  } from "./context";
  import RowScope from "./row-scope.svelte";
  import {
    buildSpanLayout,
    isCovered,
    normalizeSpan,
    pinnedRows,
    resolveRowSpans,
    spanAt,
    type CellShape,
    type SpanCell,
  } from "./spans";

  // Without `data`, T stays `never` and the snippet receives the row window.
  type RowsSnippet = [T] extends [never]
    ? Snippet<[startIndex: number, endIndex: number]>
    : Snippet<[row: T, index: number]>;

  let {
    data,
    children,
    rowKey,
    style = "",
    ...props
  }: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    data?: readonly T[];
    children: RowsSnippet;
    rowKey?: (row: T, index: number) => unknown;
    style?: string;
  } = $props();

  const table = getContext<TableContext | undefined>(tableContextKey);
  if (!table) throw new Error("<Tbody> must be used inside <Table>");

  const totalData = $derived.by(() => {
    const total = data?.length ?? table.totalData;
    if (total === undefined) {
      throw new Error("Pass `data` to <Tbody>, or `totalData` to <Table>");
    }
    return total;
  });

  const scrollTop = $derived.by(() => {
    const max = totalData * table.rowHeight + table.headerHeight - table.height;
    const clamped = Math.min(table.scrollTop, Math.max(0, max));
    return Math.max(0, clamped - table.headerHeight);
  });
  const startIndex = $derived(
    Math.max(0, Math.floor(scrollTop / table.rowHeight) - table.overscan)
  );
  const endIndex = $derived(
    Math.min(
      totalData,
      Math.ceil((scrollTop + table.height) / table.rowHeight) + table.overscan
    )
  );

  const layout = $derived.by(() => {
    const { getCellSpan, columnCount } = table;
    if (!getCellSpan || columnCount === 0) return null;
    return buildSpanLayout({
      startIndex,
      endIndex,
      columnCount,
      resolve: (row, col) => {
        const span = getCellSpan(row, col);
        if (!span) return null;
        return {
          rowSpan: normalizeSpan(span.rowSpan),
          colSpan: normalizeSpan(span.colSpan),
        };
      },
    });
  });

  const NO_SPANS: SpanCell[] = [];
  const rows = new Map<number, CellShape[]>();
  let rowsVersion = $state(0);
  const bumpRows = () => untrack(() => rowsVersion++);

  const rowSpans = $derived.by(() => {
    rowsVersion;
    return rows.size > 0 ? resolveRowSpans(rows) : NO_SPANS;
  });

  const pinned = $derived(pinnedRows(rowSpans, startIndex).join());
  const visible = $derived([
    ...(pinned ? pinned.split(",").map(Number) : []),
    ...Array.from(
      { length: Math.max(0, endIndex - startIndex) },
      (_, i) => startIndex + i
    ),
  ].filter((index) => index < totalData));

  setContext<TbodyContext>(tbodyContextKey, {
    get totalData() {
      return totalData;
    },
    get rowSpans() {
      return layout ? NO_SPANS : rowSpans;
    },
    registerRow(rowIndex, shapes) {
      rows.set(rowIndex, shapes);
      bumpRows();
      return () => {
        if (rows.get(rowIndex) !== shapes) return;
        rows.delete(rowIndex);
        bumpRows();
      };
    },
    spanAt: (row, col) => layout && spanAt(layout, row, col),
    isCovered: (row, col) =>
      layout !== null &&
      col < table.columnCount &&
      isCovered(layout, row, col, table.columnCount),
    maxRowSpan: (row) =>
      (layout?.cells ?? []).reduce(
        (max, cell) => (cell.row === row ? Math.max(max, cell.rowSpan) : max),
        1
      ),
  });
</script>

<div
  {...props}
  style="position:relative;height:{totalData * table.rowHeight}px;width:100%;min-width:{table.contentWidth}px;box-sizing:border-box;{style}"
>
  {#if data}
    {@const renderRow = children as unknown as Snippet<[T, number]>}
    {#each visible as index (rowKey ? rowKey(data[index], index) : index)}
      <RowScope {index}>
        {@render renderRow(data[index], index)}
      </RowScope>
    {/each}
  {:else}
    {@render (children as unknown as Snippet<[number, number]>)(startIndex, endIndex)}
  {/if}
</div>
