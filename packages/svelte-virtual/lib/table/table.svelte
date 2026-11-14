<script lang="ts">
  import { setContext } from "svelte";
  import { tableContextKey } from "./context";
  import { buildSpanLayout, type SpanLayout } from "./spans";

  interface CellSpanSource {
    rowSpan?: number;
    colSpan?: number;
  }

  let {
    totalData,
    rowHeight = 40,
    height = 400,
    containerStyle = {},
    overscan = 5,
    containerClassName = "",
    resizable = false,
    getCellSpan = undefined,
    children,
  }: {
    totalData: number;
    rowHeight?: number;
    height?: number;
    containerStyle?: Record<string, string | number>;
    overscan?: number;
    containerClassName?: string;
    resizable?: boolean;
    getCellSpan?: (row: number, col: number) => CellSpanSource | null | undefined;
    children: any;
  } = $props();

  let scrollTop = $state(0);
  let columnWidths = $state<number[]>([]);
  let headerHeight = $state(0);

  const visibleStart = $derived(Math.floor(Math.max(0, scrollTop - headerHeight) / rowHeight));
  const visibleEnd = $derived(Math.ceil((Math.max(0, scrollTop - headerHeight) + height) / rowHeight));
  const startIndex = $derived(Math.max(0, visibleStart - overscan));
  const endIndex = $derived(Math.min(totalData, visibleEnd + overscan));

  const contentWidth = $derived(columnWidths.reduce((sum, w) => sum + w, 0));
  const columnCount = $derived(columnWidths.length);

  const prefixWidths = $derived.by(() => {
    const prefix = new Array<number>(columnWidths.length + 1);
    prefix[0] = 0;
    for (let i = 0; i < columnWidths.length; i++) prefix[i + 1] = prefix[i] + columnWidths[i];
    return prefix;
  });

  let pendingWidths: number[] = [];

  const beginColumnRegistration = () => {
    pendingWidths = [];
  };

  const registerColumn = (index: number, width: number, colSpan = 1) => {
    const widthPerCol = width / colSpan;
    for (let i = 0; i < colSpan; i++) {
      pendingWidths[index + i] = widthPerCol;
    }
  };

  const commitColumnWidths = () => {
    columnWidths = pendingWidths.filter((w) => w !== undefined);
  };

  const setColumnWidth = (index: number, width: number) => {
    const next = columnWidths.slice();
    next[index] = width;
    columnWidths = next;
    pendingWidths = next.slice();
  };

  const spanLayout: SpanLayout = $derived.by(() => {
    if (!getCellSpan || columnCount === 0) {
      return { cells: [], covered: new Set<number>() };
    }
    const rows = Array.from({ length: Math.max(0, endIndex - startIndex) }, (_, i) =>
      Array.from({ length: columnCount }, (__, col) => ({ row: i + startIndex, col }))
    );
    return buildSpanLayout({
      startIndex,
      endIndex,
      columnCount,
      rows: rows.map((r) => r.map((c) => c)),
      resolve: (row, col) => getCellSpan(row, col) ?? null,
    });
  });

  setContext(tableContextKey, {
    get totalData() {
      return totalData;
    },
    get startIndex() {
      return startIndex;
    },
    get endIndex() {
      return endIndex;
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
    get contentWidth() {
      return contentWidth;
    },
    get columnWidths() {
      return columnWidths;
    },
    get prefixWidths() {
      return prefixWidths;
    },
    get columnCount() {
      return columnCount;
    },
    get spanLayout() {
      return spanLayout;
    },
    beginColumnRegistration,
    registerColumn,
    commitColumnWidths,
    setColumnWidth,
    get resizable() {
      return resizable;
    },
    setHeaderHeight(h: number) {
      headerHeight = h;
    },
  });

  const handleScroll = (event: Event) => {
    scrollTop = (event.target as HTMLDivElement).scrollTop;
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
  style:height="{height}px"
  style:width="fit-content"
  style:max-width="100%"
  style:overflow="auto"
  style:position="relative"
  style:border="1px solid"
  style:border-radius="4px"
  style={customStyle}
>
  {@render children()}
</div>
