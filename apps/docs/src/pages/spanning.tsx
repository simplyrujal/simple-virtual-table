import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "simple-virtual-table-react";
import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { CodeTabs } from "../components/code-tabs";
import { DemoFrame, Preview } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { SPAN_ROWS } from "../lib/demo-data";

const REACT_PROPS = `<Tr rowIndex={0}>
  <Td>#101</Td>
  <Td rowSpan={2}>Category A (rowSpan 2)</Td>
  <Td>Sub-item 1.1</Td>
  <Td>Details 1.1</Td>
</Tr>
<Tr rowIndex={1}>
  <Td>#102</Td>
  {/* Do NOT add a placeholder for the spanned column */}
  <Td>Sub-item 1.2</Td>
  <Td>Details 1.2</Td>
</Tr>
<Tr rowIndex={2}>
  <Td>#103</Td>
  <Td colSpan={2}>Featured (colSpan 2)</Td>
  <Td>Details 1.3</Td>
</Tr>`;

const REACT_RESOLVER = `const rows = [
  [{ text: "#101" }, { text: "Category A", rowSpan: 2 }, { text: "Item 1.1" }],
  [{ text: "#102" }, { text: "Item 1.2" }],
];

<Table
  totalData={rows.length}
  rowHeight={56}
  height={420}
  getCellSpan={(row, col) => {
    const cell = rows[row]?.[col];
    return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
  }}
>
  {/* Thead + Tbody as usual */}
</Table>`;

const SVELTE_PROPS = `<Tr rowIndex={0}>
  <Td>#101</Td>
  <Td rowSpan={2}>Category A (rowSpan 2)</Td>
  <Td>Sub-item 1.1</Td>
  <Td>Details 1.1</Td>
</Tr>
<Tr rowIndex={1}>
  <Td>#102</Td>
  <Td>Sub-item 1.2</Td>
  <Td>Details 1.2</Td>
</Tr>
<Tr rowIndex={2}>
  <Td>#103</Td>
  <Td colSpan={2}>Featured (colSpan 2)</Td>
  <Td>Details 1.3</Td>
</Tr>`;

const SVELTE_RESOLVER = `<Table
  totalData={rows.length}
  rowHeight={56}
  height={420}
  getCellSpan={(row, col) => {
    const cell = rows[row]?.cells[col];
    return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
  }}
>
  <Thead>
    <Th width={90}>ID</Th>
    <Th width={400} colSpan={3}>Group details (colSpan 3)</Th>
  </Thead>
  <Tbody>
    {#snippet children(startIndex: number, endIndex: number)}
      {#each rows.slice(startIndex, endIndex) as row, i (row.id)}
        <Tr rowIndex={startIndex + i}>
          {#each row.cells as cell, index (index)}
            <Td>{cell.text}</Td>
          {/each}
        </Tr>
      {/each}
    {/snippet}
  </Tbody>
</Table>`;

const RULES = `// Invalid values are normalised: 0, negative, NaN, Infinity -> 1
// Fractional values are floored; colSpan is clamped to the column count
<Table
  totalData={rows.length}
  getCellSpan={(row, col) => {
    const cell = rows[row]?.[col];
    return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
  }}
>
  {/* ... */}
</Table>`;

const SpanningDemo = () => (
  <DemoFrame title="Row & column spanning" description="One merged header, three row spans, one full-width cell">
    <Preview>
      <Table
        totalData={SPAN_ROWS.length}
        rowHeight={56}
        height={420}
        getCellSpan={(row, col) => {
          const cell = SPAN_ROWS[row]?.cells[col];
          return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
        }}
      >
        <Thead>
          <Th width={90}>ID</Th>
          <Th width={390} colSpan={3}>Group details (colSpan 3)</Th>
        </Thead>
        <Tbody>
          {(startIndex, endIndex) =>
            SPAN_ROWS.slice(startIndex, endIndex).map((row, i) => (
              <Tr key={row.id} rowIndex={startIndex + i}>
                {row.cells.map((cell, index) => (
                  <Td
                    key={index}
                    style={cell.tone ? { backgroundColor: cell.tone } : undefined}
                  >
                    {cell.text}
                  </Td>
                ))}
              </Tr>
            ))
          }
        </Tbody>
      </Table>
    </Preview>
  </DemoFrame>
);

const Spanning = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Row & column spanning"
      lead="Merge cells with colSpan and rowSpan on individual cells, or resolve spans from your data with getCellSpan. The table works out the rest of the layout."
    />

    <div className="prose">
      <h2>Two equivalent ways to declare spans</h2>
      <p>
        Use per-cell props when spans are part of your template, or{" "}
        <code>getCellSpan(row, col)</code> when they live in your dataset. Both
        feed the same span layout, so they can be mixed and matched.
      </p>
    </div>

    <section className="section">
      <h2 className="section-title">1. Per-cell props</h2>
      <CodeTabs
        tabs={[
          { label: "React", code: REACT_PROPS, filename: "Spans.tsx" },
          { label: "Svelte", code: SVELTE_PROPS, filename: "Spans.svelte" },
        ]}
      />
    </section>

    <section className="section">
      <h2 className="section-title">2. Data-driven resolver</h2>
      <p className="muted" style={{ marginBottom: 14, maxWidth: "68ch" }}>
        <code>getCellSpan</code> is called for each unclaimed cell in the
        visible window with the absolute row and resolved column. Return{" "}
        <code>null</code> or <code>undefined</code> for a regular 1×1 cell.
      </p>
      <CodeTabs
        tabs={[
          { label: "React", code: REACT_RESOLVER, filename: "Resolved.tsx" },
          { label: "Svelte", code: SVELTE_RESOLVER, filename: "Resolved.svelte" },
        ]}
      />
    </section>

    <section className="section">
      <h2 className="section-title">Live example</h2>
      <SpanningDemo />
    </section>

    <div className="prose section">
      <h2>Rules</h2>
      <ul>
        <li>
          <strong>Don't render placeholders.</strong> Cells after a row span are
          positioned automatically. Adding an extra <code>Td</code> for a
          covered cell shifts the rest of the row to the right.
        </li>
        <li>
          <strong>Spans are clamped to the rendered window.</strong> A{" "}
          <code>rowSpan</code> larger than the visible slice is truncated. See{" "}
          <a href="#/limitations">Limitations</a>.
        </li>
        <li>
          <strong>Invalid values are normalised.</strong> <code>0</code>,
          negative numbers, <code>NaN</code> and <code>Infinity</code> become{" "}
          <code>1</code>; fractional values are floored.
        </li>
        <li>
          <strong>
            <code>colSpan</code> is clamped to the column count.
          </strong>{" "}
          A span wider than the table is cut to fit the remaining columns.
        </li>
        <li>
          <strong>Header spans work the same way.</strong> <code>Th</code>{" "}
          accepts <code>colSpan</code>; its <code>width</code> is divided evenly
          across the spanned columns.
        </li>
      </ul>

      <h3>Normalisation in practice</h3>
      <CodeBlock code={RULES} filename="Span rules" />

      <Callout variant="warn">
        <strong>Keep <code>rowSpan</code> values small relative to the window.</strong>{" "}
        A <code>rowSpan</code> that crosses the top or bottom edge of the
        rendered slice is clamped to the visible rows. In practice this is
        invisible for spans of 2–5 rows with the default <code>overscan=5</code>.
      </Callout>

      <h2>Working with long spans</h2>
      <ul>
        <li>
          <strong>Increase <code>overscan</code></strong> so the rendered window
          is comfortably taller than your largest span.
        </li>
        <li>
          <strong>Disable virtualization for grouped layouts</strong> by setting{" "}
          <code>height</code> to at least <code>totalData * rowHeight</code>.
          The whole dataset becomes the rendered window, so spans are never
          clamped.
        </li>
        <li>
          <strong>Render spans from <code>getCellSpan</code></strong> instead of
          counting cells by hand. The resolver runs once per visible window, so
          placement stays deterministic.
        </li>
      </ul>
    </div>
  </>
);

export default Spanning;
