<script lang="ts">
  import { getContext, setContext } from "svelte";
  import { onMount } from "svelte";
  import { tableContextKey, theadContextKey } from "./context";

  const tableContext = getContext(tableContextKey) as any;
  if (!tableContext) throw new Error("<Thead> must be used inside <Table>");

  let {
    children,
    headerHeight = 50,
    style = "",
    ...props
  }: {
    children: any;
    headerHeight?: number;
    style?: string;
    [key: string]: any;
  } = $props();

  let cursor = 0;
  tableContext.beginColumnRegistration();

  setContext(theadContextKey, {
    get columnCount() {
      return tableContext.columnCount;
    },
    get prefixWidths() {
      return tableContext.prefixWidths;
    },
    get columnWidths() {
      return tableContext.columnWidths;
    },
    beginColumnRegistration: tableContext.beginColumnRegistration,
    registerColumn: tableContext.registerColumn,
    commitColumnWidths: tableContext.commitColumnWidths,
    setColumnWidth: tableContext.setColumnWidth,
    get resizable() {
      return tableContext.resizable;
    },
    nextColSpan(declared: number) {
      const col = cursor;
      cursor = col + declared;
      return col;
    },
  });

  onMount(() => {
    tableContext.setHeaderHeight(headerHeight);
    tableContext.commitColumnWidths();
  });
</script>

<div
  data-thead-container
  style:position="sticky"
  style:top="0"
  style:z-index="10"
  style:display="flex"
  style:height="{headerHeight}px"
  style:width="100%"
  style:min-width="{tableContext.contentWidth}px"
  style:box-sizing="border-box"
  style:background-color="#f5f5f5"
  style:border-bottom="2px solid #ddd"
  style={style}
  {...props}
>
  {@render children()}
</div>
