import { useState } from "react";
import { STable, type TableSchema, type UiSchema } from "simple-virtual-table-react";
import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { CodeTabs } from "../components/code-tabs";
import { DemoFrame, Preview } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { PropsTable, type PropRow } from "../components/props-table";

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

const SCHEMA_CODE = `const schema = {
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

const uiSchema = {
  sort: { key: "customer", direction: "asc" },
  columns: {
    id: { width: 90 },
    customer: { rowSpan: "auto" },
    total: { format: { type: "number", style: "currency", currency: "USD" } },
    refundReason: { visibleWhen: { field: "status", equals: "refunded" } },
    actions: { title: "Actions", cell: "actions", width: 120 },
  },
};

const itemSchema = {
  type: "object",
  properties: {
    id: { type: "integer", title: "Item" },
    product: { type: "string" },
    quantity: { type: "integer" },
  },
};`;

const REACT_CODE = `const [orders, setOrders] = useState(initialOrders);
const remove = (id) => setOrders((all) => all.filter((order) => order.id !== id));

<STable
  schema={schema}
  uiSchema={uiSchema}
  data={orders}
  height={420}
  cells={{
    actions: ({ row }) => <button onClick={() => remove(row.id)}>Remove</button>,
  }}
  detail={{
    render: (order) => <STable schema={itemSchema} data={order.items} height={132} />,
  }}
/>`;

const SVELTE_CODE = `<script>
  let orders = $state.raw(initialOrders);
  const remove = (id) => (orders = orders.filter((order) => order.id !== id));
</script>

{#snippet actions({ row })}
  <button onclick={() => remove(row.id)}>Remove</button>
{/snippet}

{#snippet items(order)}
  <STable schema={itemSchema} data={order.items} height={132} />
{/snippet}

<STable
  schema={schema}
  uiSchema={uiSchema}
  data={orders}
  height={420}
  cells={{ actions }}
  detail={{ render: items }}
/>`;

const SPAN_CODE = `columns: {
  team: { rowSpan: "auto" },                  // merge neighbouring equal values
  note: { colSpan: { field: "noteWidth" } },  // read the span from the row
  name: { colSpan: (row) => (row.isTotal ? 3 : 1) },
}`;

const DETAIL_CODE = `const [open, setOpen] = useState([]);

<STable
  schema={schema}
  data={orders}
  expanded={open}
  onExpandedChange={setOpen}
  detail={{
    single: true,                               // one open row at a time
    canExpand: (order) => order.items.length > 0,
    render: (order) => <OrderItems order={order} />,
  }}
/>`;

const SERVER_SORT_CODE = `<STable
  schema={schema}
  data={rowsFromServer}
  sort={sort}
  onSortChange={(next) => { setSort(next); refetch(next); }}
  manualSort
/>`;

const PROPS: PropRow[] = [
  { name: "schema", type: "TableSchema", required: true, description: "JSON Schema for one row, or for an array of rows. Local $ref, allOf and nullable unions are resolved." },
  { name: "data", type: "readonly T[]", required: true, description: "Your rows." },
  { name: "uiSchema", type: "UiSchema<T>", description: "Column order, initial sort and per-column settings." },
  { name: "cells", type: "Record<string, CellRenderer<T>>", description: "Custom cells by name: functions or components in React, snippets in Svelte." },
  { name: "rowKey", type: "string | (row, index) => string | number", defaultValue: '"id"', description: "Unique identity of a row. Open rows and cell state follow it when sorting. Falls back to the position when the field is missing." },
  { name: "rowProps", type: "(row, index) => div attributes", description: "Class, style, events and other attributes for a row." },
  { name: "detail", type: "RowDetail<T>", description: "Makes rows expandable: render, height, canExpand and single." },
  { name: "expanded / onExpandedChange", type: "(string | number)[]", description: "Control which rows are open, by row key." },
  { name: "sort / onSortChange", type: "SortState | null", description: "Control sorting. null means unsorted." },
  { name: "manualSort", type: "boolean", defaultValue: "false", description: "Keep data in the order given, for rows sorted by a server." },
  { name: "locale", type: "string", defaultValue: "browser locale", description: "Locale for dates, numbers and sorting. Set it when rendering on a server." },
  { name: "headerHeight", type: "number", defaultValue: "50", description: "Header height in px." },
];

const COLUMN_PROPS: PropRow[] = [
  { name: "title", type: "string", description: "Header text. Defaults to the schema title, then to a readable form of the key." },
  { name: "width / minWidth / maxWidth", type: "number", defaultValue: "150 / 50 / —", description: "Column width and resize limits in px." },
  { name: "align", type: '"left" | "center" | "right"', description: "Numbers default to right, everything else to left." },
  { name: "hidden", type: "boolean", defaultValue: "false", description: "Leave the column out. It can still be sorted by." },
  { name: "format", type: "name | options | (value, row) => string", description: '"text", "number", "date" or "datetime", or an object with a type plus Intl options.' },
  { name: "cell / cellOptions", type: "string | renderer / object", description: "Custom cell and the options passed to it." },
  { name: "value", type: "(row) => unknown", description: "Compute the value instead of reading it from the row." },
  { name: "visibleWhen", type: "{ field, equals } | (row) => boolean", description: "Leave the cell blank on rows that do not match." },
  { name: "sortable", type: "boolean", description: "On by default, except for lists, objects and columns that are not in the schema." },
  { name: "compare", type: "(a, b, rowA, rowB) => number", description: "Custom ascending order. Empty values always come last." },
  { name: "rowSpan", type: '"auto" | number | { field } | (row, index, rows) => number', description: "Rows the cell covers." },
  { name: "colSpan", type: "number | { field } | (row, index, rows) => number", description: "Columns the cell covers." },
  { name: "className / style", type: "string / style", description: "Applied to every cell in the column." },
];

const OrdersTable = () => {
  const [orders, setOrders] = useState(() => createOrders(1000));
  const remove = (id: number) =>
    setOrders((current) => current.filter((order) => order.id !== id));

  return (
    <STable
      schema={orderSchema}
      uiSchema={orderUi}
      data={orders}
      height={420}
      cells={{
        actions: ({ row }) => <button onClick={() => remove(row.id)}>Remove</button>,
      }}
      detail={{
        render: (order) => <STable schema={itemSchema} data={order.items} height={132} />,
      }}
    />
  );
};

const Schema = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Tables from a schema"
      lead="STable builds the whole table from a JSON Schema: columns, formatting, sorting, merged cells, custom cells and expandable rows. If you know react-jsonschema-form, it is the same idea for tables."
    />

    <section className="section">
      <DemoFrame title="Orders" description="1,000 rows. Click a header to sort, or a row to open its items">
        <Preview>
          <OrdersTable />
        </Preview>
      </DemoFrame>
    </section>

    <div className="prose section">
      <h2>Describe the data, then the display</h2>
      <p>
        <code>schema</code> says what a row contains. <code>uiSchema</code> says
        how to show it, and is optional. Keep both outside your component so they
        are not rebuilt on every render.
      </p>
      <CodeBlock code={SCHEMA_CODE} filename="schema.ts" />
      <CodeTabs
        tabs={[
          { label: "React", code: REACT_CODE, filename: "Orders.tsx" },
          { label: "Svelte", code: SVELTE_CODE, filename: "Orders.svelte" },
        ]}
      />

      <h2>Columns</h2>
      <ul>
        <li>
          Every property becomes a column. Nested objects become one column per
          field, with keys such as <code>address.city</code>.
        </li>
        <li>
          Settings with a <code>cell</code> or <code>value</code> that are not in
          the schema add an extra column, such as <code>actions</code> above.
        </li>
        <li>
          <code>order: ["id", "*", "status"]</code> sets the order.{" "}
          <code>"*"</code> stands for every other column.
        </li>
        <li>
          Dates, booleans, lists and <code>oneOf</code> titles are formatted for
          you.
        </li>
      </ul>

      <h2>Custom cells and action buttons</h2>
      <p>
        Set <code>cell</code> to a name and pass the matching renderer in{" "}
        <code>cells</code>. It receives <code>value</code>, <code>text</code>{" "}
        (the formatted value), <code>row</code>, <code>index</code>,{" "}
        <code>column</code> and <code>options</code>. Because the schema only
        holds a name, it can come from your backend as plain JSON.
      </p>

      <h2>Sorting</h2>
      <p>
        Clicking a header goes from ascending to descending to unsorted. For
        sorting on a server, control it yourself:
      </p>
      <CodeBlock code={SERVER_SORT_CODE} filename="Server sorting" />

      <h2>Merged cells</h2>
      <CodeBlock code={SPAN_CODE} filename="uiSchema" />
      <p>
        Spans are worked out after sorting, so <code>"auto"</code> always merges
        what is next to each other on screen. An automatic merge also ends where
        an automatic merge to its left ends, which keeps groups inside their
        parent group. Merges can be any height without raising{" "}
        <code>overscan</code>.
      </p>

      <h2>Expandable rows</h2>
      <p>
        Pass <code>detail</code> to open a panel below a row, holding another
        table or anything else. Clicking the row or its arrow toggles it; clicks
        on buttons, links and inputs do not. The panel is as tall as its content
        unless you set <code>height</code>. A table inside it fills the width;
        set <code>{"fullWidth={false}"}</code> on it to opt out.
      </p>
      <CodeBlock code={DETAIL_CODE} filename="Controlled, one at a time" />
      <Callout variant="info">
        A panel is removed while it is scrolled out of view, like any other row.
        Keep state you need to preserve, such as unsaved input, outside it.
      </Callout>

      <h2>STable props</h2>
      <p>
        Also accepts <code>height</code>, <code>rowHeight</code>,{" "}
        <code>overscan</code>, <code>resizable</code>, <code>fullWidth</code>,{" "}
        <code>containerStyle</code> and <code>containerClassName</code> from{" "}
        <a href="#/api">Table</a>.
      </p>
      <PropsTable rows={PROPS} />

      <h2>Column settings</h2>
      <p>
        Set in <code>uiSchema.columns</code>, by column key.
      </p>
      <PropsTable rows={COLUMN_PROPS} />
    </div>
  </>
);

export default Schema;
