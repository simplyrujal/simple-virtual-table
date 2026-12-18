import { useMemo, useState } from "react";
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
import { DemoFrame } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { makeSimpleRows } from "../lib/demo-data";

const ROW_OPTIONS = [1_000, 10_000, 50_000, 100_000];
const HEIGHT_OPTIONS = [240, 360, 480, 600];
const ROW_HEIGHT_OPTIONS = [32, 40, 48, 60];
const OVERSCAN_OPTIONS = [0, 3, 5, 15];

const FORMULA = `// Table computes the visible range on every scroll
const adjustedScrollTop = Math.max(0, scrollTop - headerHeight);
const visibleStart = Math.floor(adjustedScrollTop / rowHeight);
const visibleEnd = Math.ceil((adjustedScrollTop + height) / rowHeight);

const startIndex = Math.max(0, visibleStart - overscan);
const endIndex = Math.min(totalData, visibleEnd + overscan);`;

const CORRECT = `<Tbody>
  {(startIndex, endIndex) =>
    rows.slice(startIndex, endIndex).map((row, i) => (
      <Tr key={row.id} rowIndex={startIndex + i}>
        <Td>{row.name}</Td>
      </Tr>
    ))
  }
</Tbody>`;

const WRONG = `<Tbody>
  {rows.map((row, i) => (   // ❌ builds every row on every render
    <Tr key={row.id} rowIndex={i}>
      <Td>{row.name}</Td>
    </Tr>
  ))}
</Tbody>`;

const formatNumber = (value: number): string => value.toLocaleString("en-US");

const Playground = () => {
  const [count, setCount] = useState(10_000);
  const [height, setHeight] = useState(360);
  const [rowHeight, setRowHeight] = useState(40);
  const [overscan, setOverscan] = useState(5);

  const rows = useMemo(() => makeSimpleRows(count), [count]);

  const visibleRows = Math.ceil(height / rowHeight);
  const mounted = Math.min(count, visibleRows + overscan * 2 + 1);

  return (
    <DemoFrame title="Virtualization playground" description="Change the inputs and scroll the table">
      <div className="demo-controls">
        <label className="field">
          Total rows
          <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
            {ROW_OPTIONS.map((value) => (
              <option key={value} value={value}>{value.toLocaleString("en-US")}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Viewport height
          <select value={height} onChange={(event) => setHeight(Number(event.target.value))}>
            {HEIGHT_OPTIONS.map((value) => (
              <option key={value} value={value}>{value} px</option>
            ))}
          </select>
        </label>
        <label className="field">
          Row height
          <select value={rowHeight} onChange={(event) => setRowHeight(Number(event.target.value))}>
            {ROW_HEIGHT_OPTIONS.map((value) => (
              <option key={value} value={value}>{value} px</option>
            ))}
          </select>
        </label>
        <label className="field">
          Overscan
          <select value={overscan} onChange={(event) => setOverscan(Number(event.target.value))}>
            {OVERSCAN_OPTIONS.map((value) => (
              <option key={value} value={value}>{value} rows</option>
            ))}
          </select>
        </label>
      </div>

      <div className="preview" style={{ marginTop: 14 }}>
        <Table
          totalData={rows.length}
          height={height}
          rowHeight={rowHeight}
          overscan={overscan}
        >
          <Thead>
            <Th width={70}>ID</Th>
            <Th width={190}>Name</Th>
            <Th width={130}>Team</Th>
            <Th width={100}>Score</Th>
          </Thead>
          <Tbody>
            {(startIndex, endIndex) =>
              rows.slice(startIndex, endIndex).map((row, i) => (
                <Tr key={row.id} rowIndex={startIndex + i}>
                  <Td>{row.id}</Td>
                  <Td>{row.name}</Td>
                  <Td>{row.team}</Td>
                  <Td>{row.score}</Td>
                </Tr>
              ))
            }
          </Tbody>
        </Table>
      </div>

      <div className="metrics">
        <div className="metric">
          <div className="metric-value">{formatNumber(count)}</div>
          <div className="metric-label">Total rows</div>
        </div>
        <div className="metric">
          <div className="metric-value">{formatNumber(visibleRows)}</div>
          <div className="metric-label">Rows per viewport</div>
        </div>
        <div className="metric">
          <div className="metric-value">{formatNumber(mounted)}</div>
          <div className="metric-label">Rows mounted (worst case)</div>
        </div>
        <div className="metric">
          <div className="metric-value">{formatNumber(overscan * 2)}</div>
          <div className="metric-label">Overscan buffer</div>
        </div>
      </div>
      <p className="demo-note">
        Worst-case mounted rows = rows per viewport + 2 × overscan + 1. Scroll
        position adds at most one partially visible row at each edge.
      </p>
    </DemoFrame>
  );
};

const Virtualization = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Virtualization"
      lead="Table renders only the rows inside the viewport plus a small overscan buffer. The body is still sized to the full dataset so the scrollbar and scroll speed behave like a native table."
    />

    <div className="prose">
      <h2>How the window is computed</h2>
      <p>
        On every scroll event, <code>Table</code> stores the container's{" "}
        <code>scrollTop</code> and derives the visible row range from{" "}
        <code>height</code>, <code>rowHeight</code>, <code>headerHeight</code>,
        and <code>overscan</code>. The header is sticky inside the same scroll
        container, so its height is subtracted first.
      </p>
      <CodeBlock code={FORMULA} filename="Window calculation" />
      <p>
        <code>Tbody</code> exposes <code>(startIndex, endIndex)</code> to your
        render function or Svelte snippet, and you slice the data to that range.
        Rows are absolutely positioned at{" "}
        <code>rowIndex * rowHeight</code> inside a container sized{" "}
        <code>totalData * rowHeight</code>.
      </p>

      <Callout variant="info">
        <strong>What counts as "mounted"?</strong> With the default{" "}
        <code>height=400</code>, <code>rowHeight=40</code>, and{" "}
        <code>overscan=5</code>, about 15 rows exist in the DOM — whether{" "}
        <code>totalData</code> is 100 or 1,000,000.
      </Callout>
    </div>

    <section className="section">
      <h2 className="section-title">Playground</h2>
      <p className="muted" style={{ marginBottom: 16, maxWidth: "68ch" }}>
        Switch to 100,000 rows and notice the mounted-row count stays flat. The
        score column uses a deterministic generator so every run is identical.
      </p>
      <Playground />
    </section>

    <div className="prose section">
      <h2>Correct usage</h2>
      <p>
        The render function is not optional for performance — it is the whole
        point. Always give rows a stable <code>key</code> (your row id). Index
        keys force React or Svelte to reuse rows in the wrong order when you
        sort or filter.
      </p>
      <CodeBlock code={CORRECT} filename="Recommended" />
      <h3>Avoid</h3>
      <CodeBlock code={WRONG} filename="Defeats virtualization" />

      <h2>Performance checklist</h2>
      <ul className="check-list">
        <li>
          <strong>Slice, don't filter.</strong> Keep sorting and filtering
          outside the render path (for example in <code>useMemo</code> in React
          or <code>$derived</code> in Svelte) before passing rows to the table.
        </li>
        <li>
          <strong>Memoize row components only if they're expensive.</strong>{" "}
          With ~15 mounted rows, per-row work is already tiny.
        </li>
        <li>
          <strong>Match <code>rowHeight</code> to your real row height.</strong>{" "}
          A mismatch causes drift between the scrollbar and the rendered rows.
        </li>
        <li>
          <strong>Keep <code>overscan</code> small.</strong> 3–5 rows is enough
          to hide scroll jank; raise it only when you use large{" "}
          <code>rowSpan</code> values.
        </li>
        <li>
          <strong>Avoid layout reads in cells.</strong> No per-row{" "}
          <code>getBoundingClientRect</code> or ResizeObserver loops.
        </li>
      </ul>

      <Callout variant="warn">
        <strong>Fixed row height only.</strong> The virtualization math needs a
        constant <code>rowHeight</code>. Variable-height rows and auto-expanding
        cells are not supported; clamp long text with ellipsis instead.
      </Callout>
    </div>
  </>
);

export default Virtualization;
