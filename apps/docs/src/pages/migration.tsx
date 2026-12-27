import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { PageHeader } from "../components/page-header";

const BEFORE_V1 = `// v1 — rowIndex was injected by Tbody
<Tbody>
  {rows.map((row) => (
    <Tr key={row.id}>
      <Td>{row.name}</Td>
    </Tr>
  ))}
</Tbody>`;

const AFTER_V2 = `// v2.0 — rowIndex is required and rows render through a window function
<Tbody>
  {(startIndex, endIndex) =>
    rows.slice(startIndex, endIndex).map((row, i) => (
      <Tr key={row.id} rowIndex={startIndex + i}>
        <Td>{row.name}</Td>
      </Tr>
    ))
  }
</Tbody>`;

const SVELTE_V2 = `<!-- Svelte 5 uses a children snippet for the window -->
<Tbody>
  {#snippet children(startIndex: number, endIndex: number)}
    {#each rows.slice(startIndex, endIndex) as row, i (row.id)}
      <Tr rowIndex={startIndex + i}>
        <Td>{row.name}</Td>
      </Tr>
    {/each}
  {/snippet}
</Tbody>`;

const REACT_V22 = `// 2.2: pass the list and describe one row
<Table height={600} rowHeight={45}>
  <Thead>{/* ... */}</Thead>
  <Tbody data={rows}>
    {(row) => (
      <Tr key={row.id}>
        <Td>{row.name}</Td>
      </Tr>
    )}
  </Tbody>
</Table>`;

const SVELTE_V22 = `<Table height={600} rowHeight={45}>
  <Thead><!-- ... --></Thead>
  <Tbody data={rows} rowKey={(row) => row.id}>
    {#snippet children(row)}
      <Tr>
        <Td>{row.name}</Td>
      </Tr>
    {/snippet}
  </Tbody>
</Table>`;

const Migration = () => (
  <>
    <PageHeader
      eyebrow="Reference"
      title="Migrating to v2"
      lead="Version 2.0 made row positioning explicit so rows can be memoized, added SSR support, and changed a few defaults. Version 2.1 added resizable columns, version 2.2 made rowIndex and totalData optional, version 2.3 added schema tables, and version 2.4 lets expanded rows load their own data. Here is everything you need to update."
    />

    <div className="prose">
      <h2>Version history</h2>
      <ul>
        <li>
          <strong>2.4.0</strong> — expandable rows in <code>STable</code> slide
          open and can load their data by row id with <code>detail.load</code>.
          Panels now fit the visible width when the table scrolls sideways, and
          the label of a merged cell starts on its first row. Numbers in{" "}
          <code>STable</code> are now left-aligned; set{" "}
          <code>align: "right"</code> on a column to keep the old look.
        </li>
        <li>
          <strong>2.3.0</strong> — <code>STable</code> builds a table from a
          JSON Schema, with sorting, merged cells, custom cells and expandable
          rows. <code>Table</code> gains <code>fullWidth</code> and{" "}
          <code>extraHeights</code>. Nothing changes for existing tables. See{" "}
          <a href="#/schema">Tables from a schema</a>.
        </li>
        <li>
          <strong>2.2.0</strong> — <code>Tbody</code> accepts{" "}
          <code>data</code>, so <code>totalData</code>, slicing, and{" "}
          <code>rowIndex</code> are no longer needed. <code>rowSpan</code> and{" "}
          <code>colSpan</code> work directly on <code>Td</code>. Existing code
          keeps working.
        </li>
        <li>
          <strong>2.1.1</strong> — toolchain and dev-dependency updates; no API
          changes.
        </li>
        <li>
          <strong>2.1.0</strong> — resizable columns (<code>resizable</code>,{" "}
          <code>minWidth</code>, <code>maxWidth</code>, pointer + keyboard
          handles).
        </li>
        <li>
          <strong>2.0.0</strong> — <code>Tr</code> requires{" "}
          <code>rowIndex</code>; <code>Tbody</code> supports a render function;{" "}
          <code>offsetHeight</code> removed; default <code>height</code>{" "}
          changed; SSR support.
        </li>
      </ul>

      <h2>Upgrading to 2.2</h2>
      <p>
        Nothing breaks: the v2.0 style shown further down keeps working. To
        simplify your code, pass your list to <code>Tbody</code> as{" "}
        <code>data</code> and remove <code>totalData</code>, the{" "}
        <code>slice</code>, and <code>rowIndex</code>.
      </p>
      <CodeBlock code={REACT_V22} filename="2.2 · React" />
      <CodeBlock code={SVELTE_V22} filename="2.2 · Svelte" />
      <ul>
        <li>
          Set <code>rowSpan</code> and <code>colSpan</code> directly on{" "}
          <code>Td</code>; most tables no longer need <code>getCellSpan</code>.
        </li>
        <li>
          Svelte components now ship real types, so <code>svelte-check</code>{" "}
          may report prop mistakes it could not see before.
        </li>
        <li>
          In Svelte, <code>style</code> now overrides the built-in styles, as it
          already did in React. In both packages, <code>containerStyle</code>{" "}
          can now change the container's border and radius.
        </li>
      </ul>

      <h2>Breaking changes in 2.0</h2>
    </div>

    <div className="table-wrap section" style={{ marginTop: 14 }}>
      <table className="props-table">
        <thead>
          <tr>
            <th scope="col">Change</th>
            <th scope="col">What to do</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Tr requires rowIndex</td>
            <td>
              Pass <code>rowIndex=&#123;startIndex + i&#125;</code> from your{" "}
              <code>Tbody</code> render function or snippet. It is no longer
              injected with <code>React.cloneElement</code>.
            </td>
          </tr>
          <tr>
            <td>Tbody accepts a render function</td>
            <td>
              Replace <code>{"{rows.map(...)}"}</code> with{" "}
              <code>{"{(startIndex, endIndex) => rows.slice(startIndex, endIndex).map(...)}"}</code>{" "}
              in React, or a <code>children</code> snippet in Svelte.
            </td>
          </tr>
          <tr>
            <td>Tbody offsetHeight prop removed</td>
            <td>
              Delete it — it never had an effect.
            </td>
          </tr>
          <tr>
            <td>Default height 200 → 400</td>
            <td>
              Pass <code>height</code> explicitly if you relied on the old
              default.
            </td>
          </tr>
          <tr>
            <td>SSR now works</td>
            <td>No action needed; components render on the server.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="prose section">
      <h2>Before and after</h2>
      <CodeBlock code={BEFORE_V1} filename="v1" />
      <CodeBlock code={AFTER_V2} filename="v2 · React" />
      <CodeBlock code={SVELTE_V2} filename="v2 · Svelte" />

      <Callout variant="tip">
        <strong>Why the breaking change?</strong> Passing <code>rowIndex</code>{" "}
        explicitly lets rows be memoized and placed deterministically. Cloning
        elements in <code>Tbody</code> defeated memoization and made row
        identity depend on render order.
      </Callout>

      <h2>Adopting 2.1 features</h2>
      <p>
        Resizable columns are opt-in and require no migration. Add{" "}
        <code>resizable</code> to <code>Table</code> and optionally bound each
        column with <code>minWidth</code> / <code>maxWidth</code> on{" "}
        <code>Th</code>.
      </p>
      <CodeBlock
        filename="Resizable"
        code={`<Table totalData={rows.length} height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
  </Thead>
  <Tbody>{/* ... */}</Tbody>
</Table>`}
      />

      <h2>Compatibility</h2>
      <ul>
        <li>
          <code>simple-virtual-table-react</code> — peer{" "}
          <code>react ^19.3.1</code>
        </li>
        <li>
          <code>simple-virtual-table-svelte</code> — peer{" "}
          <code>svelte ^5.57.3</code>
        </li>
        <li>
          Build tooling — Node.js <code>20.19+</code>; packages ship prebuilt
          ESM, CJS, and type declarations.
        </li>
      </ul>

      <h2>Checklist for the 2.0 style</h2>
      <p>
        Coming from 1.x? You can skip this and move straight to the 2.2 style
        above.
      </p>
      <ul className="check-list">
        <li>
          Add <code>rowIndex=&#123;startIndex + i&#125;</code> to every{" "}
          <code>Tr</code>.
        </li>
        <li>
          Move <code>rows.map</code> inside <code>Tbody</code>'s render
          function or <code>children</code> snippet.
        </li>
        <li>
          Remove <code>offsetHeight</code> from <code>Tbody</code>.
        </li>
        <li>
          Pass <code>height</code> explicitly if you depended on the old 200px
          default.
        </li>
        <li>
          Replace index keys with stable row ids.
        </li>
      </ul>
    </div>
  </>
);

export default Migration;
