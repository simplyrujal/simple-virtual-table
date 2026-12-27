import { Callout } from "../components/callout";
import { CodeBlock, InstallCommand } from "../components/code-block";
import { PageHeader } from "../components/page-header";
import { PEER_SVELTE } from "../config";

const QUICKSTART = `<script lang="ts">
  import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-svelte";

  interface User {
    id: number;
    name: string;
    email: string;
  }

  const users: User[] = Array.from({ length: 10_000 }, (_, i) => ({
    id: i + 1,
    name: "User " + (i + 1),
    email: "user" + (i + 1) + "@example.com",
  }));
</script>

<Table height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200}>Name</Th>
    <Th width={280}>Email</Th>
  </Thead>
  <Tbody data={users} rowKey={(user) => user.id}>
    {#snippet children(user)}
      <Tr>
        <Td>{user.id}</Td>
        <Td>{user.name}</Td>
        <Td>{user.email}</Td>
      </Tr>
    {/snippet}
  </Tbody>
</Table>`;

const SPANNING = `<script lang="ts">
  import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-svelte";

  const rows = [
    { id: 1, cells: [{ text: "#101" }, { text: "Category A", rowSpan: 2 }, { text: "Item 1.1" }] },
    { id: 2, cells: [{ text: "#102" }, { text: "Item 1.2" }] },
  ];
</script>

<Table rowHeight={56} height={420}>
  <Thead>
    <Th width={90}>ID</Th>
    <Th width={300} colSpan={2}>Details</Th>
  </Thead>
  <Tbody data={rows} rowKey={(row) => row.id}>
    {#snippet children(row)}
      <Tr>
        {#each row.cells as cell, index (index)}
          <Td rowSpan={cell.rowSpan} colSpan={cell.colSpan}>{cell.text}</Td>
        </Tr>
      {/each}
    {/snippet}
  </Tbody>
</Table>`;

const STYLES = `<Table
  height={400}
  containerClassName="my-table"
  containerStyle={{ "background-color": "#0e1017", color: "#2a2f3c" }}
>
  <Thead style="background-color: #161922; color: #e6e8f0; border-bottom: 1px solid #2a2f3c;">
    <Th width={120} style="border-right-color: #2a2f3c;">ID</Th>
    <Th width={220} style="border-right-color: #2a2f3c;">Name</Th>
  </Thead>
  <Tbody data={rows} rowKey={(row) => row.id}>
    {#snippet children(row)}
      <Tr style="background-color: #12151e; border-bottom: 1px solid #1d212b;">
        <Td style="color: #b6bccd; border-right-color: #222736;">{row.id}</Td>
        <Td style="color: #b6bccd;">{row.name}</Td>
      </Tr>
    {/snippet}
  </Tbody>
</Table>`;

const TYPES = `import type { CellSpan, SpanCell, SpanLayout } from "simple-virtual-table-svelte";`;

const Svelte = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Svelte 5"
      lead="The Svelte package shares the same components, props, virtualization math, and spanning rules as React. It is built on Svelte 5 runes — $props, $state, and $derived — with no stores and no effect-driven layout passes."
    />

    <div className="prose">
      <h2>Install</h2>
      <InstallCommand command="npm install simple-virtual-table-svelte" />
      <p>
        Peer dependency: <code>svelte</code> <code>{PEER_SVELTE}</code>. Works in
        any Vite + Svelte 5 project; no plugin or CSS import is required.
      </p>

      <h2>Quick start</h2>
      <CodeBlock code={QUICKSTART} filename="App.svelte" />

      <Callout variant="info">
        <strong>
          <code>Tbody</code> takes a <code>children</code> snippet.
        </strong>{" "}
        With <code>data</code>, the snippet is called once per visible row as{" "}
        <code>(row, index)</code>. Add <code>rowKey</code> so rows keep their
        identity when you sort or filter.
      </Callout>

      <h2>Spanning</h2>
      <CodeBlock code={SPANNING} filename="Spanning.svelte" />

      <h2>Tables from a schema</h2>
      <p>
        <code>STable</code> works the same as in React, with snippets for custom
        cells and for the panel of an expandable row. See{" "}
        <a href="#/schema">Tables from a schema</a> for a Svelte example.
      </p>

      <h2>Styling</h2>
      <p>
        Svelte components accept <code>style</code> as a string, not an object.{" "}
        <code>Table</code> accepts <code>containerStyle</code> as a{" "}
        <code>Record&lt;string, string | number&gt;</code> which is serialised
        into the scroll container's inline style. <code>Tbody</code>,{" "}
        <code>Thead</code>, <code>Th</code>, <code>Tr</code>, and <code>Td</code>{" "}
        forward extra attributes/props to their root <code>div</code>;{" "}
        <code>Table</code> itself accepts only its documented props.
      </p>
      <CodeBlock code={STYLES} filename="Styled.svelte" />

      <h2>Types</h2>
      <CodeBlock code={TYPES} filename="types.ts" />

      <h2>React vs Svelte at a glance</h2>
    </div>

    <div className="table-wrap section" style={{ marginTop: 14 }}>
      <table className="props-table">
        <thead>
          <tr>
            <th scope="col">Aspect</th>
            <th scope="col">React</th>
            <th scope="col">Svelte 5</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rows</td>
            <td><code>data</code> plus a function <code>(row, index) =&gt; …</code></td>
            <td><code>data</code> plus <code>{`{#snippet children(row, index)}`}</code></td>
          </tr>
          <tr>
            <td>Props</td>
            <td><code>TableProps</code>, <code>TableState</code>, <code>TableStore</code>, <code>CellSpanSource</code>, span types</td>
            <td><code>CellSpan</code>, <code>SpanCell</code>, <code>SpanLayout</code></td>
          </tr>
          <tr>
            <td><code>style</code></td>
            <td><code>CSSProperties</code> object</td>
            <td>CSS string</td>
          </tr>
          <tr>
            <td><code>containerStyle</code></td>
            <td><code>CSSProperties</code> (width, height, position, overflow excluded)</td>
            <td><code>Record&lt;string, string | number&gt;</code></td>
          </tr>
          <tr>
            <td>Column widths</td>
            <td><code>Th</code> children read by <code>Thead</code> at layout time</td>
            <td><code>Th</code> registers with <code>Thead</code>; later changes apply live</td>
          </tr>
          <tr>
            <td>Reactivity</td>
            <td><code>useSyncExternalStore</code> selectors</td>
            <td><code>$state</code> + <code>$derived</code></td>
          </tr>
          <tr>
            <td>Row identity</td>
            <td><code>key</code> on <code>Tr</code></td>
            <td><code>rowKey</code> on <code>Tbody</code></td>
          </tr>
          <tr>
            <td>Resizable columns</td>
            <td>Supported, including keyboard</td>
            <td>Supported, including keyboard</td>
          </tr>
          <tr>
            <td>SSR</td>
            <td>Renders on the server without browser globals</td>
            <td>Column widths finalise after mount; verify hydration in your SSR setup</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="prose section">
      <h2>Reactivity notes</h2>
      <ul>
        <li>
          <code>Tbody</code> derives <code>startIndex</code> and{" "}
          <code>endIndex</code> with <code>$derived</code>, so scrolling updates
          the window without effects.
        </li>
        <li>
          Keep filtered or sorted data in a <code>$derived</code>{" "}
          (<code>$derived.by</code> for multi-step logic) and pass it as{" "}
          <code>data</code>.
        </li>
        <li>
          Rows are positioned automatically; <code>rowIndex</code> on{" "}
          <code>Tr</code> is only needed when you render the range yourself.
        </li>
        <li>
          <code>Thead</code>'s <code>colIndex</code> is assigned automatically —
          do not pass it to <code>Th</code>.
        </li>
      </ul>

      <h2>In this repository</h2>
      <p>
        The Svelte package exposes <code>lib/index.ts</code> through the{" "}
        <code>svelte</code> export condition, so the demo app consumes source
        directly, including its types.
      </p>
    </div>
  </>
);

export default Svelte;
