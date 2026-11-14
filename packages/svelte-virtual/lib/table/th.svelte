<script lang="ts">
  import { getContext, onMount } from "svelte";
  import { theadContextKey } from "./context";

  let {
    children,
    colIndex,
    width = 100,
    colSpan = 1,
    minWidth = 50,
    maxWidth = undefined,
    style = "",
    ...restProps
  }: {
    children: any;
    colIndex?: number;
    width?: number;
    colSpan?: number;
    minWidth?: number;
    maxWidth?: number;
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

  const isResizable = $derived(
    theadContext.resizable &&
      colSpan === 1 &&
      col + colSpan - 1 < theadContext.columnCount - 1
  );

  let dragging = $state(false);
  let dragStartX = 0;
  let dragStartWidth = 0;

  const clamp = (next: number) =>
    Math.min(maxWidth ?? Number.POSITIVE_INFINITY, Math.max(minWidth, next));

  const onPointerDown = (e: PointerEvent) => {
    if (!isResizable) return;
    e.preventDefault();
    e.stopPropagation();
    dragStartX = e.clientX;
    dragStartWidth = effectiveWidth;
    dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const next = clamp(Math.round(dragStartWidth + (e.clientX - dragStartX)));
    theadContext.setColumnWidth(col, next);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!isResizable) return;
    const step = e.shiftKey ? 25 : 10;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      theadContext.setColumnWidth(
        col,
        clamp(effectiveWidth + (e.key === "ArrowRight" ? step : -step))
      );
    }
  };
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
  {#if isResizable}
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize column"
      aria-valuenow={Math.round(effectiveWidth)}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      tabindex="0"
      data-resize-handle
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointercancel={onPointerUp}
      onkeydown={onKeyDown}
      style:position="absolute"
      style:top="0"
      style:right="-4px"
      style:width="8px"
      style:height="100%"
      style:cursor="col-resize"
      style:z-index="20"
      style:touch-action="none"
      style:background-color={dragging ? "rgba(100,108,255,0.35)" : "transparent"}
      style:transition={dragging ? "none" : "background-color 0.15s"}
    ></div>
  {/if}
</div>
