# Simple Virtual Table — React

A declarative, high-performance virtualized table for React with row & column spanning.

Build large tables (100,000+ rows) without rendering them all. Only the visible window — plus a
small overscan buffer — is mounted at any time.

- ⚡ **Row virtualization** — a constant number of DOM nodes regardless of dataset size
- 🧩 **`colSpan` / `rowSpan`** — merged cells, driven by props or a data resolver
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

**Peer dependency:** `react` `^19.1.1` (plus `react-dom` for your app).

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
    <Table totalData={data.length} height={600} rowHeight={45}>
      <Thead>
        <Th width={100}>ID</Th>
        <Th width={200}>Name</Th>
        <Th width={280}>Email</Th>
      </Thead>
      <Tbody>
        {(startIndex, endIndex) =>
          data.slice(startIndex, endIndex).map((row, i) => (
            <Tr key={row.id} rowIndex={startIndex + i}>
              <Td>{row.id}</Td>
              <Td>{row.name}</Td>
              <Td>{row.email}</Td>
            </Tr>
          ))
        }
      </Tbody>
    </Table>
  );
}
```

> **Render a window, not the whole dataset.**
> `Tbody` accepts a **render function** `(startIndex, endIndex) => ...`. Slice your data to that
> range and map over the slice. Mapping all 10,000 rows defeats virtualization — you create 10,000
> elements and throw most away.

---

## Components

### `Table`

Root component. Provides virtualization state and span layout to all children.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `totalData` | `number` | **Yes** | — | Total number of rows in the dataset |
| `children` | `ReactNode` | **Yes** | — | `Thead` and `Tbody` |
| `height` | `number` | No | `400` | Viewport height in px. Required for meaningful virtualization. |
| `rowHeight` | `number` | No | `40` | Height of each row in px. Must match your rendered rows. |
| `overscan` | `number` | No | `5` | Extra rows rendered above/below the viewport |
| `containerStyle` | `React.CSSProperties` | No | — | Styles merged onto the scroll container |
| `containerClassName` | `string` | No | — | Class applied to the scroll container |
| `resizable` | `boolean` | No | `false` | Enable drag-to-resize column handles (see [Resizable columns](#resizable-columns)) |
| `getCellSpan` | `(row, col) => { rowSpan?, colSpan? } \| null` | No | — | Resolve spans from data (see [Spanning](#spanning)) |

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

Scrolls the full virtual height. **Renders only the rows you return.**

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode \| (startIndex, endIndex) => ReactNode` | **Yes** | — | Render function (recommended) or a static node list |
| `style` | `React.CSSProperties` | No | — | Merged onto the body element |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

When `children` is a **function**, pass `startIndex`/`endIndex` straight to your slice.
When `children` is a node list, `Tbody` slices it with `React.Children.toArray` — that still
creates every element up front, so prefer the render function.

### `Tr`

A row. Must be inside `Tbody`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `rowIndex` | `number` | **Yes** | — | **Absolute** row index (`startIndex + i`) |
| `style` | `React.CSSProperties` | No | — | Merged onto the row |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

> ⚠️ **Breaking change in 2.0:** `rowIndex` is now **required**. It was previously injected via
> `React.cloneElement`, which defeated memoization. Pass `startIndex + i` from your render function.
> Rows are positioned at `rowIndex * rowHeight`, so a wrong index draws the row in the wrong place.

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

Two equivalent ways to declare spans.

### 1. Per-cell props

```tsx
<Tr rowIndex={0}>
  <Td>#101</Td>
  <Td rowSpan={2}>Category A</Td>
  <Td>Sub-item 1.1</Td>
  <Td>Details 1.1</Td>
</Tr>
<Tr rowIndex={1}>
  <Td>#102</Td>
  {/* Do NOT add a placeholder for the spanned column */}
  <Td>Sub-item 1.2</Td>
  <Td>Details 1.2</Td>
</Tr>
```

### 2. Data-driven with `getCellSpan`

Better when spans live in your data:

```tsx
const rows = [
  [{ text: "#101" }, { text: "Category A", rowSpan: 2 }, { text: "Item 1.1" }, { text: "1.1" }],
  [{ text: "#102" }, { text: "Item 1.2" }, { text: "1.2" }],
];

<Table
  totalData={rows.length}
  getCellSpan={(row, col) => {
    const cell = rows[row]?.[col];
    return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
  }}
>
  {/* ... */}
</Table>
```

### Rules

- **Don't render placeholders.** Cells after a row span are positioned automatically. An extra
  `<Td>` shifts the rest of the row right.
- **Spans are clamped to the rendered window.** A `rowSpan` larger than the visible slice is
  truncated. See [Limitations](#rowspan-and-virtualization).
- **Invalid values are normalised.** `0`, negative, `NaN`, and `Infinity` become `1`; fractional
  values are floored.
- **`colSpan` is clamped to the column count.** A span wider than the table is cut to fit.

---

## Resizable columns

Set `resizable` on `Table` to let users drag column edges in the header.

```tsx
<Table totalData={rows.length} height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
  </Thead>
  <Tbody>{/* ... */}</Tbody>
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

`Table` computes the visible range from `scrollTop`, `rowHeight`, `height`, and `overscan`, then
passes it to `Tbody`'s render function. Only those rows exist in the DOM.

At `height={400}` and `rowHeight={40}`, roughly **15 rows** are mounted at any moment — whether the
dataset has 100 rows or 1,000,000.

Rows are absolutely positioned (`top: rowIndex * rowHeight`) inside a container sized
`totalData * rowHeight`, so the scrollbar reflects the full dataset.

### Correct usage

```tsx
<Tbody>
  {(startIndex, endIndex) =>
    data.slice(startIndex, endIndex).map((row, i) => (
      <Tr key={row.id} rowIndex={startIndex + i}>…</Tr>
    ))
  }
</Tbody>
```

### Avoid

```tsx
<Tbody>{data.map((row) => <Tr key={row.id} rowIndex={0}>…</Tr>)}</Tbody>  // ❌ creates every element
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
  totalData={data.length}
  containerClassName="my-table"
  containerStyle={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1)" }}
>
```

---

## Accessibility

Components render `div`s for layout reasons, so semantic table roles are **not** applied
automatically. Add ARIA yourself when you need it:

```tsx
<Table totalData={data.length}>
  <Thead role="rowgroup">…</Thead>
  <Tbody role="rowgroup">…</Tbody>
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
  totalData={rows.length}
  getCellSpan={(row, col): CellSpanSource | null => { … }}
>
```

---

## Limitations

### `rowSpan` and virtualization

`rowSpan` is **clamped to the rendered window**. If a cell sets `rowSpan={10}` but only 6 of those
rows are mounted, it renders as `rowSpan={6}`.

This is deliberate: a span crossing the viewport edge would require measuring unmounted rows, which
costs an extra layout pass and breaks the constant-time guarantee. Mitigations:

- **Keep spans small** (2–5 rows) relative to your window — the default `overscan` makes this safe.
- **Increase `overscan`** so the window comfortably exceeds your largest span.
- **Disable virtualization** for grouped/frozen layouts by passing a small `totalData` and rendering
  every row; spans then never clamp.

### Other

- **Fixed row height.** `rowHeight` must match your actual rendered row height; variable heights are
  not supported.
- **No built-in sorting, filtering, or selection.** Sort/filter your array before slicing.

---

## Component hierarchy

```
Table
├── Thead
│   └── Th
└── Tbody
    └── Tr (rowIndex required)
        └── Td
```

`Th` outside `Thead`, `Tr` outside `Tbody`, or `Td` outside `Tr` throws a descriptive error.

---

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
