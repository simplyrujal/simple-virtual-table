<script lang="ts" generics="T">
  import type { Column } from "./types";

  let { column, row, index }: { column: Column<T>; row: T; index: number } = $props();
</script>

{#if !column.cell}
  <span style="min-width:0;overflow:hidden;text-overflow:ellipsis">{column.text(row)}</span>
{:else if column.isVisible(row)}
  {@render column.cell({
    value: column.value(row),
    text: column.text(row),
    row,
    index,
    column: column.key,
    options: column.ui.cellOptions ?? {},
  })}
{/if}
