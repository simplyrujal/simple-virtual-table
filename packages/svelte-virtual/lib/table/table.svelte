<script lang="ts">
  import { getContext, setContext, untrack, type Snippet } from "svelte";
  import {
    fullWidthContextKey,
    tableContextKey,
    type GetCellSpan,
    type HeaderSource,
    type TableContext,
  } from "./context";
  import { fillWidths, resizeColumn, type ColumnSizing } from "./fill";
  import { createOffsets } from "./offsets";

  let {
    totalData = undefined,
    rowHeight = 40,
    height = 400,
    containerStyle = {},
    overscan = 5,
    containerClassName = "",
    resizable = false,
    fullWidth = getContext<boolean | undefined>(fullWidthContextKey) ?? false,
    getCellSpan = undefined,
    extraHeights = undefined,
    children,
  }: {
    /** Only needed when `Tbody` is not given `data`. */
    totalData?: number;
    rowHeight?: number;
    height?: number;
    containerStyle?: Record<string, string | number>;
    overscan?: number;
    containerClassName?: string;
    resizable?: boolean;
    /** Stretch columns to the available width. On by default in expanded rows. */
    fullWidth?: boolean;
    getCellSpan?: GetCellSpan;
    /** Extra space in px to leave below a row, by row index. */
    extraHeights?: ReadonlyMap<number, number>;
    children: Snippet;
  } = $props();

  let scrollTop = $state(0);
  let header = $state.raw<HeaderSource | null>(null);

  // Keyed by value so user resizes survive until a declared width changes.
  const declaredWidths = $derived(header?.widths.join() ?? "");
  let sizing = $derived<ColumnSizing>({
    widths: declaredWidths ? declaredWidths.split(",").map(Number) : [],
    maxWidths: untrack(() => header?.maxWidths ?? []),
    resized: false,
  });
  let contentRect = $state.raw<DOMRectReadOnly>();
  const viewportWidth = $derived(Math.floor(contentRect?.width ?? 0));
  const availableWidth = $derived(fullWidth ? viewportWidth : 0);
  const columnWidths = $derived(fillWidths(sizing, availableWidth));

  const offsets = $derived(createOffsets(rowHeight, extraHeights));
  const contentWidth = $derived(columnWidths.reduce((sum, w) => sum + w, 0));

  const prefixWidths = $derived.by(() => {
    const prefix = [0];
    for (const width of columnWidths) prefix.push(prefix[prefix.length - 1] + width);
    return prefix;
  });

  setContext<TableContext>(tableContextKey, {
    get totalData() {
      return totalData;
    },
    get rowHeight() {
      return rowHeight;
    },
    get offsets() {
      return offsets;
    },
    get height() {
      return height;
    },
    get overscan() {
      return overscan;
    },
    get scrollTop() {
      return scrollTop;
    },
    get headerHeight() {
      return header?.headerHeight ?? 0;
    },
    get resizable() {
      return resizable;
    },
    get viewportWidth() {
      return viewportWidth;
    },
    get contentWidth() {
      return contentWidth;
    },
    get prefixWidths() {
      return prefixWidths;
    },
    get columnCount() {
      return columnWidths.length;
    },
    get getCellSpan() {
      return getCellSpan;
    },
    setHeader(next) {
      header = next;
    },
    setColumnWidth(index, width) {
      sizing = resizeColumn(sizing, columnWidths, index, width);
    },
  });

  const handleScroll = (event: Event) => {
    scrollTop = (event.currentTarget as HTMLDivElement).scrollTop;
  };

  const customStyle = $derived(
    Object.entries(containerStyle)
      .map(([k, v]) => `${k}:${v}`)
      .join(";")
  );
</script>

<div
  bind:contentRect
  class={containerClassName}
  onscroll={handleScroll}
  style="border:1px solid;border-radius:4px;max-width:100%;{customStyle};height:{height}px;width:{fullWidth ? 'auto' : 'fit-content'};overflow:auto;position:relative"
>
  {@render children()}
</div>
