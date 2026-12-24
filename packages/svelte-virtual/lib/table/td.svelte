<script lang="ts">
  import { getContext, onMount, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    tableContextKey,
    trContextKey,
    type CellHandle,
    type TableContext,
    type TrContext,
  } from "./context";
  import { normalizeSpan } from "./spans";

  let {
    children,
    colIndex,
    colSpan = 1,
    rowSpan = 1,
    style = "",
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
    colIndex?: number;
    colSpan?: number;
    rowSpan?: number;
    style?: string;
  } = $props();

  const table = getContext<TableContext>(tableContextKey);
  const tr = getContext<TrContext | undefined>(trContextKey);
  if (!tr) throw new Error("<Td> must be used inside <Tr>");

  let element: HTMLElement | undefined;
  const cell: CellHandle = {
    get element() {
      return element;
    },
    get colIndex() {
      return colIndex;
    },
    get colSpan() {
      return normalizeSpan(colSpan);
    },
    get rowSpan() {
      return normalizeSpan(rowSpan);
    },
  };
  tr.cells.add(cell);
  onMount(() => tr.cells.mounted(cell));

  const layout = $derived.by(() => {
    const col = tr.cells.columnOf(cell);
    const resolved = tr.spanAt(col);
    const cols = resolved && resolved.colSpan > 1 ? resolved.colSpan : cell.colSpan;
    const rows = resolved && resolved.rowSpan > 1 ? resolved.rowSpan : cell.rowSpan;
    const visibleRows = rows > 1 ? Math.min(rows, Math.max(1, tr.rowsBelow)) : 1;

    const prefix = table.prefixWidths;
    const last = prefix.length - 1;
    const start = Math.min(col, last);
    const width = prefix[Math.min(col + cols, last)] - prefix[start];
    const gap = prefix[start] - prefix[Math.min(tr.gapStart(cell), start)];
    const border = col + cols < table.columnCount ? "1px solid #e0e0e0" : "none";

    return `width:${width}px;margin-left:${gap}px;height:${table.rowHeight * visibleRows}px;border-right:${border};z-index:${visibleRows > 1 ? 1 : "auto"}`;
  });
</script>

<div
  bind:this={element}
  {...restProps}
  style="{layout};padding:8px 16px;font-size:14px;display:flex;align-items:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:0;flex-grow:0;box-sizing:border-box;background-color:inherit;{style}"
>
  {@render children?.()}
</div>
