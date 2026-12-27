<script lang="ts">
  import { STable, type TableSchema, type UiSchema, type CellProps } from "simple-virtual-table-svelte";

  interface OrderItem {
    id: number;
    product: string;
    quantity: number;
  }

  interface Order {
    id: number;
    customer: string;
    placedAt: string;
    status: "paid" | "refunded";
    total: number;
    refundReason?: string;
    items: OrderItem[];
  }

  const orderSchema: TableSchema = {
    type: "object",
    properties: {
      id: { type: "integer", title: "Order" },
      customer: { type: "string" },
      placedAt: { type: "string", format: "date" },
      status: {
        oneOf: [
          { const: "paid", title: "Paid" },
          { const: "refunded", title: "Refunded" },
        ],
      },
      total: { type: "number" },
      refundReason: { type: "string" },
    },
  };

  const orderUi: UiSchema<Order> = {
    sort: { key: "customer", direction: "asc" },
    columns: {
      id: { width: 90 },
      customer: { rowSpan: "auto" },
      total: { format: { type: "number", style: "currency", currency: "USD" } },
      refundReason: { visibleWhen: { field: "status", equals: "refunded" } },
      actions: { title: "Actions", cell: "actions", width: 120 },
    },
  };

  const itemSchema: TableSchema = {
    type: "object",
    properties: {
      id: { type: "integer", title: "Item" },
      product: { type: "string" },
      quantity: { type: "integer" },
    },
  };

  const createOrders = (count: number): Order[] =>
    Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      customer: ["Acme", "Globex", "Initech", "Umbrella"][i % 4],
      placedAt: `2026-0${(i % 9) + 1}-15`,
      status: i % 5 === 0 ? "refunded" : "paid",
      total: ((i * 37) % 900) + 20,
      refundReason: i % 5 === 0 ? "Damaged" : undefined,
      items: [
        { id: 1, product: "Keyboard", quantity: (i % 3) + 1 },
        { id: 2, product: "Mouse", quantity: (i % 2) + 1 },
      ],
    }));

  let orders = $state.raw(createOrders(1000));
  const remove = (id: number) => {
    orders = orders.filter((order) => order.id !== id);
  };
</script>

{#snippet actions({ row }: CellProps<Order>)}
  <button onclick={() => remove(row.id)}>Remove</button>
{/snippet}

{#snippet items(order: Order)}
  <STable schema={itemSchema} data={order.items} height={132} />
{/snippet}

<STable
  schema={orderSchema}
  uiSchema={orderUi}
  data={orders}
  height={420}
  resizable
  cells={{ actions }}
  detail={{ render: items }}
/>
