import type { PropDoc } from "../components/prop-docs";

const DIV_ATTRIBUTES: PropDoc = {
  name: "...props",
  type: "HTMLAttributes<HTMLDivElement>",
  description:
    "Every other div attribute is passed to the element: class names, events, id, data-* and aria-*.",
};

export const TABLE_PROPS: PropDoc[] = [
  {
    name: "children",
    type: "ReactNode",
    svelteType: "Snippet",
    required: true,
    description: <>One <code>Thead</code> followed by one <code>Tbody</code>.</>,
    example: {
      react: `<Table>
  <Thead>
    <Th width={200}>Name</Th>
  </Thead>
  <Tbody data={users}>
    {(user) => <Tr key={user.id}><Td>{user.name}</Td></Tr>}
  </Tbody>
</Table>`,
      svelte: `<Table>
  <Thead>
    <Th width={200}>Name</Th>
  </Thead>
  <Tbody data={users}>
    {#snippet children(user)}
      <Tr><Td>{user.name}</Td></Tr>
    {/snippet}
  </Tbody>
</Table>`,
    },
  },
  {
    name: "height",
    type: "number",
    defaultValue: "400",
    description:
      "Height of the scrolling area in px, including the header. Together with rowHeight it decides how many rows are rendered.",
    notes: [
      "It must be a number. To fill a parent element, measure the parent and pass the result.",
      "The table keeps this height even when there are only a few rows.",
    ],
    example: `<Table height={600}>...</Table>`,
  },
  {
    name: "rowHeight",
    type: "number",
    defaultValue: "40",
    description:
      "Height of every row in px. Row positions are calculated from it, so rows never have to be measured.",
    notes: [
      "All rows have the same height. Content that is taller is cut off, so raise this value for two-line cells.",
      <>Do not set a different height through <code>style</code> on <code>Tr</code>. The rows would overlap or leave gaps.</>,
    ],
    example: `<Table rowHeight={56}>...</Table>`,
  },
  {
    name: "overscan",
    type: "number",
    defaultValue: "5",
    description:
      "How many extra rows are rendered above and below the visible area. A higher number hides blank rows during fast scrolling, and a lower one renders less.",
    notes: [
      <>If you render the range yourself and use <code>rowSpan</code>, set it to at least your tallest span. With <code>data</code> on <code>Tbody</code> this is not needed.</>,
    ],
    example: `<Table overscan={10}>...</Table>`,
  },
  {
    name: "resizable",
    type: "boolean",
    defaultValue: "false",
    description:
      "Lets users change column widths by dragging the right edge of a header cell, or with the arrow keys when the edge is focused.",
    notes: [
      <>The last column and headers with a <code>colSpan</code> cannot be resized.</>,
      <>Limit the width with <code>minWidth</code> and <code>maxWidth</code> on <code>Th</code>.</>,
      <>A user's widths are kept until you change a <code>width</code> on <code>Th</code>.</>,
    ],
    example: `<Table resizable>...</Table>`,
  },
  {
    name: "fullWidth",
    type: "boolean",
    defaultValue: "false, or true inside an expanded row",
    description:
      "Stretches the columns, in proportion to their widths, until the table fills the available width.",
    notes: [
      <>Columns stop growing at their <code>maxWidth</code>.</>,
      "If the columns are already wider than the space, they keep their widths and the table scrolls sideways.",
    ],
    example: `<Table fullWidth>...</Table>`,
  },
  {
    name: "containerStyle",
    type: 'Omit<CSSProperties, "width" | "height" | "position" | "overflow">',
    svelteType: "Record<string, string | number>",
    description: "Styles for the scrolling container, such as its border or font.",
    notes: [
      "Height, width, position and overflow are controlled by the table and cannot be changed here.",
      "In Svelte, use CSS property names and include units, because the values are written to the style attribute as they are.",
    ],
    example: {
      react: `<Table containerStyle={{ borderRadius: 12, borderColor: "#ddd" }}>...</Table>`,
      svelte: `<Table containerStyle={{ "border-radius": "12px", "border-color": "#ddd" }}>
  ...
</Table>`,
    },
  },
  {
    name: "containerClassName",
    type: "string",
    description: "Class name for the scrolling container. Use it to style everything inside from a stylesheet.",
    notes: ["Inline defaults win over a stylesheet, so a rule for a property the table already sets needs !important."],
    example: `<Table containerClassName="orders-table">...</Table>`,
  },
  {
    name: "totalData",
    type: "number",
    description: (
      <>Total number of rows. Needed only when <code>Tbody</code> has no <code>data</code> and you render the visible range yourself.</>
    ),
    notes: [<>When <code>data</code> is set, its length is used and this value is ignored.</>],
    example: {
      react: `<Table totalData={rows.length}>
  ...
  <Tbody>
    {(startIndex, endIndex) =>
      rows.slice(startIndex, endIndex).map((row, i) => (
        <Tr key={row.id} rowIndex={startIndex + i}>
          <Td>{row.name}</Td>
        </Tr>
      ))
    }
  </Tbody>
</Table>`,
      svelte: `<Table totalData={rows.length}>
  ...
  <Tbody>
    {#snippet children(startIndex: number, endIndex: number)}
      {#each rows.slice(startIndex, endIndex) as row, i (row.id)}
        <Tr rowIndex={startIndex + i}>
          <Td>{row.name}</Td>
        </Tr>
      {/each}
    {/snippet}
  </Tbody>
</Table>`,
    },
  },
  {
    name: "getCellSpan",
    type: "(row: number, col: number) => { rowSpan?: number; colSpan?: number } | null | undefined",
    description: (
      <>Advanced. Works out spans from a cell's position instead of setting <code>rowSpan</code> and <code>colSpan</code> on <code>Td</code>.</>
    ),
    notes: [
      <>Both numbers start at 0. Return <code>null</code> for an ordinary cell.</>,
      "Leave covered cells out of the rows you render, as you would with rowSpan on Td.",
      "It is asked only about rendered rows. For a merge that starts above them, return what is left of it when asked about a row in the middle.",
      "In React, keep the function outside the component or in useCallback, so spans are not worked out again on every render.",
    ],
    example: `const getCellSpan = (row: number, col: number) =>
  col === 0 ? { rowSpan: 3 - (row % 3) } : null;`,
  },
  {
    name: "extraHeights",
    type: "ReadonlyMap<number, number>",
    description: (
      <>Advanced. Leaves empty space in px below a row, by row index. <code>STable</code> uses it for expandable rows, so use <code>detail</code> there instead.</>
    ),
    notes: ["Create a new Map to change it. Editing the same Map has no effect."],
    example: `const extraHeights = new Map([[4, 120]]);`,
  },
];

export const THEAD_PROPS: PropDoc[] = [
  {
    name: "children",
    type: "ReactNode",
    svelteType: "Snippet",
    required: true,
    description: <>The <code>Th</code> cells, one for each column. They set the number of columns and their widths.</>,
    notes: [
      <>In React, <code>Th</code> must be a direct child, because <code>Thead</code> reads <code>width</code>, <code>maxWidth</code> and <code>colSpan</code> from its children. An array from <code>map</code> works, but a fragment does not.</>,
    ],
    example: {
      react: `<Thead>
  {columns.map((column) => (
    <Th key={column.key} width={column.width}>{column.title}</Th>
  ))}
</Thead>`,
      svelte: `<Thead>
  {#each columns as column (column.key)}
    <Th width={column.width}>{column.title}</Th>
  {/each}
</Thead>`,
    },
  },
  {
    name: "headerHeight",
    type: "number",
    defaultValue: "50",
    description: "Height of the header in px. The header stays visible while the rows scroll.",
    notes: ["Set it here instead of in style, because it is also used to work out which rows are visible."],
    example: `<Thead headerHeight={64}>...</Thead>`,
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles added after the defaults, so they win. Use it to change the background or the bottom border.",
    example: {
      react: `<Thead style={{ backgroundColor: "#111", color: "#fff" }}>...</Thead>`,
      svelte: `<Thead style="background-color: #111; color: #fff">...</Thead>`,
    },
  },
  DIV_ATTRIBUTES,
];

export const TH_PROPS: PropDoc[] = [
  {
    name: "children",
    type: "ReactNode",
    svelteType: "Snippet",
    description: "Content of the header cell: text, a sort button, a checkbox or anything else.",
    example: `<Th>Name</Th>`,
  },
  {
    name: "width",
    type: "number",
    defaultValue: "100",
    description: "Column width in px. Every cell in the column gets the same width.",
    notes: [
      <>With a <code>colSpan</code>, this is the total width and is shared equally by the columns it covers.</>,
      "Changing the width of any column resets the widths users have dragged.",
    ],
    example: `<Th width={240}>Email</Th>`,
  },
  {
    name: "minWidth",
    type: "number",
    defaultValue: "50",
    description: <>The narrowest a user can make the column, in px. Used only with <code>resizable</code>.</>,
    example: `<Th width={240} minWidth={120}>Email</Th>`,
  },
  {
    name: "maxWidth",
    type: "number",
    defaultValue: "no limit",
    description: <>The widest a user can make the column, in px. It also limits how far <code>fullWidth</code> stretches it.</>,
    example: `<Th width={80} maxWidth={120}>Status</Th>`,
  },
  {
    name: "colSpan",
    type: "number",
    defaultValue: "1",
    description: "How many columns this header covers. A header that covers more than one cannot be resized.",
    example: `<Th colSpan={2} width={300}>Full name</Th>`,
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles added after the defaults. The cell is a flex container, so align its content with justify-content.",
    example: {
      react: `<Th style={{ justifyContent: "flex-end" }}>Total</Th>`,
      svelte: `<Th style="justify-content: flex-end">Total</Th>`,
    },
  },
  {
    name: "colIndex",
    type: "number",
    defaultValue: "set by Thead",
    description: "Position of the column. It is set for you, so do not pass it.",
  },
  DIV_ATTRIBUTES,
];

export const TBODY_PROPS: PropDoc[] = [
  {
    name: "data",
    type: "readonly T[]",
    description: "All of your rows. Only the visible ones are rendered, and each is placed at the right position for you.",
    notes: ["Pass a new array when rows are added, removed or changed."],
    example: {
      react: `<Tbody data={users}>
  {(user) => (
    <Tr key={user.id}>
      <Td>{user.name}</Td>
    </Tr>
  )}
</Tbody>`,
      svelte: `<Tbody data={users}>
  {#snippet children(user)}
    <Tr>
      <Td>{user.name}</Td>
    </Tr>
  {/snippet}
</Tbody>`,
    },
  },
  {
    name: "children",
    type: "(row: T, index: number) => ReactNode",
    svelteType: "Snippet<[row: T, index: number]>",
    required: true,
    description: <>Renders one row. It receives the row and its position in <code>data</code>, and returns one <code>Tr</code>.</>,
    notes: [
      <>Without <code>data</code>, it receives <code>(startIndex, endIndex)</code> and renders all of those rows, each with a <code>rowIndex</code>. See <code>totalData</code> on <code>Table</code>.</>,
      <>In React, set <code>key</code> on <code>Tr</code> to a unique id if rows can move or hold state. Without one, the position is used.</>,
      <>React also accepts a plain list of <code>Tr</code> elements, which suits small tables.</>,
    ],
    example: {
      react: `<Tbody data={users}>
  {(user, index) => (
    <Tr key={user.id}>
      <Td>{index + 1}</Td>
      <Td>{user.name}</Td>
    </Tr>
  )}
</Tbody>`,
      svelte: `<Tbody data={users}>
  {#snippet children(user, index)}
    <Tr>
      <Td>{index + 1}</Td>
      <Td>{user.name}</Td>
    </Tr>
  {/snippet}
</Tbody>`,
    },
  },
  {
    name: "rowKey",
    type: "not available, set key on Tr",
    svelteType: "(row: T, index: number) => unknown",
    defaultValue: "the row's position",
    description: "Svelte only. Returns a unique value for each row, so state inside a row follows it when rows move.",
    example: {
      react: `<Tbody data={users}>
  {(user) => <Tr key={user.id}><Td>{user.name}</Td></Tr>}
</Tbody>`,
      svelte: `<Tbody data={users} rowKey={(user) => user.id}>
  {#snippet children(user)}
    <Tr><Td>{user.name}</Td></Tr>
  {/snippet}
</Tbody>`,
    },
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles for the element that holds the rows. Leave its height and position alone, because scrolling depends on them.",
  },
  DIV_ATTRIBUTES,
];

export const TR_PROPS: PropDoc[] = [
  {
    name: "children",
    type: "ReactNode",
    svelteType: "Snippet",
    description: <>The <code>Td</code> cells, from left to right. Leave out cells that are covered by a span.</>,
    notes: [<>In React, make <code>Td</code> a direct child when you use spans, because <code>Tr</code> reads them from its children.</>],
    example: `<Tr>
  <Td>{user.name}</Td>
  <Td>{user.email}</Td>
</Tr>`,
  },
  {
    name: "rowIndex",
    type: "number",
    defaultValue: "set by Tbody when it has data",
    description: "Position of the row in the whole list, starting at 0. Pass it only when you render the range yourself.",
    notes: [<>Use the position in the full list, <code>startIndex + i</code>, not the position in the slice.</>],
    example: `<Tr rowIndex={startIndex + i}>...</Tr>`,
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles added after the defaults. Use it to replace the striped background or to highlight a row.",
    notes: ["Do not change position, top or height, because they place the row."],
    example: {
      react: `<Tr style={{ backgroundColor: user.active ? "#ecfdf5" : "#fff" }}>...</Tr>`,
      svelte: `<Tr style="background-color: {user.active ? '#ecfdf5' : '#fff'}">...</Tr>`,
    },
  },
  {
    ...DIV_ATTRIBUTES,
    example: {
      react: `<Tr onClick={() => openUser(user.id)}>...</Tr>`,
      svelte: `<Tr onclick={() => openUser(user.id)}>...</Tr>`,
    },
  },
];

export const TD_PROPS: PropDoc[] = [
  {
    name: "children",
    type: "ReactNode",
    svelteType: "Snippet",
    description: "Content of the cell. Text stays on one line and is cut off when it does not fit.",
    example: `<Td>{user.name}</Td>`,
  },
  {
    name: "colSpan",
    type: "number",
    defaultValue: "1",
    description: "How many columns the cell covers. Leave the covered cells out of the same row.",
    example: `<Tr>
  <Td colSpan={2}>Total</Td>
  <Td>{total}</Td>
</Tr>`,
  },
  {
    name: "rowSpan",
    type: "number",
    defaultValue: "1",
    description: "How many rows the cell covers. Leave the covered cell out of the rows below, and the other cells move to the right columns.",
    notes: [
      "A span that goes past the last row is shortened.",
      <>With <code>data</code> on <code>Tbody</code>, the cell stays visible while any row it covers is visible.</>,
    ],
    example: {
      react: `<Tbody data={users}>
  {(user, index) => (
    <Tr key={user.id}>
      {index % 3 === 0 && <Td rowSpan={3}>{user.team}</Td>}
      <Td>{user.name}</Td>
    </Tr>
  )}
</Tbody>`,
      svelte: `<Tbody data={users}>
  {#snippet children(user, index)}
    <Tr>
      {#if index % 3 === 0}<Td rowSpan={3}>{user.team}</Td>{/if}
      <Td>{user.name}</Td>
    </Tr>
  {/snippet}
</Tbody>`,
    },
  },
  {
    name: "style",
    type: "CSSProperties",
    svelteType: "string",
    description: "Styles added after the defaults. The cell is a flex container, so align its content with justify-content.",
    example: {
      react: `<Td style={{ justifyContent: "flex-end" }}>{total}</Td>`,
      svelte: `<Td style="justify-content: flex-end">{total}</Td>`,
    },
  },
  {
    name: "colIndex",
    type: "number",
    defaultValue: "set by Tr",
    description: "Position of the column, with covered cells already skipped. It is set for you, so do not pass it.",
  },
  DIV_ATTRIBUTES,
];
