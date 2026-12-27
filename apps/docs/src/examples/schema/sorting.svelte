<script lang="ts">
  import { STable, type TableSchema, type UiSchema } from "simple-virtual-table-svelte";

  const schema: TableSchema = {
    type: "object",
    properties: {
      title: { type: "string" },
      priority: { enum: ["Low", "Medium", "High"] },
      due: { type: "string", format: "date" },
      notes: { type: "string" },
    },
  };

  const PRIORITIES = ["Low", "Medium", "High"];

  const uiSchema: UiSchema = {
    sort: { key: "priority", direction: "desc" },
    columns: {
      title: { width: 200 },
      priority: { compare: (a, b) => PRIORITIES.indexOf(a) - PRIORITIES.indexOf(b) },
      notes: { sortable: false, width: 200 },
    },
  };

  const tasks = [
    { id: 1, title: "Write docs", priority: "Medium", due: "2026-02-03", notes: "Start with basics" },
    { id: 2, title: "Fix login", priority: "High", due: "2026-01-12", notes: "Safari only" },
    { id: 3, title: "Tidy icons", priority: "Low", notes: "No due date" },
    { id: 4, title: "Ship 3.0", priority: "High", due: "2026-03-01", notes: "Needs sign-off" },
  ];
</script>

<STable schema={schema} uiSchema={uiSchema} data={tasks} height={214} />
