<script lang="ts" generics="T">
  import Td from "../table/td.svelte";
  import CellContent from "./cell-content.svelte";
  import { JUSTIFY, stripeColor } from "./layout";
  import type { PlacedCell } from "./merge";
  import type { Column } from "./types";

  let {
    column,
    placed,
    row,
    index,
    rowHeight,
    headerHeight,
  }: {
    column: Column<T>;
    placed: PlacedCell;
    /** Row that fills the cell. */
    row: T;
    index: number;
    rowHeight: number;
    headerHeight: number;
  } = $props();

  const canMerge = $derived(column.ui.rowSpan !== undefined);

  // `sticky` keeps the content on screen: it starts level with the first row and
  // follows the scroll to the end of the merge. It needs
  // `overflow: clip` because `hidden` would stop it from working.
  const style = $derived(
    [
      `justify-content:${JUSTIFY[column.align]}`,
      placed.owner !== index && `background-color:${stripeColor(placed.owner)}`,
      canMerge && "align-items:flex-start;padding:0 16px;overflow:clip",
      column.ui.style,
    ]
      .filter(Boolean)
      .join(";")
  );
</script>

<Td colIndex={placed.col} colSpan={placed.colSpan} class={column.ui.className} {style}>
  {#if canMerge}
    <div
      style="position:sticky;top:{headerHeight}px;height:{rowHeight}px;box-sizing:border-box;display:flex;align-items:center;min-width:0"
    >
      <CellContent {column} {row} index={placed.owner} />
    </div>
  {:else}
    <CellContent {column} {row} index={placed.owner} />
  {/if}
</Td>
