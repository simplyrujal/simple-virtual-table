<script lang="ts">
  import { getContext, setContext } from "svelte";
  import { tableContextKey, tbodyContextKey } from "./context";
  import { coverKey } from "./spans";

  let { children, style = "", ...props } = $props();

  const tableContext = getContext(tableContextKey) as any;
  if (!tableContext) throw new Error("<Tbody> must be used inside <Table>");

  const totalHeight = $derived(tableContext.totalData * tableContext.rowHeight);

  setContext(tbodyContextKey, {
    get contentWidth() {
      return tableContext.contentWidth;
    },
    get rowHeight() {
      return tableContext.rowHeight;
    },
    get columnWidths() {
      return tableContext.columnWidths;
    },
    get prefixWidths() {
      return tableContext.prefixWidths;
    },
    get columnCount() {
      return tableContext.columnCount;
    },
    get startIndex() {
      return tableContext.startIndex;
    },
    get endIndex() {
      return tableContext.endIndex;
    },
    get spanLayout() {
      return tableContext.spanLayout;
    },
    isCovered(row: number, col: number) {
      return tableContext.spanLayout.covered.has(
        coverKey(row, col, tableContext.columnCount)
      );
    },
  });
</script>

<div
  style:position="relative"
  style:height="{totalHeight}px"
  style:width="100%"
  style:min-width="{tableContext.contentWidth}px"
  style:box-sizing="border-box"
  style={style}
  {...props}
>
  {@render children(tableContext.startIndex, tableContext.endIndex)}
</div>
