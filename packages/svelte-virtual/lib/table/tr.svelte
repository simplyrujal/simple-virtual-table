<script lang="ts">
  import { getContext, onMount, setContext, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    rowIndexContextKey,
    tableContextKey,
    tbodyContextKey,
    trContextKey,
    type CellHandle,
    type TableContext,
    type TbodyContext,
    type TrContext,
  } from "./context";
  import { CellList } from "./registry.svelte";
  import { coveredColumns } from "./spans";

  let {
    children,
    rowIndex: rowIndexProp = undefined,
    style = "",
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & {
    children: Snippet;
    /** Set automatically when `Tbody` is given `data`. */
    rowIndex?: number;
    style?: string;
  } = $props();

  const table = getContext<TableContext>(tableContextKey);
  const tbody = getContext<TbodyContext | undefined>(tbodyContextKey);
  if (!tbody) throw new Error("Tr component must be used inside Tbody component");

  const autoIndex = getContext<(() => number) | undefined>(rowIndexContextKey);
  const rowIndex = $derived.by(() => {
    const index = rowIndexProp ?? autoIndex?.();
    if (index === undefined) {
      throw new Error("<Tr> needs `rowIndex` unless <Tbody> is given `data`");
    }
    return index;
  });

  const covered = $derived(coveredColumns(tbody.rowSpans, rowIndex).join());
  const coveredCols = $derived(covered ? covered.split(",").map(Number) : []);

  const cells = new CellList<CellHandle>(
    (col) => coveredCols.includes(col) || tbody.isCovered(rowIndex, col)
  );

  const gapStart = (cell: CellHandle): number => {
    const previous = cells.previous(cell);
    if (!previous) return 0;
    const col = cells.columnOf(previous);
    const resolved = tbody.spanAt(rowIndex, col)?.colSpan ?? 1;
    return col + Math.max(resolved, previous.colSpan);
  };

  const shapes = $derived.by(() => {
    if (!cells.cells.some((cell) => cell.rowSpan > 1)) return null;
    return cells.cells.map(({ colIndex, colSpan, rowSpan }) => ({
      colIndex,
      colSpan,
      rowSpan,
    }));
  });

  onMount(() => cells.open());

  $effect(() => {
    if (shapes) return tbody.registerRow(rowIndex, shapes);
  });

  setContext<TrContext>(trContextKey, {
    get rowsBelow() {
      return tbody.totalData - rowIndex;
    },
    cells,
    gapStart,
    spanAt: (col) => tbody.spanAt(rowIndex, col),
  });
</script>

<div
  {...restProps}
  style="position:absolute;left:0;right:0;top:{table.offsets.top(rowIndex)}px;display:flex;width:100%;min-width:{table.contentWidth}px;height:{table.rowHeight * tbody.maxRowSpan(rowIndex)}px;border-bottom:1px solid #e0e0e0;background-color:{rowIndex % 2 === 0 ? '#ffffff' : '#fafafa'};box-sizing:border-box;{style}"
>
  {@render children()}
</div>
