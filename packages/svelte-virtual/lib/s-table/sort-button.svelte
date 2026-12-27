<script lang="ts">
  import type { SortDirection } from "./types";

  let {
    title,
    direction,
    onToggle,
  }: {
    title: string;
    direction: SortDirection | undefined;
    onToggle: () => void;
  } = $props();

  const ARROW = { asc: "▲", desc: "▼" };
  const LABEL = { asc: "sorted ascending", desc: "sorted descending" };
</script>

<button
  type="button"
  onclick={onToggle}
  aria-label={`${title}, ${direction ? LABEL[direction] : "not sorted"}`}
  style="display:flex;align-items:center;gap:6px;min-width:0;padding:0;border:none;background:none;color:inherit;font:inherit;cursor:pointer"
>
  <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
    {title}
  </span>
  <span aria-hidden="true" style="font-size:10px;opacity:{direction ? 1 : 0.35}">
    {direction ? ARROW[direction] : "↕"}
  </span>
</button>
