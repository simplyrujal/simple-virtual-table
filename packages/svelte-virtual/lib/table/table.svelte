<script lang="ts">
  import { setContext, type Snippet } from "svelte";
  import {
    tableContextKey,
    type GetCellSpan,
    type HeaderSource,
    type TableContext,
  } from "./context";

  let {
    totalData = undefined,
    rowHeight = 40,
    height = 400,
    containerStyle = {},
    overscan = 5,
    containerClassName = "",
    resizable = false,
    getCellSpan = undefined,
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
    getCellSpan?: GetCellSpan;
    children: Snippet;
  } = $props();

  let scrollTop = $state(0);
  let header = $state.raw<HeaderSource | null>(null);

  // Keyed by value so user resizes survive until a declared width changes.
  const declaredWidths = $derived(header?.widths.join() ?? "");
  let columnWidths = $derived(
    declaredWidths ? declaredWidths.split(",").map(Number) : []
  );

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
      columnWidths = columnWidths.map((w, i) => (i === index ? width : w));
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
  class={containerClassName}
  onscroll={handleScroll}
  style="border:1px solid;border-radius:4px;max-width:100%;{customStyle};height:{height}px;width:fit-content;overflow:auto;position:relative"
>
  {@render children()}
</div>
