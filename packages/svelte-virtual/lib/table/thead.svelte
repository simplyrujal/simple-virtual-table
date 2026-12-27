<script lang="ts">
  import { getContext, onDestroy, onMount, setContext, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    tableContextKey,
    theadContextKey,
    type TableContext,
    type TheadContext,
    type ThHandle,
  } from "./context";
  import { CellList } from "./registry.svelte";

  const table = getContext<TableContext | undefined>(tableContextKey);
  if (!table) throw new Error("<Thead> must be used inside <Table>");

  let {
    children,
    headerHeight = 50,
    style = "",
    ...props
  }: HTMLAttributes<HTMLDivElement> & {
    children: Snippet;
    headerHeight?: number;
    style?: string;
  } = $props();

  const cells = new CellList<ThHandle>(() => false);

  const widths = () => {
    const result: number[] = [];
    for (const cell of cells.cells) {
      const col = cells.columnOf(cell);
      for (let i = 0; i < cell.colSpan; i++) result[col + i] = cell.width / cell.colSpan;
    }
    return Array.from(result, (width) => width ?? 100);
  };

  const maxWidths = () => {
    const result: (number | undefined)[] = [];
    for (const cell of cells.cells) {
      if (cell.colSpan === 1) result[cells.columnOf(cell)] = cell.maxWidth;
    }
    return result;
  };

  setContext<TheadContext>(theadContextKey, { cells });

  onMount(() => {
    cells.open();
    table.setHeader({
      get headerHeight() {
        return headerHeight;
      },
      get widths() {
        return widths();
      },
      get maxWidths() {
        return maxWidths();
      },
    });
  });
  onDestroy(() => table.setHeader(null));
</script>

<div
  data-thead-container
  {...props}
  style="position:sticky;top:0;z-index:10;display:flex;height:{headerHeight}px;width:100%;min-width:{table.contentWidth}px;box-sizing:border-box;background-color:#f5f5f5;border-bottom:2px solid #ddd;{style}"
>
  {@render children()}
</div>
