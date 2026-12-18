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
    <Table totalData={users.length} height={600} rowHeight={45}>
      <Thead>
        <Th width={100}>ID</Th>
        <Th width={200}>Name</Th>
        <Th width={280}>Email</Th>
      </Thead>
      <Tbody>
        {(startIndex, endIndex) =>
          users.slice(startIndex, endIndex).map((user, i) => (
            <Tr key={user.id} rowIndex={startIndex + i}>
              <Td>{user.id}</Td>
              <Td>{user.name}</Td>
              <Td>{user.email}</Td>
            </Tr>
          ))
        }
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

<Table totalData={users.length} height={600} rowHeight={45}>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200}>Name</Th>
    <Th width={280}>Email</Th>
  </Thead>
  <Tbody>
    {#snippet children(startIndex: number, endIndex: number)}
      {#each users.slice(startIndex, endIndex) as user, i (user.id)}
        <Tr rowIndex={startIndex + i}>
          <Td>{user.id}</Td>
          <Td>{user.name}</Td>
          <Td>{user.email}</Td>
        </Tr>
      {/each}
    {/snippet}
  </Tbody>
</Table>`;

const AVOID = `// ❌ Creates all 10,000 elements and throws most away
<Tbody>
  {users.map((user, i) => (
    <Tr key={user.id} rowIndex={i}>
      <Td>{user.name}</Td>
    </Tr>
  ))}
</Tbody>

// ✅ Creates only the rows in the visible window
<Tbody>
  {(startIndex, endIndex) =>
    users.slice(startIndex, endIndex).map((user, i) => (
      <Tr key={user.id} rowIndex={startIndex + i}>
        <Td>{user.name}</Td>
      </Tr>
    ))
  }
</Tbody>`;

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
        <code>Tbody</code>. The body receives the visible row range and you
        return only those rows.
      </p>
      <CodeTabs
        tabs={[
          { label: "React", code: QUICKSTART_REACT, filename: "App.tsx" },
          { label: "Svelte", code: QUICKSTART_SVELTE, filename: "App.svelte" },
        ]}
      />

      <Callout variant="warn">
        <strong>Render a window, not the whole dataset.</strong>{" "}
        <code>Tbody</code> takes a render function (React) or a{" "}
        <code>children</code> snippet (Svelte) that receives{" "}
        <code>(startIndex, endIndex)</code>. Slice your array to that range. If
        you map over all 10,000 rows, you create 10,000 elements and throw most
        of them away — that defeats virtualization.
      </Callout>

      <CodeBlock code={AVOID} filename="Tbody usage" />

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
          <code>Tbody</code> sizes itself to <code>totalData * rowHeight</code>{" "}
          and passes the visible range to its children.
        </li>
        <li>
          <code>Tr</code> is absolutely positioned at{" "}
          <code>rowIndex * rowHeight</code>, so you must pass the absolute{" "}
          <code>rowIndex</code> (<code>startIndex + i</code>).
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
        Svelte resolves to source for the demo, but its types come from{" "}
        <code>dist</code>, so rebuild after changing public types.
      </Callout>

      <h2>Next steps</h2>
      <ul>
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
          See full prop tables in the <a href="#/api">API reference</a>.
        </li>
      </ul>
    </div>
  </>
);

export default GettingStarted;
