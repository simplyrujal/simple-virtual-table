# Simple Virtual Table — Svelte

A declarative, high-performance virtualized table for **Svelte 5** with row & column spanning.

Build large tables (100,000+ rows) without rendering them all. Only the visible window — plus a
small overscan buffer — is mounted at any time.

- ⚡ **Row virtualization** — a constant number of DOM nodes regardless of dataset size
- 🧩 **`colSpan` / `rowSpan`** — merged cells, driven by props or a data resolver
- 🔁 **Fine-grained reactivity** — `$derived` values, no effect-driven layout passes
- 🧵 **Svelte 5 runes only** — `$props`, `$state`, `$derived`
- 🟠 **Zero runtime dependencies** — `svelte` is the only peer dependency
- 🔠 **Fully typed** — ships with source types

![Virtual Table Example](https://raw.githubusercontent.com/simplyrujal/simple-virtual-table/main/packages/svelte-virtual/assets/image.png)

---

## Installation

```bash
npm install simple-virtual-table-svelte
# or
pnpm add simple-virtual-table-svelte
# or
yarn add simple-virtual-table-svelte
```

**Peer dependency:** `svelte` `^5.39.6`.

---

## Quick start

```svelte
<script lang="ts">
  import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-svelte";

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
</script>

<Table totalData={data.length} height={600} rowHeight={45}>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200}>Name</Th>
    <Th width={280}>Email</Th>
  </Thead>
  <Tbody>
    {#snippet children(startIndex: number, endIndex: number)}
      {#each data.slice(startIndex, endIndex) as row, i (row.id)}
        <Tr rowIndex={startIndex + i}>
          <Td>{row.id}</Td>
          <Td>{row.name}</Td>
          <Td>{row.email}</Td>
        </Tr>
      {/each}
    {/snippet}
  </Tbody>
</Table>
```

> **Render a window, not the whole dataset.**
> `Tbody` requires a `children` snippet taking `(startIndex, endIndex)`. Slice your data to that
> range. Slicing to `data` and mapping everything defeats virtualization.

---

## Components

### `Table`

Root component. Provides virtualization state and span layout to all children.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `totalData` | `number` | **Yes** | — | Total number of rows in the dataset |
| `children` | `Snippet` | **Yes** | — | `Thead` and `Tbody` |
| `height` | `number` | No | `400` | Viewport height in px |
| `rowHeight` | `number` | No | `40` | Height of each row in px. Must match your rendered rows. |
| `overscan` | `number` | No | `5` | Extra rows rendered above/below the viewport |
| `containerStyle` | `Record<string, string \| number>` | No | `{}` | CSS declarations merged onto the scroll container |
| `containerClassName` | `string` | No | `""` | Class applied to the scroll container |
| `resizable` | `boolean` | No | `false` | Enable drag-to-resize column handles (see [Resizable columns](#resizable-columns)) |
| `getCellSpan` | `(row, col) => { rowSpan?, colSpan? } \| null` | No | — | Resolve spans from data (see [Spanning](#spanning)) |

### `Thead`

Sticky header container. Measures column widths from its `Th` children.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `headerHeight` | `number` | No | `50` | Header height in px |
| `style` | `string` | No | `""` | CSS declarations merged onto the header |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes (`class`, `onclick`, `data-*`, …) |

> `colIndex` is assigned to each `Th` automatically in DOM order — you may omit it.

### `Th`

Header cell. Must be inside `Thead`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `width` | `number` | No | `100` | Width in px (divided across `colSpan`) |
| `colSpan` | `number` | No | `1` | Number of columns this header spans |
| `colIndex` | `number` | No | auto | Column index; auto-assigned if omitted |
| `minWidth` | `number` | No | `50` | Lower bound in px when resizing |
| `maxWidth` | `number` | No | — | Upper bound in px when resizing |
| `style` | `string` | No | `""` | CSS declarations merged onto the cell |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

> Pass `colIndex` explicitly only if you render headers conditionally and out of order.

### `Tbody`

Scrolls the full virtual height. **Renders only the rows you return.**

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `Snippet` | **Yes** | — | Must accept `(startIndex: number, endIndex: number)` |
| `style` | `string` | No | `""` | CSS declarations merged onto the body |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

### `Tr`

A row. Must be inside `Tbody`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `rowIndex` | `number` | **Yes** | — | **Absolute** row index (`startIndex + i`) |
| `style` | `string` | No | `""` | CSS declarations merged onto the row |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

> Rows are positioned at `rowIndex * rowHeight`, so a wrong index draws the row in the wrong place.

### `Td`

A cell. Must be inside `Tr`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `colSpan` | `number` | No | `1` | Columns spanned |
| `rowSpan` | `number` | No | `1` | Rows spanned |
| `colIndex` | `number` | No | auto | Column index; auto-assigned from DOM order |
| `style` | `string` | No | `""` | CSS declarations merged onto the cell |
| `...props` | `HTMLDivElement` | No | — | Standard div attributes |

---

## Spanning

Two equivalent ways to declare spans.

### 1. Per-cell props

```svelte
<Tr rowIndex={0}>
  <Td>#101</Td>
  <Td rowSpan={2}>Category A</Td>
  <Td>Sub-item 1.1</Td>
  <Td>Details 1.1</Td>
</Tr>
<Tr rowIndex={1}>
  <Td>#102</Td>
  <!-- Do NOT add a placeholder for the spanned column -->
  <Td>Sub-item 1.2</Td>
  <Td>Details 1.2</Td>
</Tr>
```

### 2. Data-driven with `getCellSpan`

Better when spans live in your data:

```svelte
<script lang="ts">
  const rows = [
    [{ text: "#101" }, { text: "Category A", rowSpan: 2 }, { text: "Item 1.1" }, { text: "1.1" }],
    [{ text: "#102" }, { text: "Item 1.2" }, { text: "1.2" }],
  ];
</script>

<Table
  totalData={rows.length}
  getCellSpan={(row: number, col: number) => {
    const cell = rows[row]?.[col];
    return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
  }}
>
  <!-- ... -->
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

```svelte
<Table totalData={rows.length} height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
  </Thead>
  <Tbody>
    {#snippet children(startIndex, endIndex)}
      <!-- ... -->
    {/snippet}
  </Tbody>
</Table>
```

Behavior:

- A drag handle appears on the right edge of every column **except the last**.
- Dragging writes the new width into the shared column-width state; `Td` and `Th` widths follow immediately via prefix-sum offsets.
- Widths clamp to `minWidth` (default `50`) and `maxWidth` (unset by default).
- Uses pointer events, so mouse, touch, and pen all work. `touch-action: none` prevents scroll interference.
- The committed widths are copied before mutation, so `$derived` consumers recompute correctly.

**Keyboard:** the handle is focusable. `ArrowLeft`/`ArrowRight` adjust by 10px, or 25px with `Shift`.

> A `Th` with `colSpan > 1` does not get a resize handle, since a single edge cannot unambiguously represent multiple columns.

## Virtualization

`Table` computes the visible range from `scrollTop`, `rowHeight`, `height`, and `overscan`, then
exposes it as `startIndex`/`endIndex` to the `Tbody` snippet. Only those rows exist in the DOM.

At `height={400}` and `rowHeight={40}`, roughly **15 rows** are mounted at any moment — whether the
dataset has 100 rows or 1,000,000.

Rows are absolutely positioned (`top: rowIndex * rowHeight`) inside a container sized
`totalData * rowHeight`, so the scrollbar reflects the full dataset.

### Correct usage

```svelte
<Tbody>
  {#snippet children(startIndex: number, endIndex: number)}
    {#each data.slice(startIndex, endIndex) as row, i (row.id)}
      <Tr rowIndex={startIndex + i}>
        <!-- Td components -->
      </Tr>
    {/each}
  {/snippet}
</Tbody>
```

### Avoid

```svelte
<Tbody>
  {#snippet children()}
    {#each data as row (row.id)}   <!-- ❌ renders every row -->
      <Tr rowIndex={0}>…</Tr>
    {/each}
  {/snippet}
</Tbody>
```

Always pass a `keyed` `{#each ... (row.id)}` block. Index keys re-render rows on sort/filter.

---

## Styling

- Every component renders a `div` and forwards standard HTML div attributes — `class`, `onclick`,
  `data-*`, `aria-*`, etc.
- `style` props are **strings** (Svelte style attributes), e.g. `style="color: red;"`.
- Use `containerStyle` (an object of CSS declarations) and `containerClassName` on `Table` for the
  scroll container.
- The header is `position: sticky` and stays visible while scrolling.
- The table scrolls horizontally when total column width exceeds the container.

```svelte
<Table
  totalData={data.length}
  containerClassName="my-table"
  containerStyle={{ border: "none", "box-shadow": "0 1px 3px rgba(0,0,0,.1)" }}
>
```

---

## Accessibility

Components render `div`s for layout reasons, so semantic table roles are **not** applied
automatically. Add ARIA yourself when you need it:

```svelte
<Table totalData={data.length}>
  <Thead role="rowgroup">…</Thead>
  <Tbody role="rowgroup">…</Tbody>
</Table>
```

Row and cell components accept `role`, `aria-*`, and all other div attributes.

---

## TypeScript

Written in TypeScript. Import the component types you need:

```ts
import type { CellSpan, SpanLayout } from "simple-virtual-table-svelte";
```

`getCellSpan` is typed as
`(row: number, col: number) => { rowSpan?: number; colSpan?: number } | null | undefined`.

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
└── Tbody (children snippet)
    └── Tr (rowIndex required)
        └── Td
```

`Th` outside `Thead`, `Tr` outside `Tbody`, or `Td` outside `Tr` throws a descriptive error.

---

## Differences from the React version

| | React | Svelte |
| --- | --- | --- |
| `Tbody` children | Render function `(start, end) => ReactNode` | `{#snippet children(start, end)}` |
| `Tr` `rowIndex` | **Required** | **Required** |
| `Th`/`Td` `colIndex` | Auto-assigned | Auto-assigned (explicit override allowed) |
| `style` prop | `React.CSSProperties` | CSS string |
| `containerStyle` | `React.CSSProperties` | Plain object of CSS declarations |

Behavior — spanning, clamping, virtualization math, and defaults — is otherwise identical.

---

## Migrating from 1.x

| Change | Action |
| --- | --- |
| `Th`/`Td` `colIndex` now optional | Remove explicit `colIndex` props if you numbered them all |
| `Tbody` snippet now receives `startIndex`/`endIndex` | Keep the snippet signature; no change if you already slice |
| `Tr` requires `rowIndex` | Pass `rowIndex={startIndex + i}` (unchanged from 1.x) |
| `Tbody`'s unused `offsetHeight` prop removed | Delete it — it never had an effect |
| Widths no longer flicker on mount | No action needed |

---

## License

ISC © SimplyRujal
