import { CodeBlock } from "../components/code-block";
import { Callout } from "../components/callout";
import { PageHeader } from "../components/page-header";
import { PropsTable } from "../components/props-table";
import type { PropRow } from "../components/props-table";

const JUMPS = [
  { id: "table", label: "Table" },
  { id: "thead", label: "Thead" },
  { id: "th", label: "Th" },
  { id: "tbody", label: "Tbody" },
  { id: "tr", label: "Tr" },
  { id: "td", label: "Td" },
  { id: "svelte", label: "Svelte" },
  { id: "types", label: "Types" },
];

const TABLE_PROPS: PropRow[] = [
  {
    name: "totalData",
    type: "number",
    description: "Total number of rows. Only needed when Tbody is not given data and you render the range yourself.",
  },
  {
    name: "children",
    type: "ReactNode / snippet",
    required: true,
    description: "The table's Thead and Tbody.",
  },
  {
    name: "height",
    type: "number",
    defaultValue: "400",
    description: "Viewport height in px. Required for meaningful virtualization — the visible row count is derived from it.",
  },
  {
    name: "rowHeight",
    type: "number",
    defaultValue: "40",
    description: "Fixed height of each row in px. Must match the actual rendered row height, including any rowSpan.",
  },
  {
    name: "overscan",
    type: "number",
    defaultValue: "5",
    description: "Extra rows rendered above and below the viewport to hide scroll jank and support row spans.",
  },
  {
    name: "resizable",
    type: "boolean",
    defaultValue: "false",
    description: "Show drag handles on column edges so users can resize columns (see Resizable columns).",
  },
  {
    name: "getCellSpan",
    type: "(row: number, col: number) => CellSpanSource | null | undefined",
    description: "Advanced: compute spans by grid position instead of setting rowSpan / colSpan on Td. Spans are clamped to the rendered window and column count.",
  },
  {
    name: "fullWidth",
    type: "boolean",
    defaultValue: "false",
    description: "Stretch columns to the available width, up to their maxWidth. On by default inside an expanded row.",
  },
  {
    name: "extraHeights",
    type: "ReadonlyMap<number, number>",
    description: "Advanced: extra space in px below a row, by row index. STable uses it for expandable rows.",
  },
  {
    name: "containerStyle",
    type: "Omit<CSSProperties, \"width\" | \"height\" | \"position\" | \"overflow\">",
    description: "Inline styles merged onto the scroll container. Width, height, position, and overflow are managed by Table.",
  },
  {
    name: "containerClassName",
    type: "string",
    description: "Class name applied to the scroll container.",
  },
];

const THEAD_PROPS: PropRow[] = [
  {
    name: "headerHeight",
    type: "number",
    defaultValue: "50",
    description: "Height of the sticky header in px.",
  },
  {
    name: "children",
    type: "ReactNode / snippet",
    description: "Th cells. Each Th receives an automatic colIndex based on preceding colSpans.",
  },
  {
    name: "style",
    type: "CSSProperties / string",
    description: "Merged onto the header element after the defaults (sticky, top 0, z-index 10, background #f5f5f5, border-bottom 2px solid #ddd).",
  },
  {
    name: "...props",
    type: "HTMLDivElement attributes",
    description: "className, onClick, data-*, aria-*, and other div attributes.",
  },
];

const TH_PROPS: PropRow[] = [
  {
    name: "width",
    type: "number",
    defaultValue: "100",
    description: "Column width in px. When colSpan > 1 the width is split evenly across the spanned columns.",
  },
  {
    name: "colSpan",
    type: "number",
    defaultValue: "1",
    description: "Number of columns this header covers. A span greater than 1 is not resizable.",
  },
  {
    name: "minWidth",
    type: "number",
    defaultValue: "50",
    description: "Lower bound in px when a user resizes the column.",
  },
  {
    name: "maxWidth",
    type: "number",
    description: "Upper bound in px when a user resizes the column. Unbounded when omitted.",
  },
  {
    name: "colIndex",
    type: "number",
    description: "Assigned automatically by Thead — do not pass it.",
  },
  {
    name: "style",
    type: "CSSProperties / string",
    description: "Merged onto the header cell.",
  },
];

const TBODY_PROPS: PropRow[] = [
  {
    name: "data",
    type: "readonly T[]",
    description: "Your rows. Tbody renders only the visible ones and positions them for you.",
  },
  {
    name: "children",
    type: "(row: T, index: number) => ReactNode / snippet",
    required: true,
    description: "Renders one row. Without data, it receives (startIndex, endIndex) instead and must return those rows with rowIndex set. React also accepts a static list of Tr elements.",
  },
  {
    name: "rowKey",
    type: "(row: T, index: number) => unknown",
    description: "Svelte only. Stable identity for each row; defaults to the index. In React, set key on Tr instead.",
  },
  {
    name: "style",
    type: "CSSProperties / string",
    description: "Merged onto the body container, which is sized to the full dataset and given min-width contentWidth.",
  },
  {
    name: "...props",
    type: "HTMLDivElement attributes",
    description: "Forwarded to the body container div.",
  },
];

const TR_PROPS: PropRow[] = [
  {
    name: "rowIndex",
    type: "number",
    description: "Set automatically when Tbody has data. Pass the absolute index (startIndex + i) only when you render the range yourself.",
  },
  {
    name: "style",
    type: "CSSProperties / string",
    description: "Merged onto the row after defaults (absolute positioning, 1px bottom border, zebra background #ffffff / #fafafa).",
  },
  {
    name: "...props",
    type: "HTMLDivElement attributes",
    description: "Forwarded to the row div.",
  },
];

const TD_PROPS: PropRow[] = [
  {
    name: "colSpan",
    type: "number",
    defaultValue: "1",
    description: "Number of columns this cell spans. Clamped to the column count.",
  },
  {
    name: "rowSpan",
    type: "number",
    defaultValue: "1",
    description: "Number of rows this cell spans. Leave out the cells it covers in the rows below. Keep overscan at least as large as your tallest span.",
  },
  {
    name: "colIndex",
    type: "number",
    description: "Assigned automatically by Tr, skipping covered cells — do not pass it.",
  },
  {
    name: "style",
    type: "CSSProperties / string",
    description: "Merged onto the cell. Defaults: width from column prefix sums, padding 8px 16px, 14px font, ellipsis overflow, right border except on the last column.",
  },
];

const SVELTE_TABLE_PROPS: PropRow[] = [
  {
    name: "totalData",
    type: "number",
    description: "Total number of rows. Only needed when Tbody is not given data.",
  },
  {
    name: "children",
    type: "Snippet",
    required: true,
    description: "Thead and Tbody children.",
  },
  {
    name: "height",
    type: "number",
    defaultValue: "400",
    description: "Viewport height in px.",
  },
  {
    name: "rowHeight",
    type: "number",
    defaultValue: "40",
    description: "Fixed row height in px.",
  },
  {
    name: "overscan",
    type: "number",
    defaultValue: "5",
    description: "Rows rendered beyond the viewport on each side.",
  },
  {
    name: "resizable",
    type: "boolean",
    defaultValue: "false",
    description: "Enable column resize handles.",
  },
  {
    name: "getCellSpan",
    type: "(row: number, col: number) => { rowSpan?: number; colSpan?: number } | null | undefined",
    description: "Resolve spans from data.",
  },
  {
    name: "containerStyle",
    type: "Record<string, string | number>",
    description: "Serialised to inline CSS on the scroll container.",
  },
  {
    name: "containerClassName",
    type: "string",
    defaultValue: "\"\"",
    description: "Class name on the scroll container.",
  },
];

const TYPES_CODE = `// Exported from simple-virtual-table-react (types only)
interface CellSpanSource {
  rowSpan?: number;
  colSpan?: number;
}

interface TableState {
  totalData: number;
  rowHeight: number;
  height: number;
  scrollTop: number;
  headerHeight: number;
  contentWidth: number;
  columnWidths: number[];
  overscan: number;
  startIndex: number;
  endIndex: number;
  columnCount: number;
  resizable: boolean;
  rowSpans: SpanCell[];
}

interface SpanContextValue {
  layout: SpanLayout;
  columnCount: number;
  isCovered: (row: number, col: number) => boolean;
  spanFor: (row: number, col: number) => { rowSpan: number; colSpan: number };
}`;

const SPAN_TYPES_CODE = `// Exported from both packages
interface CellSpan {
  rowSpan: number;
  colSpan: number;
}

interface SpanCell extends CellSpan {
  row: number;
  col: number;
}

interface SpanLayout {
  cells: SpanCell[];
  covered: Set<number>;
}`;

const HIERARCHY = `Table
├── Thead
│   └── Th
└── Tbody
    └── Tr
        └── Td`;

const jumpTo = (id: string): void => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const Api = () => (
  <>
    <PageHeader
      eyebrow="Reference"
      title="API reference"
      lead="Every component, prop, default, and exported type across both packages. Both frameworks share the same API surface; the Svelte-specific differences are listed in their own section."
    />

    <div className="jump-nav" role="navigation" aria-label="Sections">
      {JUMPS.map((jump) => (
        <button
          key={jump.id}
          type="button"
          className="jump-btn"
          onClick={() => jumpTo(jump.id)}
        >
          {jump.label}
        </button>
      ))}
    </div>

    <div className="prose">
      <CodeBlock code={HIERARCHY} filename="Component hierarchy" />
      <Callout variant="info">
        <strong>Import everything from the package root.</strong>{" "}
        <code>import {"{ Table, Thead, Th, Tbody, Tr, Td }"}</code> from{" "}
        <code>simple-virtual-table-react</code> or{" "}
        <code>simple-virtual-table-svelte</code>. Placing <code>Th</code> outside{" "}
        <code>Thead</code>, <code>Tr</code> outside <code>Tbody</code>, or{" "}
        <code>Td</code> outside <code>Tr</code> throws a descriptive error.
      </Callout>
    </div>

    <section className="section" id="table">
      <h2 className="section-title">Table</h2>
      <PropsTable rows={TABLE_PROPS} />
    </section>

    <section className="section" id="thead">
      <h2 className="section-title">Thead</h2>
      <PropsTable rows={THEAD_PROPS} />
    </section>

    <section className="section" id="th">
      <h2 className="section-title">Th</h2>
      <PropsTable rows={TH_PROPS} />
      <div style={{ height: 14 }} />
      <Callout variant="tip">
        When <code>resizable</code> is on and <code>colSpan === 1</code>, a
        focusable handle is rendered inside <code>Th</code> with{" "}
        <code>role="separator"</code>. Arrow keys resize by 10px, or 25px with
        Shift.
      </Callout>
    </section>

    <section className="section" id="tbody">
      <h2 className="section-title">Tbody</h2>
      <PropsTable rows={TBODY_PROPS} />
    </section>

    <section className="section" id="tr">
      <h2 className="section-title">Tr</h2>
      <PropsTable rows={TR_PROPS} />
    </section>

    <section className="section" id="td">
      <h2 className="section-title">Td</h2>
      <PropsTable rows={TD_PROPS} />
      <div style={{ height: 14 }} />
      <Callout variant="warn">
        <strong>Do not render placeholders for covered cells.</strong> When a
        cell spans into the next row or column, subsequent cells are positioned
        automatically by skipping covered slots.
      </Callout>
    </section>

    <section className="section" id="svelte">
      <h2 className="section-title">Svelte components</h2>
      <p className="muted" style={{ marginBottom: 14, maxWidth: "68ch" }}>
        The Svelte package exports the same six components. Props and defaults
        match the React tables above except where noted here.
      </p>
      <PropsTable rows={SVELTE_TABLE_PROPS} />
      <div style={{ height: 18 }} />
      <div className="table-wrap">
        <table className="props-table">
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col">Svelte differences</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Thead</td>
              <td>
                <code>style</code> is a string; <code>headerHeight</code> defaults
                to <code>50</code>; extra props forwarded to the root div.
              </td>
            </tr>
            <tr>
              <td>Th</td>
              <td>
                <code>style</code> is a string; registers its column on mount;{" "}
                <code>width</code>, <code>colSpan</code>, <code>minWidth</code>,{" "}
                <code>maxWidth</code> defaults match React.
              </td>
            </tr>
            <tr>
              <td>Tbody</td>
              <td>
                <code>children</code> is a snippet called with{" "}
                <code>(row, index)</code>; <code>rowKey</code> sets row identity;{" "}
                <code>style</code> is a string.
              </td>
            </tr>
            <tr>
              <td>Tr</td>
              <td>
                <code>style</code> is a string; no <code>key</code> needed.
              </td>
            </tr>
            <tr>
              <td>Td</td>
              <td>
                <code>colSpan</code> / <code>rowSpan</code>; <code>style</code> is
                a string.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ height: 14 }} />
      <Callout variant="info">
        <strong>Exports.</strong>{" "}
        <code>simple-virtual-table-svelte</code> exports the six components plus
        the <code>CellSpan</code>, <code>SpanCell</code>, and{" "}
        <code>SpanLayout</code> types. The React package additionally exports{" "}
        <code>CellSpanSource</code>, <code>SpanContextValue</code>,{" "}
        <code>TableProps</code>, <code>TableState</code>, and{" "}
        <code>TableStore</code>.
      </Callout>
    </section>

    <section className="section" id="types">
      <h2 className="section-title">Types</h2>
      <p className="muted" style={{ marginBottom: 14, maxWidth: "68ch" }}>
        Public type definitions. The store type documents the internal state
        shape for advanced typing; the internal selector hooks used by the
        components are not part of the package's public root export.
      </p>
      <CodeBlock code={TYPES_CODE} filename="simple-virtual-table-react" />
      <div style={{ height: 14 }} />
      <CodeBlock code={SPAN_TYPES_CODE} filename="Both packages" />
      <div style={{ height: 14 }} />
      <CodeBlock
        code={`export type {
  CellSpan,
  SpanCell,
  SpanLayout,
} from "simple-virtual-table-svelte";`}
        filename="simple-virtual-table-svelte"
      />
    </section>

    <section className="section">
      <h2 className="section-title">Default styles</h2>
      <p className="muted" style={{ marginBottom: 14, maxWidth: "68ch" }}>
        The components render <code>div</code>s with inline defaults. Override
        any of them with <code>style</code>, or scope descendant CSS through{" "}
        <code>containerClassName</code>.
      </p>
      <div className="table-wrap">
        <table className="props-table">
          <thead>
            <tr>
              <th scope="col">Element</th>
              <th scope="col">Defaults</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Scroll container</td>
              <td>
                <code>height</code> prop, <code>width: fit-content</code>,{" "}
                <code>max-width: 100%</code>, <code>overflow: auto</code>,{" "}
                <code>position: relative</code>, <code>border: 1px solid</code>,{" "}
                <code>border-radius: 4px</code>
              </td>
            </tr>
            <tr>
              <td>Thead</td>
              <td>
                <code>position: sticky; top: 0; z-index: 10</code>,{" "}
                <code>background: #f5f5f5</code>,{" "}
                <code>border-bottom: 2px solid #ddd</code>
              </td>
            </tr>
            <tr>
              <td>Th</td>
              <td>
                <code>padding: 8px 16px</code>, <code>font-size: 14px</code>,{" "}
                <code>font-weight: 600</code>, right border except last column,{" "}
                <code>user-select: none</code>
              </td>
            </tr>
            <tr>
              <td>Tr</td>
              <td>
                <code>position: absolute</code>, <code>left: 0; right: 0</code>,{" "}
                <code>top: rowIndex * rowHeight</code>, zebra backgrounds{" "}
                <code>#ffffff</code> / <code>#fafafa</code>,{" "}
                <code>border-bottom: 1px solid #e0e0e0</code>
              </td>
            </tr>
            <tr>
              <td>Td</td>
              <td>
                width from column prefix sums, <code>padding: 8px 16px</code>,{" "}
                <code>font-size: 14px</code>, single-line ellipsis, right border
                except last column, <code>height: rowHeight * rowSpan</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </>
);

export default Api;
