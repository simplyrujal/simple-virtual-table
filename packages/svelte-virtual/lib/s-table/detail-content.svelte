<script lang="ts" generics="T">
  import { onMount, untrack } from "svelte";
  import type { DetailLoader } from "./detail-loader";
  import type { DetailStatus, RowDetail, RowKey } from "./types";

  let {
    detail,
    row,
    index,
    id,
    isOpen,
    loader,
  }: {
    detail: RowDetail<T>;
    row: T;
    index: number;
    id: RowKey;
    /** False while the panel slides shut. */
    isOpen: boolean;
    loader: DetailLoader;
  } = $props();

  let entry = $state.raw(untrack(() => loader.get(id)));
  onMount(() => loader.subscribe(() => (entry = loader.get(id))));

  const load = () => detail.load?.(row);
  $effect(() => {
    if (isOpen) untrack(() => detail.load && loader.open(id, load));
  });

  const statusState = $derived<DetailStatus>({
    status: entry?.status === "error" ? "error" : "loading",
    error: entry?.error,
    retry: () => loader.retry(id, load),
  });
</script>

{#if !detail.load}
  {@render detail.render(row, index, undefined)}
{:else if entry?.status === "ready"}
  {@render detail.render(row, index, entry.data)}
{:else if detail.renderStatus}
  {@render detail.renderStatus(statusState)}
{:else if statusState.status === "loading"}
  <span role="status">Loading…</span>
{:else}
  <span role="alert">
    Could not load this.
    <button type="button" onclick={statusState.retry}>Try again</button>
  </span>
{/if}
