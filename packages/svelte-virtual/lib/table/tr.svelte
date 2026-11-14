<script lang="ts">
  import { getContext, setContext } from "svelte";
  import { tbodyContextKey, trContextKey } from "./context";
  import { spanAt } from "./spans";

  let {
    children,
    rowIndex,
    style = "",
    ...restProps
  }: {
    children: any;
    rowIndex: number;
    style?: string;
    [key: string]: any;
  } = $props();

  const tbodyContext = getContext(tbodyContextKey) as any;
  if (!tbodyContext) {
    throw new Error("Tr component must be used inside Tbody component");
  }

  const height = $derived.by(() => {
    const layout = tbodyContext.spanLayout;
    let maxSpan = 1;
    for (const cell of layout.cells) {
      if (cell.row === rowIndex && cell.rowSpan > maxSpan) maxSpan = cell.rowSpan;
    }
    return tbodyContext.rowHeight * maxSpan;
  });

  let cursor = 0;

  setContext(trContextKey, {
    get columnCount() {
      return tbodyContext.columnCount;
    },
    get prefixWidths() {
      return tbodyContext.prefixWidths;
    },
    get columnWidths() {
      return tbodyContext.columnWidths;
    },
    get rowHeight() {
      return tbodyContext.rowHeight;
    },
    get rowIndex() {
      return rowIndex;
    },
    get startIndex() {
      return tbodyContext.startIndex;
    },
    get endIndex() {
      return tbodyContext.endIndex;
    },
    isCovered(col: number) {
      return tbodyContext.isCovered(rowIndex, col);
    },
    spanAt(col: number) {
      return spanAt(tbodyContext.spanLayout, rowIndex, col, tbodyContext.columnCount);
    },
    nextColSpan(declared: number) {
      while (
        cursor < tbodyContext.columnCount &&
        tbodyContext.isCovered(rowIndex, cursor)
      ) {
        cursor++;
      }
      const col = cursor;
      cursor = col + declared;
      return col;
    },
  });
</script>

<div
  style:position="absolute"
  style:left="0"
  style:right="0"
  style:top="{rowIndex * tbodyContext.rowHeight}px"
  style:display="flex"
  style:width="100%"
  style:min-width="{tbodyContext.contentWidth}px"
  style:height="{height}px"
  style:border-bottom="1px solid #e0e0e0"
  style:background-color={rowIndex % 2 === 0 ? "#ffffff" : "#fafafa"}
  style:box-sizing="border-box"
  style={style}
  {...restProps}
>
  {@render children()}
</div>
