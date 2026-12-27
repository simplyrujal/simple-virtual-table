<script lang="ts">
  let { expanded, onToggle }: { expanded: boolean; onToggle: () => void } = $props();
</script>

<button
  type="button"
  onclick={onToggle}
  aria-expanded={expanded}
  aria-label={expanded ? "Collapse row" : "Expand row"}
  style="flex-shrink:0;width:24px;height:24px;padding:0;border:none;background:none;color:inherit;font-size:10px;line-height:1;cursor:pointer;transform:{expanded ? 'rotate(90deg)' : 'none'};transition:transform 0.15s"
>
  ▶
</button>
