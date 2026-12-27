<script lang="ts">
  import { STable, type TableSchema, type UiSchema } from "simple-virtual-table-svelte";

  const schema: TableSchema = {
    type: "object",
    properties: {
      id: { type: "integer" },
      name: { type: "string" },
      price: { type: "number" },
      stock: { type: "integer" },
      restockOn: { type: "string", format: "date" },
    },
  };

  const uiSchema: UiSchema = {
    order: ["name", "price", "*"],
    columns: {
      id: { hidden: true },
      name: { title: "Product", width: 200 },
      price: { format: { type: "number", style: "currency", currency: "USD" } },
      restockOn: { title: "Back in stock", visibleWhen: { field: "stock", equals: 0 } },
    },
  };

  const products = [
    { id: 1, name: "Keyboard", price: 79, stock: 24 },
    { id: 2, name: "Mouse", price: 35.5, stock: 0, restockOn: "2026-02-14" },
    { id: 3, name: "Monitor", price: 249, stock: 8 },
  ];
</script>

<STable schema={schema} uiSchema={uiSchema} data={products} height={174} />
