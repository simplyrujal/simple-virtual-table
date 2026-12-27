<script lang="ts">
  import { getContext, setContext, type Snippet } from "svelte";
  import { fullWidthContextKey, tableContextKey, type TableContext } from "../table/context";

  let {
    top,
    height,
    fixedHeight,
    onMeasure,
    children,
  }: {
    top: number;
    /** Height shown now, which changes while the panel slides. */
    height: number;
    /** Height when open, if it is fixed. */
    fixedHeight?: number;
    /** Receives the content height. Omit when the height is fixed. */
    onMeasure?: (height: number) => void;
    children: Snippet;
  } = $props();

  const table = getContext<TableContext>(tableContextKey);
  const width = $derived(table.viewportWidth ? `${table.viewportWidth}px` : "100%");

  setContext(fullWidthContextKey, true);

  const BORDER = 1;

  const report = (contentHeight: number) => {
    if (contentHeight > 0) onMeasure?.(contentHeight + BORDER);
  };
</script>

<div
  data-row-detail
  style="position:absolute;left:0;right:0;top:{top}px;height:{height}px;overflow:clip;box-sizing:border-box;border-bottom:{BORDER}px solid #e0e0e0;background-color:#ffffff"
>
  <div
    bind:offsetHeight={null, report}
    style="position:sticky;left:0;width:{width};{fixedHeight === undefined ? '' : `height:${fixedHeight - BORDER}px;overflow:auto;`}display:flow-root;box-sizing:border-box;padding:12px 16px"
  >
    {@render children()}
  </div>
</div>
