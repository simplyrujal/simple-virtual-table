import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "simple-virtual-table-react";
import { CodeBlock } from "../components/code-block";
import { CodeTabs } from "../components/code-tabs";
import { DemoFrame, Preview } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { SPAN_ROWS } from "../lib/demo-data";

const REACT_SPANS = `const tasks = [
  { id: 1, team: "Design", teamSize: 2, name: "Wireframes" },
  { id: 2, team: "Design", name: "Mockups" },
  { id: 3, team: "Build", teamSize: 1, name: "Prototype" },
];

<Table rowHeight={56} height={420}>
  <Thead>
    <Th width={160}>Team</Th>
    <Th width={240}>Task</Th>
  </Thead>
  <Tbody data={tasks}>
    {(task) => (
      <Tr key={task.id}>
        {task.teamSize && <Td rowSpan={task.teamSize}>{task.team}</Td>}
        <Td>{task.name}</Td>
      </Tr>
    )}
  </Tbody>
</Table>`;

const SVELTE_SPANS = `<Table rowHeight={56} height={420}>
  <Thead>
    <Th width={160}>Team</Th>
    <Th width={240}>Task</Th>
  </Thead>
  <Tbody data={tasks} rowKey={(task) => task.id}>
    {#snippet children(task)}
      <Tr>
        {#if task.teamSize}
          <Td rowSpan={task.teamSize}>{task.team}</Td>
        {/if}
        <Td>{task.name}</Td>
      </Tr>
    {/snippet}
  </Tbody>
</Table>`;

const RESOLVER = `// col is the column position in the grid, not the index of the Td.
<Table
  getCellSpan={(row, col) => {
    if (col === 0 && row % 2 === 0) return { rowSpan: 2 };
    return null;
  }}
>
  {/* Thead + Tbody as usual */}
</Table>`;

const SpanningDemo = () => (
  <DemoFrame title="Row & column spanning" description="One merged header, three row spans, one full-width cell">
    <Preview>
      <Table rowHeight={56} height={420}>
        <Thead>
          <Th width={90}>ID</Th>
          <Th width={390} colSpan={3}>Group details (colSpan 3)</Th>
        </Thead>
        <Tbody data={SPAN_ROWS}>
          {(row) => (
            <Tr key={row.id}>
              {row.cells.map((cell, index) => (
                <Td
                  key={index}
                  rowSpan={cell.rowSpan}
                  colSpan={cell.colSpan}
                  style={cell.tone ? { backgroundColor: cell.tone } : undefined}
                >
                  {cell.text}
                </Td>
              ))}
            </Tr>
          )}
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
      lead="Put rowSpan or colSpan on a Td and leave out the cells it covers, exactly like an HTML table. The table works out the rest of the layout."
    />

    <section className="section">
      <CodeTabs
        tabs={[
          { label: "React", code: REACT_SPANS, filename: "Spans.tsx" },
          { label: "Svelte", code: SVELTE_SPANS, filename: "Spans.svelte" },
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
          <strong>Spans survive scrolling.</strong> The row that owns a{" "}
          <code>rowSpan</code> stays mounted while the span is on screen.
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

      <h2>Long spans</h2>
      <p>
        If a user jumps straight into the middle of a span taller than{" "}
        <code>overscan</code> (by dragging the scrollbar, for example), the row
        that owns it has not been rendered yet, so the covered rows cannot know
        about it. Set <code>overscan</code> to at least your tallest{" "}
        <code>rowSpan</code>. The default of 5 handles spans of up to 5 rows.
      </p>

      <h2>Advanced: getCellSpan</h2>
      <p>
        If you would rather compute spans from positions than put them on cells,
        pass <code>getCellSpan(row, col)</code> to <code>Table</code>. Use one
        approach per table: when <code>getCellSpan</code> is set, it decides
        which cells are covered by row spans. These spans are clamped to the
        rendered window.
      </p>
      <CodeBlock code={RESOLVER} filename="getCellSpan" />
    </div>
  </>
);

export default Spanning;
