<script lang="ts">
  import { getContext, onMount } from "svelte";
  import { theadContextKey } from "./context";

  let {
    children,
    colIndex,
    width = 100,
    colSpan = 1,
    style = "",
    ...restProps
  }: {
    children: any;
    colIndex?: number;
    width?: number;
    colSpan?: number;
    style?: string;
    [key: string]: any;
  } = $props();

  const theadContext = getContext(theadContextKey) as any;
  if (!theadContext) {
    throw new Error("Th component must be used inside Thead component");
  }

  const col = colIndex !== undefined ? colIndex : theadContext.nextColSpan(colSpan);

  onMount(() => {
    theadContext.registerColumn(col, width, colSpan);
  });

  const effectiveWidth = $derived.by(() => {
    const prefix = theadContext.prefixWidths as number[];
    if (!prefix || prefix.length <= 1) return width;
    const start = Math.min(col, prefix.length - 1);
    const end = Math.min(col + colSpan, prefix.length - 1);
    return prefix[end] - prefix[start];
  });
</script>

<div
  style:position="relative"
  style:width="{effectiveWidth}px"
  style:height="100%"
  style:box-sizing="border-box"
  style:border-right={theadContext.columnCount > 0 &&
  col + colSpan - 1 < theadContext.columnCount - 1
    ? "1px solid #e0e0e0"
    : "none"}
  style:display="flex"
  style:align-items="center"
  style:user-select="none"
  style:flex-shrink="0"
  style:flex-grow="0"
  style:text-align="left"
  style:padding="8px 16px"
  style:font-weight="600"
  style:font-size="14px"
  style={style}
  {...restProps}
>
  {@render children()}
</div>
