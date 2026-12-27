<script lang="ts">
  import { getContext, onMount, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    tableContextKey,
    theadContextKey,
    type TableContext,
    type TheadContext,
    type ThHandle,
  } from "./context";
  import { normalizeSpan } from "./spans";

  let {
    children,
    colIndex,
    width = 100,
    colSpan: colSpanProp = 1,
    minWidth = 50,
    maxWidth = undefined,
    style = "",
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
    colIndex?: number;
    width?: number;
    colSpan?: number;
    minWidth?: number;
    maxWidth?: number;
    style?: string;
  } = $props();

  const table = getContext<TableContext>(tableContextKey);
  const thead = getContext<TheadContext | undefined>(theadContextKey);
  if (!thead) throw new Error("Th component must be used inside Thead component");

  const colSpan = $derived(normalizeSpan(colSpanProp));
  let element: HTMLElement | undefined;
  const cell: ThHandle = {
    rowSpan: 1,
    get element() {
      return element;
    },
    get colIndex() {
      return colIndex;
    },
    get colSpan() {
      return colSpan;
    },
    get width() {
      return width;
    },
    get maxWidth() {
      return maxWidth;
    },
  };
  thead.cells.add(cell);
  onMount(() => thead.cells.mounted(cell));

  const col = $derived(thead.cells.columnOf(cell));

  const effectiveWidth = $derived.by(() => {
    const prefix = table.prefixWidths;
    if (prefix.length <= 1) return width;
    const start = Math.min(col, prefix.length - 1);
    const end = Math.min(col + colSpan, prefix.length - 1);
    return prefix[end] - prefix[start];
  });

  const isResizable = $derived(
    table.resizable &&
      colSpan === 1 &&
      col + colSpan - 1 < table.columnCount - 1
  );

  const borderRight = $derived(
    col + colSpan < table.columnCount ? "1px solid #e0e0e0" : "none"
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
    table.setColumnWidth(col, next);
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
      table.setColumnWidth(
        col,
        clamp(effectiveWidth + (e.key === "ArrowRight" ? step : -step))
      );
    }
  };
</script>

<div
  bind:this={element}
  {...restProps}
  style="position:relative;width:{effectiveWidth}px;height:100%;box-sizing:border-box;border-right:{borderRight};display:flex;align-items:center;user-select:none;flex-shrink:0;flex-grow:0;text-align:left;padding:8px 16px;font-weight:600;font-size:14px;{style}"
>
  {@render children?.()}
  {#if isResizable}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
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
