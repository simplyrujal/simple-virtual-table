import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { PageHeader } from "../components/page-header";

const LONG_SPAN = `// Tallest rowSpan is 12, so keep at least 12 extra rows mounted
<Table rowHeight={48} height={480} overscan={12}>`;

const ARIA = `<Table height={480} rowHeight={44}>
  <Thead role="rowgroup">
    <Th role="columnheader" width={100}>ID</Th>
    <Th role="columnheader" width={200}>Name</Th>
  </Thead>
  <Tbody role="rowgroup" data={rows}>
    {(row) => (
      <Tr key={row.id} role="row">
        <Td role="cell">{row.id}</Td>
        <Td role="cell">{row.name}</Td>
      </Tr>
    )}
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
        Tall <code>rowSpan</code> values need more <code>overscan</code>
      </h2>
      <p>
        A row that owns a <code>rowSpan</code> stays mounted while its span is on
        screen. But if a user jumps into the middle of a span taller than{" "}
        <code>overscan</code>, that row has not been rendered yet and the covered
        rows line up incorrectly until it is. Set <code>overscan</code> to at
        least your tallest span. Spans from <code>getCellSpan</code> are clamped
        to the rendered window instead. During server rendering, row spans set on{" "}
        <code>Td</code> are laid out after hydration.
      </p>
      <CodeBlock code={LONG_SPAN} filename="Handling long spans" />

      <h2>Fixed row height only</h2>
      <p>
        Virtualization positions rows at their index times <code>rowHeight</code>.{" "}
        <code>rowHeight</code> must be a constant that matches the rendered
        height of each row (including the tallest spanned cell). Variable-height
        rows, auto-growing text areas, and expandable rows are not supported.
        Clamp content with the built-in single-line ellipsis, or open a detail
        panel next to the table.
      </p>

      <h2>No built-in sorting, filtering, selection, or editing</h2>
      <p>
        The table renders the list you give it. Sort, filter, search, and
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
        <code>style</code>. <code>containerStyle</code> also overrides
        the container's default border and radius.
      </p>

      <h2>Svelte server-side rendering</h2>
      <p>
        In Svelte, <code>Thead</code> reads column widths from its{" "}
        <code>Th</code> children on mount. Server-rendered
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
