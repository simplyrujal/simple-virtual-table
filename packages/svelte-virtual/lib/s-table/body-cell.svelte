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
    headerHeight,
  }: {
    column: Column<T>;
    placed: PlacedCell;
    /** Row that fills the cell. */
    row: T;
    index: number;
    headerHeight: number;
  } = $props();

  const canMerge = $derived(column.ui.rowSpan !== undefined);

  // `sticky` keeps the content of a tall merged cell on screen. It needs
  // `overflow: clip` because `hidden` would stop it from working.
  const style = $derived(
    [
      `justify-content:${JUSTIFY[column.align]}`,
      placed.owner !== index && `background-color:${stripeColor(placed.owner)}`,
      canMerge && "overflow:clip",
      column.ui.style,
    ]
      .filter(Boolean)
      .join(";")
  );
</script>

<Td colIndex={placed.col} colSpan={placed.colSpan} class={column.ui.className} {style}>
  {#if canMerge}
    <div
      style="position:sticky;top:{headerHeight}px;bottom:0;display:flex;align-items:center;min-width:0"
    >
      <CellContent {column} {row} index={placed.owner} />
    </div>
  {:else}
    <CellContent {column} {row} index={placed.owner} />
  {/if}
</Td>
