<script lang="ts">
  import { getContext } from "svelte";
  import { trContextKey } from "./context";

  let {
    children,
    colIndex,
    colSpan = 1,
    rowSpan = 1,
    style = "",
    ...restProps
  }: {
    children: any;
    colIndex?: number;
    colSpan?: number;
    rowSpan?: number;
    style?: string;
    [key: string]: any;
  } = $props();

  const trContext = getContext(trContextKey) as any;
  if (!trContext) {
    throw new Error("<Td> must be used inside <Tr>");
  }

  // Auto-assigned position is fixed at creation (deterministic per row order);
  // an explicit colIndex stays reactive.
  const autoCol = colIndex === undefined ? trContext.nextColSpan(colSpan) : -1;
  const col = $derived(colIndex !== undefined ? colIndex : autoCol);
  const resolved = $derived(trContext.spanAt(col));
  const effectiveRowSpan = $derived(resolved?.rowSpan ?? rowSpan);
  const effectiveColSpan = $derived(resolved?.colSpan ?? colSpan);

  const width = $derived.by(() => {
    const prefix = trContext.prefixWidths as number[];
    if (prefix.length <= 1) return 0;
    const start = Math.min(col, prefix.length - 1);
    const end = Math.min(col + effectiveColSpan, prefix.length - 1);
    return prefix[end] - prefix[start];
  });

  const height = $derived(trContext.rowHeight * effectiveRowSpan);
</script>

<div
  style:width="{width}px"
  style:height="{height}px"
  style:padding="8px 16px"
  style:font-size="14px"
  style:border-right={trContext.columnCount > 0 &&
  col + effectiveColSpan - 1 < trContext.columnCount - 1
    ? "1px solid #e0e0e0"
    : "none"}
  style:display="flex"
  style:align-items="center"
  style:overflow="hidden"
  style:text-overflow="ellipsis"
  style:white-space="nowrap"
  style:flex-shrink="0"
  style:flex-grow="0"
  style:box-sizing="border-box"
  style:background-color="inherit"
  style:z-index={effectiveRowSpan > 1 ? 1 : "auto"}
  style={style}
  {...restProps}
>
  {@render children()}
</div>
