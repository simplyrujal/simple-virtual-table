import { useState } from "react";
import { STable, type TableSchema, type UiSchema } from "simple-virtual-table-react";

interface User {
  id: number;
  name: string;
  status: string;
}

const schema: TableSchema = {
  type: "object",
  properties: {
    name: { type: "string" },
    status: { type: "string" },
  },
};

const uiSchema: UiSchema<User> = {
  columns: {
    name: { width: 200 },
    status: { cell: "badge" },
    actions: { title: "Actions", cell: "actions", width: 200 },
  },
};

const initialUsers: User[] = [
  { id: 1, name: "Priya Haddad", status: "Active" },
  { id: 2, name: "Leo Chen", status: "Paused" },
  { id: 3, name: "Sofia Costa", status: "Active" },
];

const ActionsExample = () => {
  const [users, setUsers] = useState(initialUsers);

  const toggle = (id: number) =>
    setUsers((all) =>
      all.map((user) =>
        user.id === id
          ? { ...user, status: user.status === "Active" ? "Paused" : "Active" }
          : user
      )
    );
  const remove = (id: number) => setUsers((all) => all.filter((user) => user.id !== id));

  return (
    <STable
      schema={schema}
      uiSchema={uiSchema}
      data={users}
      height={174}
      cells={{
        badge: ({ value }) => (
          <strong style={{ color: value === "Active" ? "#15803d" : "#b45309" }}>{value}</strong>
        ),
        actions: ({ row }) => (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => toggle(row.id)}>
              {row.status === "Active" ? "Pause" : "Resume"}
            </button>
            <button onClick={() => remove(row.id)}>Delete</button>
          </div>
        ),
      }}
    />
  );
};

export default ActionsExample;
