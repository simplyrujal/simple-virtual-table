<script lang="ts">
  import { setContext, type Snippet } from "svelte";
  import { fullWidthContextKey } from "../table/context";

  let {
    top,
    height,
    onMeasure,
    children,
  }: {
    top: number;
    height: number;
    /** Receives the content height. Omit when the height is fixed. */
    onMeasure?: (height: number) => void;
    children: Snippet;
  } = $props();

  setContext(fullWidthContextKey, true);

  const BORDER = 1;

  const report = (contentHeight: number) => {
    if (contentHeight > 0) onMeasure?.(contentHeight + BORDER);
  };
</script>

<div
  data-row-detail
  style="position:absolute;left:0;right:0;top:{top}px;height:{height}px;overflow:{onMeasure ? 'hidden' : 'auto'};box-sizing:border-box;border-bottom:{BORDER}px solid #e0e0e0;background-color:#ffffff"
>
  <div
    bind:offsetHeight={null, report}
    style="display:flow-root;box-sizing:border-box;padding:12px 16px"
  >
    {@render children()}
  </div>
</div>
