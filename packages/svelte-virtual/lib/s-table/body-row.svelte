<script lang="ts" generics="T">
  import Td from "../table/td.svelte";
  import Tr from "../table/tr.svelte";
  import BodyCell from "./body-cell.svelte";
  import { EXPAND_KEY, isRowClick } from "./expand";
  import ExpandButton from "./expand-button.svelte";
  import { JUSTIFY } from "./layout";
  import type { PlacedCell } from "./merge";
  import type { Column, RowAttributes } from "./types";

  let {
    index,
    rows,
    columns,
    cells,
    rowHeight,
    headerHeight,
    attributes = {},
    expandable,
    expanded,
    onToggle,
  }: {
    index: number;
    rows: readonly T[];
    columns: readonly Column<T>[];
    cells: readonly PlacedCell[];
    rowHeight: number;
    headerHeight: number;
    attributes?: RowAttributes;
    expandable: boolean;
    expanded: boolean;
    onToggle: () => void;
  } = $props();

  const parts = $derived.by(() => {
    const { style = "", onclick, ...rest } = attributes;
    return { style, onclick, rest };
  });

  const handleClick: RowAttributes["onclick"] = (event) => {
    parts.onclick?.(event);
    if (expandable && isRowClick(event)) onToggle();
  };
</script>

<Tr
  {...parts.rest}
  rowIndex={index}
  onclick={handleClick}
  style="height:{rowHeight}px;{expandable ? 'cursor:pointer;' : ''}{parts.style}"
>
  {#each cells as placed (columns[placed.col]?.key)}
    {@const column = columns[placed.col]}
    {#if column?.key === EXPAND_KEY}
      <Td colIndex={placed.col} style="justify-content:{JUSTIFY.center}">
        {#if expandable}
          <ExpandButton {expanded} {onToggle} />
        {/if}
      </Td>
    {:else if column}
      <BodyCell {column} {placed} row={rows[placed.owner] as T} {index} {rowHeight} {headerHeight} />
    {/if}
  {/each}
</Tr>
