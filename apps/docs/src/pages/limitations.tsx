import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { PageHeader } from "../components/page-header";

const LONG_SPAN = `// A rowSpan that is taller than the visible window is truncated.
// Keep spans small relative to the window, or raise overscan.
<Table totalData={rows.length} rowHeight={48} height={480} overscan={12}>

// To disable clamping entirely for a grouped layout, make the whole
// dataset the window (no scrolling; height >= totalData * rowHeight):
const totalHeight = rows.length * 48;
<Table totalData={rows.length} rowHeight={48} height={totalHeight} getCellSpan={resolver}>`;

const ARIA = `<Table totalData={rows.length} height={480} rowHeight={44}>
  <Thead role="rowgroup">
    <Th role="columnheader" width={100}>ID</Th>
    <Th role="columnheader" width={200}>Name</Th>
  </Thead>
  <Tbody role="rowgroup">
    {(startIndex, endIndex) =>
      rows.slice(startIndex, endIndex).map((row, i) => (
        <Tr key={row.id} rowIndex={startIndex + i} role="row">
          <Td role="cell">{row.id}</Td>
          <Td role="cell">{row.name}</Td>
        </Tr>
      ))
    }
  </Tbody>
</Table>`;

const Limitations = () => (
  <>
    <PageHeader
      eyebrow="Reference"
      title="Limitations"
      lead="Simple Virtual Table optimises for constant-time rendering of large datasets. A few features are intentionally out of scope — knowing them up front avoids surprises."
    />

    <div className="prose">
      <h2>
        <code>rowSpan</code> is clamped to the rendered window
      </h2>
      <p>
        Span layout is resolved only for the rows currently in the window
        (plus overscan). If a cell declares <code>rowSpan=&#123;10&#125;</code>{" "}
        but only 6 of those rows are mounted, it renders as a 6-row span.
        Clamping is deliberate: a span crossing the viewport edge would require
        measuring unmounted rows, which costs an extra layout pass and breaks
        the constant-time guarantee.
      </p>
      <ul>
        <li>
          <strong>Keep spans small</strong> (2–5 rows) relative to the window.
          The default <code>overscan=5</code> handles this comfortably.
        </li>
        <li>
          <strong>Increase <code>overscan</code></strong> so the rendered window
          comfortably exceeds your largest span.
        </li>
        <li>
          <strong>Disable virtualization for grouped layouts</strong> by setting{" "}
          <code>height</code> to at least <code>totalData * rowHeight</code>.
          Every row becomes part of the window, so spans never clamp. Use this
          only for small, grouped datasets.
        </li>
      </ul>
      <CodeBlock code={LONG_SPAN} filename="Handling long spans" />

      <h2>Fixed row height only</h2>
      <p>
        Virtualization positions rows at <code>rowIndex * rowHeight</code>.{" "}
        <code>rowHeight</code> must be a constant that matches the rendered
        height of each row (including the tallest spanned cell). Variable-height
        rows, auto-growing text areas, and expandable rows are not supported.
        Clamp content with the built-in single-line ellipsis, or open a detail
        panel next to the table.
      </p>

      <h2>No built-in sorting, filtering, selection, or editing</h2>
      <p>
        The table renders whatever window you return. Sort, filter, search, and
        selection state belong in your own data layer — see{" "}
        <a href="#/examples">Recipes &amp; examples</a> for a full
        sorting/filtering implementation. This keeps the component unopinionated
        and avoids hidden work during scroll.
      </p>

      <h2>No built-in frozen columns or grouping</h2>
      <p>
        The header is sticky, but pinning columns, master/detail rows, and tree
        groups are not provided. You can approximate grouping with{" "}
        <code>rowSpan</code> / <code>colSpan</code> and style overrides, keeping
        spans within the window as described above.
      </p>

      <h2>Div-based markup and accessibility</h2>
      <p>
        Components render <code>div</code>s for layout, so semantic table roles
        are not applied automatically. Add ARIA roles yourself when the table is
        a primary content structure:
      </p>
      <CodeBlock code={ARIA} filename="ARIA roles" />

      <h2>Horizontal scrolling and explicit widths</h2>
      <p>
        The scroll container is <code>width: fit-content; max-width: 100%</code>{" "}
        and scrolls horizontally when the total column width exceeds it. Column
        widths come from <code>Th width</code> (default <code>100</code>) or
        from user resizing; give every column an explicit{" "}
        <code>width</code> when your layout matters.
      </p>

      <h2>Styling defaults</h2>
      <p>
        Defaults are inline styles (light backgrounds, <code>#e0e0e0</code>{" "}
        borders, 14px text). Override them per component with{" "}
        <code>style</code>. Note that <code>Table</code>'s scroll container
        applies <code>border: 1px solid</code> and{" "}
        <code>border-radius: 4px</code> after <code>containerStyle</code>, so to
        change those two use a wrapper element or a{" "}
        <code>containerClassName</code> rule with <code>!important</code>.
      </p>

      <h2>Svelte server-side rendering</h2>
      <p>
        In Svelte, <code>Th</code> registers its width on mount and{" "}
        <code>Thead</code> commits column widths on mount. Server-rendered
        markup therefore starts with fallback widths and settles after
        hydration. Test your SSR setup if pixel-stable first paint matters; the
        React package renders its declared widths during SSR.
      </p>

      <h2>Browser support</h2>
      <ul>
        <li>
          Modern evergreen browsers with Pointer Events (Chrome, Edge, Firefox,
          Safari).
        </li>
        <li>
          React 19.3.1+ or Svelte 5.57.3+ — no polyfills are included.
        </li>
      </ul>

      <Callout variant="info">
        <strong>Missing something?</strong> Open an issue on{" "}
        <a
          href="https://github.com/simplyrujal/simple-virtual-table/issues"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>{" "}
        with the use case and dataset size.
      </Callout>
    </div>
  </>
);

export default Limitations;
