<script lang="ts">
  import { STable, type TableSchema, type UiSchema } from "simple-virtual-table-svelte";

  interface Sale {
    id: number;
    region?: string;
    city: string;
    units?: number;
    revenue: number;
    isTotal?: boolean;
  }

  const schema: TableSchema = {
    type: "object",
    properties: {
      region: { type: "string" },
      city: { type: "string" },
      units: { type: "integer" },
      revenue: { type: "number" },
    },
  };

  const uiSchema: UiSchema<Sale> = {
    columns: {
      region: { rowSpan: "auto", sortable: false },
      city: { colSpan: (sale) => (sale.isTotal ? 2 : 1), sortable: false },
      units: { sortable: false },
      revenue: {
        sortable: false,
        format: { type: "number", style: "currency", currency: "USD" },
      },
    },
  };

  const sales: Sale[] = [
    { id: 1, region: "Europe", city: "Berlin", units: 120, revenue: 9600 },
    { id: 2, region: "Europe", city: "Madrid", units: 90, revenue: 7200 },
    { id: 3, region: "Europe", city: "Total for Europe", revenue: 16800, isTotal: true },
    { id: 4, region: "Asia", city: "Tokyo", units: 200, revenue: 16000 },
    { id: 5, region: "Asia", city: "Kathmandu", units: 75, revenue: 6000 },
    { id: 6, region: "Asia", city: "Total for Asia", revenue: 22000, isTotal: true },
  ];
</script>

<STable schema={schema} uiSchema={uiSchema} data={sales} height={294} />
