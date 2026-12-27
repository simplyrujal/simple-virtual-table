import { Callout } from "../components/callout";
import { CodeBlock, InstallCommand } from "../components/code-block";
import { CodeTabs } from "../components/code-tabs";
import { PageHeader } from "../components/page-header";
import { PEER_REACT, PEER_SVELTE } from "../config";

const QUICKSTART_REACT = `import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-react";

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

export default function App() {
  return (
    <Table height={600} rowHeight={45}>
      <Thead>
        <Th width={100}>ID</Th>
        <Th width={200}>Name</Th>
        <Th width={280}>Email</Th>
      </Thead>
      <Tbody data={users}>
        {(user) => (
          <Tr key={user.id}>
            <Td>{user.id}</Td>
            <Td>{user.name}</Td>
            <Td>{user.email}</Td>
          </Tr>
        )}
      </Tbody>
    </Table>
  );
}`;

const QUICKSTART_SVELTE = `<script lang="ts">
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

<Table height={600} rowHeight={45}>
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

const TYPES = `import type {
  CellSpan,
  CellSpanSource,
  SpanCell,
  SpanLayout,
  TableProps,
  TableState,
} from "simple-virtual-table-react";

const span: CellSpanSource = { rowSpan: 2, colSpan: 1 };`;

const SVELTE_TYPES = `import type {
  CellSpan,
  SpanCell,
  SpanLayout,
} from "simple-virtual-table-svelte";`;

const GettingStarted = () => (
  <>
    <PageHeader
      eyebrow="Overview"
      title="Getting started"
      lead="Install the package for your framework, render a window of rows, and let Simple Virtual Table handle the rest. No CSS import or build plugin required."
    />

    <div className="prose">
      <h2>Requirements</h2>
      <ul>
        <li>
          <strong>Node.js 20.19+</strong> (only needed for your build tooling —
          the packages ship prebuilt ESM/CJS and types).
        </li>
        <li>
          <strong>React</strong> <code>{PEER_REACT}</code> (plus{" "}
          <code>react-dom</code>) for <code>simple-virtual-table-react</code>.
        </li>
        <li>
          <strong>Svelte</strong> <code>{PEER_SVELTE}</code> for{" "}
          <code>simple-virtual-table-svelte</code> (Svelte 5 runes).
        </li>
      </ul>

      <h2>Install</h2>
      <div className="grid grid-2">
        <div>
          <p style={{ marginBottom: 8, fontWeight: 600, color: "var(--text)" }}>React</p>
          <InstallCommand command="npm install simple-virtual-table-react" />
        </div>
        <div>
          <p style={{ marginBottom: 8, fontWeight: 600, color: "var(--text)" }}>Svelte 5</p>
          <InstallCommand command="npm install simple-virtual-table-svelte" />
        </div>
      </div>
      <p>
        Using pnpm or yarn? <code>pnpm add simple-virtual-table-react</code> or{" "}
        <code>yarn add simple-virtual-table-svelte</code> work the same way.
      </p>

      <h2>Quick start</h2>
      <p>
        Render a <code>Table</code> with a sticky <code>Thead</code> and a{" "}
        <code>Tbody</code>. Give <code>Tbody</code> your list and describe one
        row; only the visible rows are rendered.
      </p>
      <CodeTabs
        tabs={[
          { label: "React", code: QUICKSTART_REACT, filename: "App.tsx" },
          { label: "Svelte", code: QUICKSTART_SVELTE, filename: "App.svelte" },
        ]}
      />

      <Callout variant="tip">
        <strong>Give rows a stable key.</strong> Use <code>key</code> on{" "}
        <code>Tr</code> in React, or <code>rowKey</code> on <code>Tbody</code> in
        Svelte, so rows keep their state when you sort or filter. The row index
        is available as an optional second argument.
      </Callout>

      <h2>How the pieces fit</h2>
      <ul>
        <li>
          <code>Table</code> owns the scroll container and virtualization state.
        </li>
        <li>
          <code>Thead</code> sticks to the top and registers column widths from
          its <code>Th</code> children.
        </li>
        <li>
          <code>Tbody</code> takes your <code>data</code> and renders only the
          visible rows.
        </li>
        <li>
          <code>Tr</code> is positioned automatically from its place in{" "}
          <code>data</code>.
        </li>
        <li>
          <code>Td</code> reads its column width from the header and can span
          columns and rows.
        </li>
      </ul>

      <h2>TypeScript</h2>
      <p>
        Definitions ship with both packages — no <code>@types</code> package to
        install. React exports component prop types plus span and store types;
        Svelte exports the span types.
      </p>
      <CodeTabs
        tabs={[
          { label: "React types", code: TYPES, filename: "types.ts" },
          { label: "Svelte types", code: SVELTE_TYPES, filename: "types.ts" },
        ]}
      />

      <h2>Working in this repository</h2>
      <p>
        The project is a pnpm workspace. Libraries live in{" "}
        <code>packages/*</code> and demo/documentation apps in{" "}
        <code>apps/*</code>.
      </p>
      <CodeBlock
        filename="terminal"
        code={`pnpm install            # install workspace dependencies
pnpm start:react        # React demo at localhost:5173
pnpm start:svelte       # Svelte demo
pnpm start:docs         # this documentation site
pnpm build:docs         # build the docs site
pnpm build:packages     # build both libraries
pnpm build              # packages + apps + docs`}
      />
      <Callout variant="info">
        <strong>Order matters for local dev.</strong> The React package resolves
        to <code>packages/react-virtual/dist</code>, so run{" "}
        <code>pnpm build:react</code> after changing the library (or use{" "}
        <code>pnpm --filter simple-virtual-table-react build:watch</code>).
        Svelte resolves to source, for both code and types.
      </Callout>

      <h2>Next steps</h2>
      <ul>
        <li>
          Build a whole table from a JSON Schema in{" "}
          <a href="#/schema">Tables from a schema</a>.
        </li>
        <li>
          Understand the window math in <a href="#/virtualization">Virtualization</a>.
        </li>
        <li>
          Merge cells with <code>colSpan</code> / <code>rowSpan</code> in{" "}
          <a href="#/spanning">Row &amp; column span</a>.
        </li>
        <li>
          Let users drag column edges in <a href="#/resizable">Resizable columns</a>.
        </li>
        <li>
          Every prop is explained in <a href="#/api">Table props</a> and{" "}
          <a href="#/stable">STable props</a>.
        </li>
      </ul>
    </div>
  </>
);

export default GettingStarted;
