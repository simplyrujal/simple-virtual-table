import type { PropDoc } from "../components/prop-docs";

export const STABLE_PROPS: PropDoc[] = [
  {
    name: "schema",
    type: "TableSchema",
    required: true,
    description: "A JSON Schema that describes one row. Every property becomes a column. A schema for an array of rows works too.",
    notes: [
      <>Only keywords that affect a table are used. See <a href="#/schema">Tables from a schema</a> and the keyword list below. Validation rules such as <code>required</code> are accepted and ignored.</>,
      "The data is not validated against the schema.",
      "Keep it outside your component, so the columns are not built again on every render.",
    ],
    example: `const schema: TableSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    name: { type: "string", title: "Full name" },
    joined: { type: "string", format: "date" },
  },
};`,
  },
  {
    name: "data",
    type: "readonly T[]",
    required: true,
    description: "All of your rows. Only the visible ones are rendered.",
    notes: ["Sorting never changes your array.", "Pass a new array when rows are added, removed or changed."],
    example: `<STable schema={schema} data={users} />`,
  },
  {
    name: "uiSchema",
    type: "UiSchema<T>",
    description: <>How the table looks and behaves: column order, first sort, and settings for each column. This keeps <code>schema</code> free of display details. See <strong>uiSchema</strong> below.</>,
    example: `<STable
  schema={schema}
  data={users}
  uiSchema={{ order: ["name", "*"], columns: { id: { hidden: true } } }}
/>`,
  },
  {
    name: "cells",
    type: "Record<string, (props: CellProps<T>) => ReactNode>",
    svelteType: "Record<string, Snippet<[CellProps<T>]>>",
    description: <>Your own cells, by name. A column uses one through its <code>cell</code> setting. Use them for action buttons, badges, links and inputs.</>,
    notes: [
      "In React, a cell can be a function or a component, and it can use hooks.",
      "A name that is not in cells throws an error, so typing mistakes are easy to find.",
      "Clicking a button, link or input in a cell does not open an expandable row.",
    ],
    example: {
      react: `<STable
  schema={schema}
  data={users}
  uiSchema={{ columns: { actions: { cell: "actions" } } }}
  cells={{
    actions: ({ row }) => <button onClick={() => removeUser(row.id)}>Delete</button>,
  }}
/>`,
      svelte: `{#snippet actions({ row }: CellProps<User>)}
  <button onclick={() => removeUser(row.id)}>Delete</button>
{/snippet}

<STable
  schema={schema}
  data={users}
  uiSchema={{ columns: { actions: { cell: "actions" } } }}
  cells={{ actions }}
/>`,
    },
  },
  {
    name: "rowKey",
    type: "string | ((row: T, index: number) => string | number)",
    defaultValue: '"id"',
    description: "What identifies a row: a field name, a path such as \"meta.id\", or a function. Open rows, their loaded data and state inside cells follow it when the order changes.",
    notes: [
      "Values must be unique.",
      <>If the field is missing, the row's position is used, so open rows stay in place instead of following their data. With <code>detail.load</code> a missing field throws an error.</>,
    ],
    example: `<STable schema={schema} data={users} rowKey="email" />`,
  },
  {
    name: "rowProps",
    type: "(row: T, index: number) => HTMLAttributes | undefined",
    description: "Returns attributes for a row, such as a class, a style or a click handler.",
    notes: [<>On an expandable row your click handler runs first, and then the row opens or closes.</>],
    example: {
      react: `<STable
  schema={schema}
  data={users}
  rowProps={(user) => ({
    style: { opacity: user.active ? 1 : 0.5 },
    onClick: () => openUser(user.id),
  })}
/>`,
      svelte: `<STable
  schema={schema}
  data={users}
  rowProps={(user) => ({
    style: user.active ? "" : "opacity: 0.5",
    onclick: () => openUser(user.id),
  })}
/>`,
    },
  },
  {
    name: "detail",
    type: "RowDetail<T>",
    description: <>Makes rows expandable. An arrow column is added, and clicking the arrow or the row opens a panel below it. See <strong>detail</strong> below.</>,
    example: {
      react: `<STable
  schema={schema}
  data={users}
  detail={{ render: (user) => <p>{user.name}</p> }}
/>`,
      svelte: `{#snippet userDetail(user: User)}
  <p>{user.name}</p>
{/snippet}

<STable schema={schema} data={users} detail={{ render: userDetail }} />`,
    },
  },
  {
    name: "expanded",
    type: "readonly (string | number)[]",
    description: <>The keys of the open rows. When you pass it, you decide which rows are open, so update it in <code>onExpandedChange</code>. Leave it out to let the table keep track.</>,
    notes: [<>Keys come from <code>rowKey</code>. Keys of rows that are not in <code>data</code> are ignored.</>],
    example: {
      react: `const [expanded, setExpanded] = useState<RowKey[]>([1]);

return (
  <STable
    schema={schema}
    data={users}
    detail={detail}
    expanded={expanded}
    onExpandedChange={setExpanded}
  />
);`,
      svelte: `<script lang="ts">
  let expanded = $state<RowKey[]>([1]);
</script>

<STable
  {schema}
  data={users}
  {detail}
  {expanded}
  onExpandedChange={(keys) => (expanded = keys)}
/>`,
    },
  },
  {
    name: "onExpandedChange",
    type: "(expanded: (string | number)[]) => void",
    description: <>Called when a user opens or closes a row, with the keys of all rows that should now be open. It also works without <code>expanded</code>.</>,
    example: `<STable
  schema={schema}
  data={users}
  detail={detail}
  onExpandedChange={(keys) => console.log("Open rows:", keys)}
/>`,
  },
  {
    name: "sort",
    type: '{ key: string; direction: "asc" | "desc" } | null',
    description: <>The current sort. When you pass it, you control sorting, so update it in <code>onSortChange</code>. <code>null</code> means not sorted.</>,
    notes: [
      <>To set only the first sort and let the table handle the rest, use <code>uiSchema.sort</code>.</>,
      <>Leave it out, or pass <code>undefined</code>, to let the table keep track.</>,
    ],
    example: {
      react: `const [sort, setSort] = useState<SortState | null>(null);

return <STable schema={schema} data={users} sort={sort} onSortChange={setSort} />;`,
      svelte: `<script lang="ts">
  let sort = $state<SortState | null>(null);
</script>

<STable {schema} data={users} {sort} onSortChange={(next) => (sort = next)} />`,
    },
  },
  {
    name: "onSortChange",
    type: "(sort: SortState | null) => void",
    description: "Called when a user clicks a header. Clicking goes from ascending to descending to not sorted, which is null.",
    example: `<STable
  schema={schema}
  data={users}
  onSortChange={(sort) => console.log(sort?.key, sort?.direction)}
/>`,
  },
  {
    name: "manualSort",
    type: "boolean",
    defaultValue: "false",
    description: "Turn it on when your server sorts the rows. The headers still show arrows and report clicks, but the rows stay in the order you give.",
    example: `<STable
  schema={schema}
  data={rowsFromServer}
  sort={sort}
  onSortChange={fetchSorted}
  manualSort
/>`,
  },
  {
    name: "locale",
    type: "string",
    defaultValue: "the browser's language",
    description: "Language and region for formatted dates and numbers, and for sorting text.",
    notes: ["Set it when you render on a server, so the server and the browser produce the same text."],
    example: `<STable schema={schema} data={users} locale="de-DE" />`,
  },
  {
    name: "headerHeight",
    type: "number",
    defaultValue: "50",
    description: "Height of the header in px.",
    example: `<STable schema={schema} data={users} headerHeight={64} />`,
  },
  {
    name: "height",
    type: "number",
    defaultValue: "400",
    description: "Height of the scrolling area in px, including the header.",
    example: `<STable schema={schema} data={users} height={600} />`,
  },
  {
    name: "rowHeight",
    type: "number",
    defaultValue: "40",
    description: "Height of every row in px. Expanded panels are added below the row and do not count.",
    example: `<STable schema={schema} data={users} rowHeight={56} />`,
  },
  {
    name: "overscan",
    type: "number",
    defaultValue: "5",
    description: "Extra rows rendered above and below the visible area. Merged cells do not need a higher value.",
    example: `<STable schema={schema} data={users} overscan={10} />`,
  },
  {
    name: "resizable",
    type: "boolean",
    defaultValue: "false",
    description: <>Lets users drag column edges. Set limits with <code>minWidth</code> and <code>maxWidth</code> in the column settings.</>,
    example: `<STable schema={schema} data={users} resizable />`,
  },
  {
    name: "fullWidth",
    type: "boolean",
    defaultValue: "false, or true inside an expanded row",
    description: "Stretches the columns to fill the available width.",
    example: `<STable schema={schema} data={users} fullWidth />`,
  },
  {
    name: "containerStyle",
    type: 'Omit<CSSProperties, "width" | "height" | "position" | "overflow">',
    svelteType: "Record<string, string | number>",
    description: "Styles for the scrolling container. In Svelte, use CSS property names and include units.",
    example: {
      react: `<STable schema={schema} data={users} containerStyle={{ borderRadius: 12 }} />`,
      svelte: `<STable {schema} data={users} containerStyle={{ "border-radius": "12px" }} />`,
    },
  },
  {
    name: "containerClassName",
    type: "string",
    description: "Class name for the scrolling container.",
    example: `<STable schema={schema} data={users} containerClassName="users-table" />`,
  },
];

export const UI_SCHEMA_PROPS: PropDoc[] = [
  {
    name: "order",
    type: "readonly string[]",
    defaultValue: "the order in the schema",
    description: <>Column keys from left to right. Use <code>"*"</code> for all columns you did not list.</>,
    notes: [
      <>Without <code>"*"</code>, the other columns come last.</>,
      "To remove a column, set hidden in its settings.",
    ],
    example: `const uiSchema: UiSchema<User> = {
  order: ["name", "*", "actions"],
};`,
  },
  {
    name: "sort",
    type: '{ key: string; direction: "asc" | "desc" }',
    description: "The sort to start with. Users can change it by clicking a header.",
    notes: ["It can use a hidden column."],
    example: `const uiSchema: UiSchema<User> = {
  sort: { key: "joined", direction: "desc" },
};`,
  },
  {
    name: "columns",
    type: "Record<string, ColumnUi<T>>",
    description: "Settings for each column, by column key. All of them are listed in the next section.",
    notes: [
      <>Fields inside an object become separate columns. Use their path as the key, such as <code>"address.city"</code>.</>,
      <>To show a whole object in one column, set <code>cell</code>, <code>format</code> or <code>value</code> on the object's own key.</>,
      <>A key that is not in the schema adds a new column if it has a <code>cell</code> or <code>value</code>.</>,
    ],
    example: `const uiSchema: UiSchema<User> = {
  columns: {
    name: { width: 220 },
    "address.city": { title: "City" },
  },
};`,
  },
];

export const COLUMN_PROPS: PropDoc[] = [
  {
    name: "title",
    type: "string",
    defaultValue: "the schema title, or the key made readable",
    description: <>Header text. Without any title, a key such as <code>firstName</code> is shown as "First name".</>,
    example: `const columns: UiSchema["columns"] = { createdAt: { title: "Created" } };`,
  },
  {
    name: "width",
    type: "number",
    defaultValue: "150",
    description: "Column width in px.",
    example: `const columns: UiSchema["columns"] = { email: { width: 260 } };`,
  },
  {
    name: "minWidth",
    type: "number",
    defaultValue: "50",
    description: <>The narrowest a user can make the column, in px, when the table is <code>resizable</code>.</>,
    example: `const columns: UiSchema["columns"] = { email: { width: 260, minWidth: 160 } };`,
  },
  {
    name: "maxWidth",
    type: "number",
    defaultValue: "no limit",
    description: <>The widest a user can make the column, in px. It also limits how far <code>fullWidth</code> stretches it.</>,
    example: `const columns: UiSchema["columns"] = { status: { width: 90, maxWidth: 120 } };`,
  },
  {
    name: "align",
    type: '"left" | "center" | "right"',
    defaultValue: '"left"',
    description: "Position of the content in the header and in every cell of the column.",
    example: `const columns: UiSchema["columns"] = { total: { align: "right" } };`,
  },
  {
    name: "hidden",
    type: "boolean",
    defaultValue: "false",
    description: "Removes the column from the table. You can still sort by it.",
    example: `const columns: UiSchema["columns"] = { id: { hidden: true } };`,
  },
  {
    name: "format",
    type: '"text" | "number" | "date" | "datetime" | { type, ...Intl options } | ((value, row) => string)',
    defaultValue: "chosen from the schema",
    description: "How a value is turned into text. Use a name, a name with options, or your own function.",
    notes: [
      <>Without a format, dates are localized, booleans are shown as Yes or No, lists are joined with commas, and numbers are shown as they are. Use <code>"number"</code> to add separators.</>,
      <>Options are those of <code>Intl.NumberFormat</code> and <code>Intl.DateTimeFormat</code>.</>,
      "A date without a time, such as \"2026-01-31\", shows the same day in every time zone.",
      "Your own function also runs for empty values, so check for them. It changes only the text; sorting still uses the value.",
    ],
    example: `const columns: UiSchema["columns"] = {
  views: { format: "number" },
  price: { format: { type: "number", style: "currency", currency: "USD" } },
  joined: { format: { type: "date", month: "short", year: "numeric" } },
  size: { format: (bytes: number) => \`\${Math.round(bytes / 1024)} KB\` },
};`,
  },
  {
    name: "value",
    type: "(row: T) => unknown",
    defaultValue: "the field with the same key",
    description: "Works out the value from the row instead of reading a field. Sorting, formatting and merging all use the result.",
    notes: ["With it you can add a column that is not in the schema."],
    example: `const uiSchema: UiSchema<Order> = {
  columns: {
    total: { value: (order) => order.price * order.quantity, format: "number" },
  },
};`,
  },
  {
    name: "visibleWhen",
    type: "{ field: string; equals: unknown } | ((row: T) => boolean)",
    defaultValue: "always visible",
    description: "Leaves the cell blank on rows that do not match. The column itself stays.",
    notes: [
      <><code>equals</code> can be a list of accepted values.</>,
      "Blank cells are sorted last and are never merged.",
    ],
    example: `const columns: UiSchema["columns"] = {
  refundReason: { visibleWhen: { field: "status", equals: "refunded" } },
  trackingCode: { visibleWhen: { field: "status", equals: ["sent", "delivered"] } },
};`,
  },
  {
    name: "sortable",
    type: "boolean",
    defaultValue: "true for most columns",
    description: "Whether users can sort by clicking the header.",
    notes: [
      <>It is off by default for lists, objects, and added columns that have only a <code>cell</code>.</>,
      "Text is sorted naturally and ignores upper and lower case, so \"Item 2\" comes before \"Item 10\". Empty values always come last.",
    ],
    example: `const columns: UiSchema["columns"] = { notes: { sortable: false } };`,
  },
  {
    name: "compare",
    type: "(a, b, rowA: T, rowB: T) => number",
    defaultValue: "by number, date or text",
    description: "Your own sort order, written for ascending. Return a negative number to put a first. It is reversed for descending.",
    notes: [
      <>It is not called for <code>null</code> or <code>undefined</code>, which always come last.</>,
      "In React, keep the function outside the component, so the rows are not sorted again on every render.",
    ],
    example: `const LEVELS = ["low", "medium", "high"];

const columns: UiSchema["columns"] = {
  priority: {
    compare: (a: string, b: string) => LEVELS.indexOf(a) - LEVELS.indexOf(b),
  },
};`,
  },
  {
    name: "rowSpan",
    type: '"auto" | number | { field: string } | ((row: T, index: number, rows: readonly T[]) => number | undefined)',
    description: <>Merges cells downwards. <code>"auto"</code> joins neighbouring rows with the same value, which is what most tables need.</>,
    notes: [
      "A number merges that many rows each time. { field } reads the number from the row where the merge starts.",
      <><code>"auto"</code> never joins empty values, and never crosses the merges of an <code>"auto"</code> column to its left. This keeps groups inside their parent group.</>,
      "Merges are worked out after sorting, so they always match what is shown.",
      "Opening a row inside a merge splits the merge at its panel.",
    ],
    example: `const columns: UiSchema["columns"] = {
  region: { rowSpan: "auto" },
  city: { rowSpan: "auto" },
};`,
  },
  {
    name: "colSpan",
    type: "number | { field: string } | ((row: T, index: number, rows: readonly T[]) => number | undefined)",
    description: "Merges cells to the right. The columns it covers are not shown on that row.",
    notes: [<>Return <code>1</code> or <code>undefined</code> for rows that should not merge.</>],
    example: `const uiSchema: UiSchema<Order> = {
  columns: {
    label: { colSpan: (row) => (row.isTotal ? 3 : 1) },
  },
};`,
  },
  {
    name: "cell",
    type: "string | ((props: CellProps<T>) => ReactNode)",
    svelteType: "string | Snippet<[CellProps<T>]>",
    description: <>Draws the cell yourself. Use a name from the <code>cells</code> prop, or pass the renderer directly.</>,
    notes: ["A name keeps uiSchema plain data, so it can be stored or sent by a server."],
    example: `const columns: UiSchema["columns"] = { status: { cell: "badge" } };`,
  },
  {
    name: "cellOptions",
    type: "Record<string, unknown>",
    defaultValue: "{}",
    description: <>Extra settings passed to the cell as <code>options</code>, so that one cell can serve several columns.</>,
    example: {
      react: `const columns: UiSchema["columns"] = {
  status: { cell: "badge", cellOptions: { color: "green" } },
};

const cells = {
  badge: ({ text, options }: CellProps) => (
    <span style={{ color: options.color }}>{text}</span>
  ),
};`,
      svelte: `{#snippet badge({ text, options }: CellProps)}
  <span style="color: {options.color}">{text}</span>
{/snippet}

<STable
  {schema}
  data={users}
  uiSchema={{
    columns: { status: { cell: "badge", cellOptions: { color: "green" } } },
  }}
  cells={{ badge }}
/>`,
    },
  },
  {
    name: "className",
    type: "string",
    description: "Class name for every body cell of the column. The header is not affected.",
    example: `const columns: UiSchema["columns"] = { code: { className: "monospace" } };`,
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles for every body cell of the column. The header is not affected.",
    example: {
      react: `const columns: UiSchema["columns"] = { total: { style: { fontWeight: 600 } } };`,
      svelte: `<STable
  {schema}
  data={users}
  uiSchema={{ columns: { total: { style: "font-weight: 600" } } }}
/>`,
    },
  },
];

export const DETAIL_PROPS: PropDoc[] = [
  {
    name: "render",
    type: "(row: T, index: number, data: any) => ReactNode",
    svelteType: "Snippet<[row: T, index: number, data: any]>",
    required: true,
    description: <>The content of the panel. <code>data</code> is what <code>load</code> returned for this row, or <code>undefined</code> without <code>load</code>.</>,
    notes: [
      "A table in the panel fills its width by default.",
      "A panel that is scrolled far out of view is removed, like any other row. Keep state you must not lose, such as unsaved input, outside it.",
      "In React, return a component if the content needs hooks.",
    ],
    example: {
      react: `const detail: RowDetail<Order> = {
  render: (order) => <STable schema={itemSchema} data={order.items} height={200} />,
};`,
      svelte: `{#snippet items(order: Order)}
  <STable schema={itemSchema} data={order.items} height={200} />
{/snippet}

<STable {schema} data={orders} detail={{ render: items }} />`,
    },
  },
  {
    name: "load",
    type: "(row: T) => unknown",
    description: "Fetches the data for one row when it opens. Return a promise, or the data itself.",
    notes: [
      "The result belongs to the row's key, so it stays with its row while sorting and scrolling. Every row needs a unique id or a rowKey.",
      "It runs once each time the row opens. When a row is opened again, the previous result is shown while the new one loads.",
      "If the promise is rejected, an error with a retry button is shown. fetch does not reject for a 404 or 500 response, so check response.ok yourself.",
    ],
    example: {
      react: `const detail: RowDetail<Order> = {
  load: async (order) => {
    const response = await fetch(\`/api/orders/\${order.id}/items\`);
    if (!response.ok) throw new Error("Could not load the items");
    return response.json();
  },
  render: (_order, _index, items) => (
    <STable schema={itemSchema} data={items} height={200} />
  ),
};`,
      svelte: `<script lang="ts">
  const load = async (order: Order) => {
    const response = await fetch(\`/api/orders/\${order.id}/items\`);
    if (!response.ok) throw new Error("Could not load the items");
    return response.json();
  };
</script>

{#snippet itemTable(_order: Order, _index: number, items: Item[])}
  <STable schema={itemSchema} data={items} height={200} />
{/snippet}

<STable {schema} data={orders} detail={{ load, render: itemTable }} />`,
    },
  },
  {
    name: "renderStatus",
    type: "(state: DetailStatus) => ReactNode",
    svelteType: "Snippet<[state: DetailStatus]>",
    defaultValue: '"Loading…", or an error with a "Try again" button',
    description: <>Replaces the messages shown while <code>load</code> is running or after it fails.</>,
    notes: [
      <><code>status</code> is <code>"loading"</code> or <code>"error"</code>. <code>error</code> is what was thrown. <code>retry</code> runs <code>load</code> again.</>,
    ],
    example: {
      react: `const detail: RowDetail<Order> = {
  load: fetchItems,
  render: renderItems,
  renderStatus: ({ status, retry }) =>
    status === "loading" ? <Spinner /> : <button onClick={retry}>Retry</button>,
};`,
      svelte: `{#snippet itemStatus({ status, retry }: DetailStatus)}
  {#if status === "loading"}
    <Spinner />
  {:else}
    <button onclick={retry}>Retry</button>
  {/if}
{/snippet}

<STable
  {schema}
  data={orders}
  detail={{ load: fetchItems, render: renderItems, renderStatus: itemStatus }}
/>`,
    },
  },
  {
    name: "height",
    type: "number | ((row: T) => number)",
    defaultValue: "measured from the content",
    description: "Height of the open panel in px, including its padding. Content that is taller scrolls inside the panel.",
    notes: ["Leave it out and the panel follows its content, even when the content changes size."],
    example: `const detail: RowDetail<Order> = {
  render: renderItems,
  height: (order) => 80 + order.items.length * 40,
};`,
  },
  {
    name: "canExpand",
    type: "(row: T) => boolean",
    defaultValue: "every row can open",
    description: "Return false for rows that have nothing to show. They get no arrow and do not react to clicks.",
    example: `const detail: RowDetail<Order> = {
  render: renderItems,
  canExpand: (order) => order.items.length > 0,
};`,
  },
  {
    name: "single",
    type: "boolean",
    defaultValue: "false",
    description: "Keeps at most one row open. Opening a row closes the one before it.",
    example: `const detail: RowDetail<Order> = { render: renderItems, single: true };`,
  },
  {
    name: "animated",
    type: "boolean",
    defaultValue: "true",
    description: "Slides panels open and closed.",
    notes: ["Panels change instantly for people who ask their system for reduced motion, and when more than 20 rows change at once."],
    example: `const detail: RowDetail<Order> = { render: renderItems, animated: false };`,
  },
];

export const CELL_PROPS: PropDoc[] = [
  {
    name: "value",
    type: "any",
    description: <>The raw value from the row, or the result of the column's <code>value</code> function.</>,
  },
  {
    name: "text",
    type: "string",
    description: "The value after formatting: the text the cell would show without a custom cell.",
  },
  {
    name: "row",
    type: "T",
    description: "The whole row. Use it when an action needs the id or other fields.",
  },
  {
    name: "index",
    type: "number",
    description: "Position of the row as shown, after sorting. In a merged cell it is the first row of the merge.",
    notes: [<>It changes when the table is sorted. To identify a row, use its id from <code>row</code>.</>],
  },
  {
    name: "column",
    type: "string",
    description: "Key of the column. Useful when several columns share one cell.",
  },
  {
    name: "options",
    type: "Record<string, any>",
    description: <>The column's <code>cellOptions</code>, or an empty object.</>,
  },
];
