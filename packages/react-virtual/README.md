# Simple Virtual Table — React

A declarative, high-performance virtualized table for React with row & column spanning.

Build large tables (100,000+ rows) without rendering them all. Only the visible window — plus a
small overscan buffer — is mounted at any time.

- ⚡ **Row virtualization** — a constant number of DOM nodes regardless of dataset size
- 📐 **Tables from a JSON Schema** — `STable` adds sorting, custom cells and expandable rows
- 🧩 **`colSpan` / `rowSpan`** — merged cells, set on the cell like HTML
- 🎯 **Granular re-renders** — `useSyncExternalStore` selectors, so scrolling doesn't re-render headers
- 🧵 **SSR-safe** — renders correctly on the server (Next.js, Remix, Astro)
- 🟦 **Zero runtime dependencies** — `react` is the only peer dependency
- 🔠 **Fully typed** — TypeScript definitions included

![Virtual Table Example](https://raw.githubusercontent.com/simplyrujal/simple-virtual-table/main/packages/react-virtual/assets/image.png)

---

## Installation

```bash
npm install simple-virtual-table-react
# or
pnpm add simple-virtual-table-react
# or
yarn add simple-virtual-table-react
```

**Peer dependency:** `react` `^19.3.1` (plus `react-dom` for your app).

---

## Quick start

```tsx
import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-react";

interface User {
  id: number;
  name: string;
  email: string;
}

const data: User[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
}));

export default function App() {
  return (
    <Table height={600} rowHeight={45}>
      <Thead>
        <Th width={100}>ID</Th>
        <Th width={200}>Name</Th>
        <Th width={280}>Email</Th>
      </Thead>
      <Tbody data={data}>
        {(row) => (
          <Tr key={row.id}>
            <Td>{row.id}</Td>
            <Td>{row.name}</Td>
            <Td>{row.email}</Td>
          </Tr>
        )}
      </Tbody>
    </Table>
  );
}
```

> Give `Tbody` your list and describe one row. It renders only the visible rows and positions them
> for you. The row index is available as an optional second argument.

---

## Tables from a schema

`STable` builds the table from a JSON Schema: columns, formatting, sorting, merged cells, custom
cells and expandable rows. `schema` describes a row, and the optional `uiSchema` describes how to
show it, as in react-jsonschema-form.

```ts
const schema = {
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
```

```tsx
const [orders, setOrders] = useState(initialOrders);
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
/>
```

- **Custom cells:** `cell` names a renderer from `cells`. It receives `value`, `text`, `row`,
  `index`, `column` and `options`. Settings that are not in the schema, such as `actions`, add a column.
- **Sorting:** click a header. Use `sort`, `onSortChange` and `manualSort` for server-side sorting.
- **Merged cells:** `rowSpan: "auto"` merges neighbouring equal values, after sorting. `rowSpan` and
  `colSpan` also take a number, `{ field: "span" }` or a function.
- **Expandable rows:** `detail` opens a panel below the row, such as a nested table. Its height is
  measured for you, and tables inside it fill the width unless you set `fullWidth={false}`. Add `single: true` to keep one row open at a time.
- **Data for an expanded row:** use the row's own array in `render`, or fetch it by id with
  `load: (order) => fetchItems(order.id)` and read it from the third argument of `render`. Loading and
  error messages are built in. Panels slide open; set `animated: false` to turn that off.
- **Row identity:** rows are identified by `id`. Set `rowKey` if yours use another field.

All props and column settings are in the
[docs](https://simplyrujal.github.io/simple-virtual-table/#/schema).

---

## Components

### `Table`

Root component. Provides virtualization state and span layout to all children.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `totalData` | `number` | No | — | Total number of rows. Only needed when `Tbody` is not given `data` |
| `children` | `ReactNode` | **Yes** | — | `Thead` and `Tbody` |
| `height` | `number` | No | `400` | Viewport height in px. Required for meaningful virtualization. |
| `rowHeight` | `number` | No | `40` | Height of each row in px. Must match your rendered rows. |
| `overscan` | `number` | No | `5` | Extra rows rendered above/below the viewport |
| `containerStyle` | `React.CSSProperties` | No | — | Styles merged onto the scroll container |
| `containerClassName` | `string` | No | — | Class applied to the scroll container |
| `resizable` | `boolean` | No | `false` | Enable drag-to-resize column handles (see [Resizable columns](#resizable-columns)) |
| `getCellSpan` | `(row, col) => { rowSpan?, colSpan? } \| null` | No | — | Advanced: compute spans by position (see [Spanning](#spanning)) |
| `fullWidth` | `boolean` | No | `false` | Stretch columns to the available width. On by default inside an expanded row |
| `extraHeights` | `ReadonlyMap<number, number>` | No | — | Advanced: extra space in px below a row, by row index |

### `Thead`

Sticky header container. Measures column widths from its `Th` children.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `headerHeight` | `number` | No | `50` | Header height in px |
| `style` | `React.CSSProperties` | No | — | Merged onto the header element |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes (`className`, `onClick`, `data-*`, …) |

> `colIndex` is assigned to each `Th` automatically — do not pass it yourself.

### `Th`

Header cell. Must be inside `Thead`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `width` | `number` | No | `100` | Width in px (divided across `colSpan`) |
| `colSpan` | `number` | No | `1` | Number of columns this header spans |
| `colIndex` | `number` | No | — | **Auto-assigned** by `Thead` |
| `minWidth` | `number` | No | `50` | Lower bound in px when resizing |
| `maxWidth` | `number` | No | — | Upper bound in px when resizing |
| `style` | `React.CSSProperties` | No | — | Merged onto the cell |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

### `Tbody`

Scrolls the full virtual height and renders only the visible rows.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `readonly T[]` | No | — | Your rows |
| `children` | `(row, index) => ReactNode` | **Yes** | — | Renders one row. Give the returned `Tr` a `key` |
| `style` | `React.CSSProperties` | No | — | Merged onto the body element |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

Without `data`, `children` can be `(startIndex, endIndex) => ReactNode`, which must return those rows
with `rowIndex` set (and needs `totalData` on `Table`), or a static list of `Tr` elements.

### `Tr`

A row. Must be inside `Tbody`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `rowIndex` | `number` | No | auto | Only needed when you render the range yourself (`startIndex + i`) |
| `style` | `React.CSSProperties` | No | — | Merged onto the row |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

### `Td`

A cell. Must be inside `Tr`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `colSpan` | `number` | No | `1` | Columns spanned |
| `rowSpan` | `number` | No | `1` | Rows spanned |
| `colIndex` | `number` | No | — | **Auto-assigned** by `Tr` |
| `style` | `React.CSSProperties` | No | — | Merged onto the cell |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

---

## Spanning

Put `rowSpan` or `colSpan` on a `Td` and leave out the cells it covers, exactly like an HTML table.

```tsx
<Tbody data={tasks}>
  {(task) => (
    <Tr key={task.id}>
      {task.teamSize && <Td rowSpan={task.teamSize}>{task.team}</Td>}
      <Td>{task.name}</Td>
    </Tr>
  )}
</Tbody>
```

**Advanced:** `getCellSpan={(row, col) => ({ rowSpan: 2 })}` on `Table` computes spans by position
instead. `col` is the column position in the grid, not the index of the `Td`. Use one approach per
table: when `getCellSpan` is set, it decides which cells are covered by row spans.

### Rules

- **Don't render placeholders.** Cells after a row span are positioned automatically. An extra
  `<Td>` shifts the rest of the row right.
- **Keep `overscan` at least as large as your tallest `rowSpan`.** See
  [Limitations](#rowspan-and-virtualization).
- **Invalid values are normalised.** `0`, negative, `NaN`, and `Infinity` become `1`; fractional
  values are floored.
- **`colSpan` is clamped to the column count.** A span wider than the table is cut to fit.

---

## Resizable columns

Set `resizable` on `Table` to let users drag column edges in the header.

```tsx
<Table height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
  </Thead>
  <Tbody data={rows}>{/* ... */}</Tbody>
</Table>
```

Behavior:

- A drag handle appears on the right edge of every column **except the last**.
- Dragging updates that column's width; `Td` and `Th` widths follow immediately via prefix-sum offsets.
- Widths clamp to `minWidth` (default `50`) and `maxWidth` (unset by default).
- Uses pointer events, so mouse, touch, and pen all work. `touch-action: none` prevents scroll interference.
- `Thead` only re-applies declared `width` props when those values actually change, so user resizes survive re-renders.

**Keyboard:** the handle is focusable. `ArrowLeft`/`ArrowRight` adjust by 10px, or 25px with `Shift`.

> `resizable` is a two-level feature: the handle lives on `Th`, so a `Th` with `colSpan > 1` is not resizable (the handle is omitted).

## Virtualization

`Table` computes the visible range from `scrollTop`, `rowHeight`, `height`, and `overscan`, and
`Tbody` renders only those rows.

At `height={400}` and `rowHeight={40}`, roughly **15 rows** are mounted at any moment — whether the
dataset has 100 rows or 1,000,000.

Rows are absolutely positioned by index inside a container as tall as the full dataset, so the scrollbar reflects the full dataset.

### Correct usage

```tsx
<Tbody data={data}>
  {(row) => (
    <Tr key={row.id}>…</Tr>
  )}
</Tbody>
```

Always give rows a stable `key` (your row id). Index keys re-render rows on sort/filter.

---

## Styling

- Every component renders a `div` and forwards standard div attributes — `className`, `onClick`,
  `data-*`, `aria-*`, etc.
- Use `style` on any component, `containerStyle` for the scroll container, and
  `containerClassName` for a class on it.
- The header is `position: sticky` and stays visible while scrolling.
- The table scrolls horizontally when total column width exceeds the container.

```tsx
<Table
  containerClassName="my-table"
  containerStyle={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1)" }}
>
```

---

## Accessibility

Components render `div`s for layout reasons, so semantic table roles are **not** applied
automatically. Add ARIA yourself when you need it:

```tsx
<Table>
  <Thead role="rowgroup">…</Thead>
  <Tbody role="rowgroup" data={data}>…</Tbody>
</Table>
```

Row and cell components accept `role`, `aria-*`, and all other div attributes.

---

## TypeScript

Definitions ship with the package (`dist/index.d.ts`).

```tsx
import type { TableProps, TableState, CellSpanSource } from "simple-virtual-table-react";
```

```tsx
<Table
  getCellSpan={(row, col): CellSpanSource | null => { … }}
>
```

---

## Limitations

### `rowSpan` and virtualization

The row that owns a `rowSpan` stays mounted while its span is on screen. If a user jumps into the
middle of a span taller than `overscan` (by dragging the scrollbar, for example), that row has not
been rendered yet, so the covered rows line up incorrectly until it is. Set `overscan` to at least
your tallest `rowSpan`; the default is 5.

Spans from `getCellSpan` are clamped to the rendered window instead. During server rendering, row
spans set on `Td` are laid out after hydration.

### Other

- **Fixed row height.** `rowHeight` must match your actual rendered row height; variable heights are
  not supported.
- **No built-in filtering or selection.** Filter your array before passing it as `data`. `STable` sorts
  for you; with `Table`, sort the array yourself.

---

## Component hierarchy

```
Table
├── Thead
│   └── Th
└── Tbody
    └── Tr
        └── Td
```

`Th` outside `Thead`, `Tr` outside `Tbody`, or `Td` outside `Tr` throws a descriptive error.

---

## Upgrading from 2.0 / 2.1

Existing code keeps working. To simplify it, pass your list as `data` and remove `totalData`, the
`slice`, and `rowIndex`. If you used `getCellSpan`, you can usually move the values onto `Td`.

## Migrating from 1.x

| Change | Action |
| --- | --- |
| `Tr` requires `rowIndex` | Pass `rowIndex={startIndex + i}` from a `Tbody` render function |
| `Tbody` accepts a render function | Replace `{data.map(…)}` with `{(s, e) => data.slice(s, e).map(…)}` |
| `Tbody`'s unused `offsetHeight` prop removed | Delete it — it never had an effect |
| Default `height` changed `200` → `400` | Pass `height` explicitly if you relied on 200 |
| SSR now works | No action needed |

---

## License

ISC © SimplyRujal
