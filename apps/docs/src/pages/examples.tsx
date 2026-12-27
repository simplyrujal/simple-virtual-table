import { useMemo, useState } from "react";
import {
  STable,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  type TableSchema,
  type UiSchema,
} from "simple-virtual-table-react";
import { CodeBlock } from "../components/code-block";
import { DemoFrame } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { StatusBadge } from "../components/status-badge";
import { makeUsers } from "../lib/demo-data";
import type { Status, UserRow } from "../lib/demo-data";

type SortKey = "id" | "name" | "email" | "department" | "age" | "salary" | "status" | "joined";
type SortDir = "asc" | "desc";

interface Column {
  key: SortKey;
  label: string;
  width: number;
}

const COLUMNS: Column[] = [
  { key: "id", label: "ID", width: 66 },
  { key: "name", label: "Name", width: 150 },
  { key: "email", label: "Email", width: 215 },
  { key: "department", label: "Department", width: 130 },
  { key: "age", label: "Age", width: 64 },
  { key: "salary", label: "Salary", width: 104 },
  { key: "status", label: "Status", width: 100 },
  { key: "joined", label: "Joined", width: 104 },
];

const SORT_CODE = `const filtered = useMemo(() => {
  const q = query.trim().toLowerCase();
  return allUsers
    .filter((user) => {
      if (status !== "all" && user.status !== status) return false;
      if (!q) return true;
      return (
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => compare(a[sortKey], b[sortKey]) * (sortDir === "asc" ? 1 : -1));
}, [query, status, sortKey, sortDir]);

<Table height={420} rowHeight={40}>
  {/* Thead ... */}
  <Tbody data={filtered}>
    {(user) => (
      <Tr key={user.id}>...</Tr>
    )}
  </Tbody>
</Table>`;

const THEME_CODE = `<Table
  height={300}
  containerStyle={{ backgroundColor: "#0e1017", color: "#2a2f3c" }}
>
  <Thead
    style={{
      backgroundColor: "#161922",
      borderBottom: "1px solid #2a2f3c",
      color: "#e6e8f0",
    }}
  >
    <Th width={70} style={{ borderRightColor: "#2a2f3c" }}>ID</Th>
    <Th width={200} style={{ borderRightColor: "#2a2f3c" }}>Name</Th>
  </Thead>
  <Tbody data={rows}>
    {(row) => (
      <Tr
        key={row.id}
        style={{
          backgroundColor: row.id % 2 ? "#0e1017" : "#12151e",
          borderBottom: "1px solid #1d212b",
        }}
      >
        <Td style={{ color: "#b6bccd", borderRightColor: "#222736" }}>{row.id}</Td>
        <Td style={{ color: "#b6bccd" }}>{row.name}</Td>
      </Tr>
    )}
  </Tbody>
</Table>`;

const STATUS_FILTERS: Array<{ value: "all" | Status; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Pending", label: "Pending" },
];

const compareValues = (a: UserRow[SortKey], b: UserRow[SortKey]): number => {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
};

const SortFilterDemo = () => {
  const allUsers = useMemo(() => makeUsers(5_000), []);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return allUsers
      .filter((user) => {
        if (status !== "all" && user.status !== status) return false;
        if (!normalized) return true;
        return (
          user.name.toLowerCase().includes(normalized) ||
          user.email.toLowerCase().includes(normalized) ||
          user.department.toLowerCase().includes(normalized)
        );
      })
      .sort((a, b) => compareValues(a[sortKey], b[sortKey]) * (sortDir === "asc" ? 1 : -1));
  }, [allUsers, query, status, sortKey, sortDir]);

  const toggleSort = (key: SortKey): void => {
    if (key === sortKey) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir("asc");
  };

  const indicator = (key: SortKey): string => {
    if (key !== sortKey) return "";
    return sortDir === "asc" ? "▲" : "▼";
  };

  return (
    <DemoFrame title="Sort, filter, and search 5,000 rows" description="Data is filtered outside the table; only the visible window is mounted">
      <div className="demo-controls">
        <label className="field">
          Search
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, email, department…"
          />
        </label>
        <label className="field">
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | Status)}
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <div className="field">
          Results
          <span className="tag" style={{ height: 36, display: "inline-flex", alignItems: "center" }}>
            {rows.length.toLocaleString("en-US")} of {allUsers.length.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      <div className="preview" style={{ marginTop: 14 }}>
        <Table key={`${query}|${status}`} height={420} rowHeight={40} resizable>
          <Thead>
            {COLUMNS.map((column) => (
              <Th
                key={column.key}
                width={column.width}
                role="columnheader"
                aria-sort={
                  column.key === sortKey
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => toggleSort(column.key)}
                >
                  {column.label}
                  <span className="sort-ind">{indicator(column.key)}</span>
                </button>
              </Th>
            ))}
          </Thead>
          <Tbody data={rows}>
            {(user) => (
              <Tr key={user.id}>
                <Td>{user.id}</Td>
                <Td>{user.name}</Td>
                <Td>{user.email}</Td>
                <Td>{user.department}</Td>
                <Td>{user.age}</Td>
                <Td>{"$" + user.salary.toLocaleString("en-US")}</Td>
                <Td>
                  <StatusBadge status={user.status} />
                </Td>
                <Td>{user.joined}</Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </div>
      <p className="demo-note">
        Try sorting by Salary, filtering to Active, and searching for a
        department. Changing the filter remounts the demo table so it starts at
        the top of the new result set.
      </p>
    </DemoFrame>
  );
};

const DarkDemo = () => {
  const users = useMemo(() => makeUsers(9), []);
  return (
    <DemoFrame title="Dark theme" description="Every component accepts style overrides">
      <div className="preview-dark">
        <Table
          height={300}
          rowHeight={42}
          containerStyle={{ backgroundColor: "#0e1017", color: "#2a2f3c" }}
        >
          <Thead
            style={{
              backgroundColor: "#161922",
              borderBottom: "1px solid #2a2f3c",
              color: "#e6e8f0",
            }}
          >
            <Th width={70} style={{ borderRightColor: "#2a2f3c" }}>ID</Th>
            <Th width={190} style={{ borderRightColor: "#2a2f3c" }}>Name</Th>
            <Th width={220} style={{ borderRightColor: "#2a2f3c" }}>Department</Th>
            <Th width={120}>Status</Th>
          </Thead>
          <Tbody data={users}>
            {(user) => (
              <Tr
                key={user.id}
                style={{
                  backgroundColor: user.id % 2 ? "#0e1017" : "#12151e",
                  borderBottom: "1px solid #1d212b",
                }}
              >
                <Td style={{ color: "#b6bccd", borderRightColor: "#222736" }}>{user.id}</Td>
                <Td style={{ color: "#e6e8f0", borderRightColor: "#222736" }}>{user.name}</Td>
                <Td style={{ color: "#b6bccd", borderRightColor: "#222736" }}>{user.department}</Td>
                <Td style={{ color: "#b6bccd" }}>
                  <StatusBadge status={user.status} />
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </div>
    </DemoFrame>
  );
};

const TEAM_CODE = `const teamSchema: TableSchema = {
  type: "object",
  properties: {
    department: { type: "string" },
    name: { type: "string" },
    joined: { type: "string", format: "date" },
    salary: { type: "integer" },
    status: { enum: ["Active", "Inactive", "Pending"] },
  },
};

const teamUi: UiSchema<UserRow> = {
  sort: { key: "department", direction: "asc" },
  columns: {
    department: { rowSpan: "auto" },
    name: { width: 180 },
    salary: {
      format: { type: "number", style: "currency", currency: "USD", maximumFractionDigits: 0 },
    },
    status: { cell: "badge" },
    actions: { title: "", cell: "raise", width: 130 },
  },
};

const TeamDemo = () => {
  const [team, setTeam] = useState(() => makeUsers(500));
  const raise = (id: number): void =>
    setTeam((current) =>
      current.map((user) =>
        user.id === id ? { ...user, salary: Math.round(user.salary * 1.1) } : user
      )
    );

  return (
    <STable
      schema={teamSchema}
      uiSchema={teamUi}
      data={team}
      height={420}
      cells={{
        badge: ({ value }) => <StatusBadge status={value} />,
        raise: ({ row }) => <button onClick={() => raise(row.id)}>Raise 10%</button>,
      }}
    />
  );
};
`;

const teamSchema: TableSchema = {
  type: "object",
  properties: {
    department: { type: "string" },
    name: { type: "string" },
    joined: { type: "string", format: "date" },
    salary: { type: "integer" },
    status: { enum: ["Active", "Inactive", "Pending"] },
  },
};

const teamUi: UiSchema<UserRow> = {
  sort: { key: "department", direction: "asc" },
  columns: {
    department: { rowSpan: "auto" },
    name: { width: 180 },
    salary: {
      format: { type: "number", style: "currency", currency: "USD", maximumFractionDigits: 0 },
    },
    status: { cell: "badge" },
    actions: { title: "", cell: "raise", width: 130 },
  },
};

const TeamDemo = () => {
  const [team, setTeam] = useState(() => makeUsers(500));
  const raise = (id: number): void =>
    setTeam((current) =>
      current.map((user) =>
        user.id === id ? { ...user, salary: Math.round(user.salary * 1.1) } : user
      )
    );

  return (
    <STable
      schema={teamSchema}
      uiSchema={teamUi}
      data={team}
      height={420}
      cells={{
        badge: ({ value }) => <StatusBadge status={value} />,
        raise: ({ row }) => <button onClick={() => raise(row.id)}>Raise 10%</button>,
      }}
    />
  );
};

const Examples = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Recipes & examples"
      lead="Working patterns to copy: a table built from a schema, then sorting, filtering, search, and theming with the primitives."
    />

    <div className="prose">
      <h2>Table from a schema</h2>
      <p>
        <code>STable</code> builds the columns from a JSON Schema. This one
        merges each department, sorts when you click a header, and adds a badge
        and an action button as custom cells. See{" "}
        <a href="#/schema">Tables from a schema</a> for expandable rows and
        every option.
      </p>
    </div>

    <section className="section">
      <DemoFrame title="Team by department" description="500 rows, one schema">
        <div className="preview">
          <TeamDemo />
        </div>
      </DemoFrame>
    </section>

    <section className="section">
      <CodeBlock code={TEAM_CODE} filename="TeamTable.tsx" />
    </section>

    <div className="prose">
      <h2>Sorting, filtering and search</h2>
      <p>
        Sort and filter your array before passing it to the table. Keep the
        derived list in <code>useMemo</code> (React) or <code>$derived</code>{" "}
        (Svelte), then hand the filtered rows to <code>Tbody</code>. The table
        never sees the full dataset and never re-renders rows that are off
        screen.
      </p>
    </div>

    <section className="section">
      <SortFilterDemo />
    </section>

    <section className="section">
      <CodeBlock code={SORT_CODE} filename="Sort, filter, render" />
    </section>

    <div className="prose section">
      <h2>Custom styling and dark mode</h2>
      <p>
        The components ship light defaults with inline styles, and the{" "}
        <code>style</code> prop on each component is merged last — so a single
        override changes backgrounds, borders, and text colors. For global
        theming, add <code>containerClassName</code> and target rows and cells
        from CSS.
      </p>
    </div>

    <section className="section">
      <DarkDemo />
      <div style={{ height: 16 }} />
      <CodeBlock code={THEME_CODE} filename="DarkTable.tsx" />
    </section>

    <div className="prose section">
      <h2>Status badges and custom cells</h2>
      <p>
        Cells render arbitrary markup, so chips, icons, links, and progress bars
        all work without escaping the table. This site's{" "}
        <a href="#/spanning">spanning demo</a> uses the same pattern for its
        tinted merged cells.
      </p>
      <CodeBlock
        filename="Badge.tsx"
        code={`const STATUS_COLORS = {
  Active: "#16a34a",
  Inactive: "#b45309",
  Pending: "#2563eb",
} as const;

const StatusBadge = ({ status }: { status: keyof typeof STATUS_COLORS }) => {
  const color = STATUS_COLORS[status];
  return (
    <span
      style={{
        color,
        backgroundColor: color + "1a",
        padding: "3px 8px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
};

// Inside Tbody's render function:
<Td>
  <StatusBadge status={user.status} />
</Td>`}
      />

      <h2>Styling hooks</h2>
      <ul>
        <li>
          <code>containerClassName</code> — class on the scroll container; a
          good scoping hook for descendant CSS.
        </li>
        <li>
          <code>containerStyle</code> — inline styles for the scroll container
          (width, height, position, and overflow are managed by the table).
        </li>
        <li>
          <code>style</code> — on <code>Thead</code>, <code>Th</code>,{" "}
          <code>Tbody</code>, <code>Tr</code>, and <code>Td</code>, merged last.
        </li>
        <li>
          Standard div props — every component forwards <code>className</code>,{" "}
          <code>data-*</code>, <code>aria-*</code>, and event handlers.
        </li>
      </ul>
    </div>
  </>
);

export default Examples;
