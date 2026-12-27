<script lang="ts">
  import { STable, type TableSchema } from "simple-virtual-table-svelte";

  interface Order {
    id: number;
    customer: string;
    total: number;
    items: { id: number; product: string; quantity: number }[];
  }

  const orderSchema: TableSchema = {
    type: "object",
    properties: {
      id: { type: "integer", title: "Order" },
      customer: { type: "string" },
      total: { type: "number" },
    },
  };

  const itemSchema: TableSchema = {
    type: "object",
    properties: {
      product: { type: "string" },
      quantity: { type: "integer" },
    },
  };

  const orders: Order[] = [
    {
      id: 101,
      customer: "Acme",
      total: 193,
      items: [
        { id: 1, product: "Keyboard", quantity: 2 },
        { id: 2, product: "Mouse", quantity: 1 },
      ],
    },
    { id: 102, customer: "Globex", total: 249, items: [{ id: 1, product: "Monitor", quantity: 1 }] },
    { id: 103, customer: "Initech", total: 0, items: [] },
  ];
</script>

{#snippet items(order: Order)}
  <STable schema={itemSchema} data={order.items} height={132} />
{/snippet}

<STable
  schema={orderSchema}
  data={orders}
  height={340}
  detail={{
    single: true,
    canExpand: (order) => order.items.length > 0,
    render: items,
  }}
/>
