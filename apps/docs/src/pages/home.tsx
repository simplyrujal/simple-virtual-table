import { useMemo } from "react";
import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "simple-virtual-table-react";
import { CodeTabs } from "../components/code-tabs";
import { InstallCommand } from "../components/code-block";
import { DemoFrame, Preview } from "../components/demo-frame";
import { StatusBadge } from "../components/status-badge";
import { href } from "../lib/router";
import { makeUsers } from "../lib/demo-data";
import { NPM_REACT, NPM_SVELTE } from "../config";
import {
  ArrowRightIcon,
  BoltIcon,
  GridIcon,
  LayersIcon,
  PackageIcon,
  ResizeIcon,
  ShieldIcon,
  TableIcon,
} from "../components/icons";

const REACT_QUICKSTART = `import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-react";

const users = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  name: "User " + (i + 1),
  email: "user" + (i + 1) + "@example.com",
}));

export default function App() {
  return (
    <Table height={480} rowHeight={44} resizable>
      <Thead>
        <Th width={90}>ID</Th>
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

const SVELTE_QUICKSTART = `<script lang="ts">
  import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-svelte";

  const users = Array.from({ length: 10_000 }, (_, i) => ({
    id: i + 1,
    name: "User " + (i + 1),
    email: "user" + (i + 1) + "@example.com",
  }));
</script>

<Table height={480} rowHeight={44} resizable>
  <Thead>
    <Th width={90}>ID</Th>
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

const FEATURES = [
  {
    icon: LayersIcon,
    title: "Tables from a schema",
    body: "Give STable a JSON Schema and your rows. Columns, formatting and sorting are set up for you, like react-jsonschema-form but for tables.",
  },
  {
    icon: PackageIcon,
    title: "Custom cells & actions",
    body: "Name a cell in the schema and supply it in code. Add action buttons, badges, links or anything else to any column.",
  },
  {
    icon: ArrowRightIcon,
    title: "Expandable rows",
    body: "Slide open a panel below any row, with a nested table or your own content. Load its data from an API by row id.",
  },
  {
    icon: BoltIcon,
    title: "Row virtualization",
    body: "Only the rows in the viewport plus a small overscan buffer are mounted. A constant number of DOM nodes whether the dataset has 100 rows or 1,000,000.",
  },
  {
    icon: GridIcon,
    title: "Row & column spanning",
    body: "Put colSpan or rowSpan on a cell, just like HTML. Covered cells are skipped automatically.",
  },
  {
    icon: ResizeIcon,
    title: "Resizable columns",
    body: "Drag column edges in the header, or focus a handle and use the arrow keys. Widths clamp to minWidth / maxWidth and update header and body together.",
  },
  {
    icon: LayersIcon,
    title: "Granular updates",
    body: "React uses per-field useSyncExternalStore selectors; Svelte uses $derived state. Scrolling never re-renders headers or unrelated siblings.",
  },
  {
    icon: PackageIcon,
    title: "Zero runtime dependencies",
    body: "react or svelte is the only peer dependency. No style libraries, no utility packages, no hidden transitive deps.",
  },
  {
    icon: ShieldIcon,
    title: "Typed & SSR-safe",
    body: "Written in strict TypeScript with bundled declarations. React components render on the server without touching browser globals.",
  },
];

const STEPS = [
  {
    title: "Table tracks scroll",
    body: "It reads scrollTop and computes the visible row range from height, rowHeight and overscan.",
  },
  {
    title: "Tbody renders the visible rows",
    body: "You pass your list as data and describe one row. Tbody calls it only for rows in range.",
  },
  {
    title: "Rows are positioned absolutely",
    body: "Each row is placed by its index inside a body as tall as the full dataset, so the scrollbar behaves naturally.",
  },
  {
    title: "Spans resolve once per window",
    body: "A layout is built for the visible slice and cells are placed deterministically — no measuring unmounted rows.",
  },
];

const HomeDemo = () => {
  const users = useMemo(() => makeUsers(10_000), []);

  return (
    <DemoFrame title="10,000 rows" description="Scroll, then drag a column edge to resize">
      <Preview>
        <Table height={330} rowHeight={44} resizable>
          <Thead>
            <Th width={80}>ID</Th>
            <Th width={190}>Name</Th>
            <Th width={260}>Email</Th>
            <Th width={80}>Age</Th>
            <Th width={120}>Status</Th>
          </Thead>
          <Tbody data={users}>
            {(user) => (
              <Tr key={user.id}>
                <Td>{user.id}</Td>
                <Td>{user.name}</Td>
                <Td>{user.email}</Td>
                <Td>{user.age}</Td>
                <Td>
                  <StatusBadge status={user.status} />
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
        <p className="preview-hint">
          <TableIcon width={14} height={14} />
          About 13 rows are mounted at any moment — the other ~9,987 never enter
          the DOM.
        </p>
      </Preview>
    </DemoFrame>
  );
};

const Home = () => (
  <>
    <section className="hero">
      <span className="badge">
        <BoltIcon width={13} height={13} />
        React 19 &amp; Svelte 5 · v2.4.0
      </span>
      <h1>
        Virtual tables that stay{" "}
        <span className="gradient-text">fast at 100,000 rows.</span>
      </h1>
      <p className="lead">
        A declarative table component for React and Svelte with row
        virtualization, row &amp; column spanning, and resizable columns. Only
        the visible window is rendered — every row is still right where you
        expect it.
      </p>

      <div className="hero-actions">
        <a className="btn btn-primary" href={href("/getting-started")}>
          Get started
          <ArrowRightIcon />
        </a>
        <a className="btn btn-secondary" href={href("/examples")}>
          Browse live examples
        </a>
        <a className="btn btn-ghost" href={href("/schema")}>
          Tables from a schema
        </a>
        <a className="btn btn-ghost" href={href("/api")}>
          API reference
        </a>
      </div>

      <div className="hero-installs">
        <InstallCommand command="npm install simple-virtual-table-react" />
        <InstallCommand command="npm install simple-virtual-table-svelte" />
      </div>

      <div className="framework-pills">
        <a className="tag" href={NPM_REACT} target="_blank" rel="noreferrer">
          simple-virtual-table-react
        </a>
        <a className="tag" href={NPM_SVELTE} target="_blank" rel="noreferrer">
          simple-virtual-table-svelte
        </a>
        <span className="tag">TypeScript</span>
        <span className="tag">0 runtime deps</span>
      </div>
    </section>

    <section className="section">
      <div className="hero-stats">
        <div className="stat">
          <div className="stat-value">~13</div>
          <div className="stat-label">DOM rows mounted at 400px / 40px rows</div>
        </div>
        <div className="stat">
          <div className="stat-value">100k+</div>
          <div className="stat-label">Rows without slowing down</div>
        </div>
        <div className="stat">
          <div className="stat-value">2</div>
          <div className="stat-label">Frameworks, one API surface</div>
        </div>
        <div className="stat">
          <div className="stat-value">0</div>
          <div className="stat-label">Runtime dependencies</div>
        </div>
      </div>
    </section>

    <section className="section">
      <h2 className="section-title">Try it right here</h2>
      <p className="muted" style={{ marginBottom: 16, maxWidth: "68ch" }}>
        This is the real <code>simple-virtual-table-react</code> package, not a
        recording. Scroll to the bottom, drag a header edge, and open DevTools —
        the row list stays tiny.
      </p>
      <HomeDemo />
    </section>

    <section className="section">
      <h2 className="section-title">Everything a data table needs — nothing it doesn't</h2>
      <div className="grid grid-3" style={{ marginTop: 16 }}>
        {FEATURES.map((feature) => (
          <article className="feature" key={feature.title}>
            <div className="feature-icon">
              <feature.icon />
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="section">
      <h2 className="section-title">One API, two frameworks</h2>
      <p className="muted" style={{ marginBottom: 16, maxWidth: "68ch" }}>
        Both packages share component names, props, span behavior, and
        virtualization math. Only the templating idiom changes: a render
        function in React, a snippet in Svelte.
      </p>
      <CodeTabs
        tabs={[
          { label: "React", code: REACT_QUICKSTART, filename: "App.tsx" },
          { label: "Svelte", code: SVELTE_QUICKSTART, filename: "App.svelte" },
        ]}
      />
    </section>

    <section className="section">
      <h2 className="section-title">How it works</h2>
      <div className="how-steps" style={{ marginTop: 16 }}>
        {STEPS.map((step, index) => (
          <div className="how-step" key={step.title}>
            <div className="how-step-num">{index + 1}</div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="section">
      <div className="card" style={{ padding: "26px 28px", display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ maxWidth: "56ch" }}>
          <h2 style={{ fontSize: "1.3rem", marginBottom: 6 }}>Drop it into your app in two minutes</h2>
          <p className="muted" style={{ fontSize: 14.5 }}>
            Install the package for your framework, render a window of rows, and
            you're done. No CSS file to import, no build plugin required.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="btn btn-primary" href={href("/getting-started")}>
            Getting started
            <ArrowRightIcon />
          </a>
          <a className="btn btn-secondary" href={href("/api")}>
            API reference
          </a>
        </div>
      </div>
    </section>
  </>
);

export default Home;
