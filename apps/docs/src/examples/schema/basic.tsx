import { STable, type TableSchema } from "simple-virtual-table-react";

const schema: TableSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    email: { type: "string" },
    joined: { type: "string", format: "date" },
    active: { type: "boolean" },
  },
};

const people = [
  { id: 1, name: "Priya Haddad", email: "priya@example.com", joined: "2021-03-22", active: true },
  { id: 2, name: "Leo Chen", email: "leo@example.com", joined: "2019-06-10", active: true },
  { id: 3, name: "Sofia Costa", email: "sofia@example.com", joined: "2023-11-02", active: false },
];

const BasicExample = () => (
  <STable schema={schema} data={people} height={174} />
);

export default BasicExample;
