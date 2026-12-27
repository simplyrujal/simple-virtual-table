<script lang="ts">
  import { STable, type TableSchema, type UiSchema, type CellProps } from "simple-virtual-table-svelte";

  interface User {
    id: number;
    name: string;
    status: string;
  }

  const schema: TableSchema = {
    type: "object",
    properties: {
      name: { type: "string" },
      status: { type: "string" },
    },
  };

  const uiSchema: UiSchema<User> = {
    columns: {
      name: { width: 200 },
      status: { cell: "badge" },
      actions: { title: "Actions", cell: "actions", width: 200 },
    },
  };

  const initialUsers: User[] = [
    { id: 1, name: "Priya Haddad", status: "Active" },
    { id: 2, name: "Leo Chen", status: "Paused" },
    { id: 3, name: "Sofia Costa", status: "Active" },
  ];

  let users = $state.raw(initialUsers);

  const toggle = (id: number) => {
    users = users.map((user) =>
      user.id === id
        ? { ...user, status: user.status === "Active" ? "Paused" : "Active" }
        : user
    );
  };
  const remove = (id: number) => {
    users = users.filter((user) => user.id !== id);
  };
</script>

{#snippet badge({ value }: CellProps<User>)}
  <strong style="color: {value === 'Active' ? '#15803d' : '#b45309'}">{value}</strong>
{/snippet}

{#snippet actions({ row }: CellProps<User>)}
  <div style="display: flex; gap: 8px">
    <button onclick={() => toggle(row.id)}>
      {row.status === "Active" ? "Pause" : "Resume"}
    </button>
    <button onclick={() => remove(row.id)}>Delete</button>
  </div>
{/snippet}

<STable
  {schema}
  {uiSchema}
  data={users}
  height={174}
  cells={{ badge, actions }}
/>
