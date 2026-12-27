import { PropDocs } from "../components/prop-docs";
import { jumpTo } from "../lib/jump-to";
import { TABLE_PROPS, TBODY_PROPS, TD_PROPS, THEAD_PROPS, TH_PROPS, TR_PROPS } from "../reference/table";
import { CodeBlock } from "../components/code-block";
import { Callout } from "../components/callout";
import { PageHeader } from "../components/page-header";

const JUMPS = [
  { id: "table", label: "Table" },
  { id: "thead", label: "Thead" },
  { id: "th", label: "Th" },
  { id: "tbody", label: "Tbody" },
  { id: "tr", label: "Tr" },
  { id: "td", label: "Td" },
  { id: "types", label: "Types" },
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

const Api = () => (
  <>
    <PageHeader
      eyebrow="Reference"
      title="Table props"
      lead="Every prop of the table components, with its type, default, behaviour and an example. Props are the same in React and Svelte unless both types are shown."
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
        <code>Td</code> outside <code>Tr</code> throws a descriptive error. For
        tables built from a schema, see <a href="#/stable">STable props</a>.
      </Callout>
    </div>

    <PropDocs id="table" title="Table" intro="The scrolling container. It holds the settings that the other components share." props={TABLE_PROPS} />
    <PropDocs id="thead" title="Thead" intro="The header row, which stays visible while the rows scroll." props={THEAD_PROPS} />
    <PropDocs id="th" title="Th" intro="One header cell. It sets the width of its column." props={TH_PROPS} />
    <PropDocs id="tbody" title="Tbody" intro="Renders the visible rows." props={TBODY_PROPS} />
    <PropDocs id="tr" title="Tr" intro="One row." props={TR_PROPS} />
    <PropDocs id="td" title="Td" intro="One cell." props={TD_PROPS} />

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
      <p className="muted">
        The types for <code>STable</code>, such as <code>TableSchema</code>,{" "}
        <code>UiSchema</code>, <code>RowDetail</code> and <code>CellProps</code>,
        are exported from both packages.
      </p>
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
                <code>top</code> from the row's position, zebra backgrounds{" "}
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
