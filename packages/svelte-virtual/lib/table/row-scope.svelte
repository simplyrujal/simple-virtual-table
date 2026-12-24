<script lang="ts">
  import { setContext, type Snippet } from "svelte";
  import { rowIndexContextKey } from "./context";

  let { index, children }: { index: number; children: Snippet } = $props();

  setContext(rowIndexContextKey, () => index);
</script>

{@render children()}
