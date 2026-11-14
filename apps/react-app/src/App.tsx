import { Table, Tbody, Td, Th, Thead, Tr } from "simple-virtual-table-react";

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  status: string;
  width?: number;
  phone?: string;
  department?: string;
  salary?: number;
  location?: string;
  joinDate?: string;
  manager?: string;
}

const colors: Record<string, string> = {
  Active: "#51cf66",
  Inactive: "#ffd43b",
  Pending: "#74c0fc",
};

const generateData = (count: number): User[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    age: 20 + (i % 50),
    status: i % 3 === 0 ? "Active" : i % 3 === 1 ? "Inactive" : "Pending",
  }));
};

const data = generateData(10000); // Large dataset to showcase virtualization

const smallData: User[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    status: "Active",
    width: 100,
    phone: "+1-555-0101",
    department: "Engineering",
    salary: 95000,
    location: "New York",
    joinDate: "2020-01-15",
    manager: "Alice Johnson",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    age: 25,
    status: "Inactive",
    width: 200,
    phone: "+1-555-0102",
    department: "Marketing",
    salary: 72000,
    location: "San Francisco",
    joinDate: "2021-03-22",
    manager: "Bob Williams",
  },
  {
    id: 3,
    name: "Jim Johnson",
    email: "jim@example.com",
    age: 35,
    status: "Pending",
    width: 150,
    phone: "+1-555-0103",
    department: "Sales",
    salary: 85000,
    location: "Chicago",
    joinDate: "2019-06-10",
    manager: "Carol Davis",
  },
  {
    id: 4,
    name: "Jill Williams",
    email: "jill@example.com",
    age: 40,
    status: "Active",
    width: 180,
    phone: "+1-555-0104",
    department: "HR",
    salary: 68000,
    location: "Boston",
    joinDate: "2022-02-08",
    manager: "David Brown",
  },
  {
    id: 5,
    name: "Jack Brown",
    email: "jack@example.com",
    age: 45,
    status: "Inactive",
    width: 120,
    phone: "+1-555-0105",
    department: "Engineering",
    salary: 110000,
    location: "Seattle",
    joinDate: "2018-09-12",
    manager: "Alice Johnson",
  },
  {
    id: 6,
    name: "Sarah Davis",
    email: "sarah@example.com",
    age: 28,
    status: "Pending",
    width: 160,
    phone: "+1-555-0106",
    department: "Marketing",
    salary: 75000,
    location: "Los Angeles",
    joinDate: "2021-11-05",
    manager: "Bob Williams",
  },
  {
    id: 7,
    name: "Mike Wilson",
    email: "mike@example.com",
    age: 32,
    status: "Active",
    width: 140,
    phone: "+1-555-0107",
    department: "Sales",
    salary: 88000,
    location: "Austin",
    joinDate: "2020-07-20",
    manager: "Carol Davis",
  },
  {
    id: 8,
    name: "Emily Taylor",
    email: "emily@example.com",
    age: 27,
    status: "Inactive",
    width: 170,
    phone: "+1-555-0108",
    department: "Finance",
    salary: 92000,
    location: "Denver",
    joinDate: "2022-04-14",
    manager: "Frank Miller",
  },
  {
    id: 9,
    name: "David Anderson",
    email: "david@example.com",
    age: 38,
    status: "Pending",
    width: 110,
    phone: "+1-555-0109",
    department: "Engineering",
    salary: 105000,
    location: "Portland",
    joinDate: "2019-12-03",
    manager: "Alice Johnson",
  },
  {
    id: 10,
    name: "Lisa Martinez",
    email: "lisa@example.com",
    age: 33,
    status: "Active",
    width: 190,
    phone: "+1-555-0110",
    department: "HR",
    salary: 70000,
    location: "Miami",
    joinDate: "2021-08-18",
    manager: "David Brown",
  },
  {
    id: 11,
    name: "Tom Thompson",
    email: "tom@example.com",
    age: 29,
    status: "Inactive",
    width: 130,
    phone: "+1-555-0111",
    department: "Finance",
    salary: 78000,
    location: "Phoenix",
    joinDate: "2022-01-25",
    manager: "Frank Miller",
  },
  {
    id: 12,
    name: "Anna Garcia",
    email: "anna@example.com",
    age: 36,
    status: "Pending",
    width: 145,
    phone: "+1-555-0112",
    department: "Sales",
    salary: 82000,
    location: "Nashville",
    joinDate: "2020-05-30",
    manager: "Carol Davis",
  },
];

interface SpanRow {
  id: number;
  cells: { text: string; rowSpan?: number; colSpan?: number; tone?: string }[];
}

// Row spans are declared in data. rowSpan is clamped to the rendered window,
// so keep spans small (or disable virtualization) for very long spans.
const spanData: SpanRow[] = [
  {
    id: 101,
    cells: [
      { text: "#101" },
      { text: "Category A (rowSpan 2)", rowSpan: 2, tone: "#fff4e6" },
      { text: "Sub-item 1.1" },
      { text: "Details 1.1" },
    ],
  },
  {
    id: 102,
    cells: [{ text: "#102" }, { text: "Sub-item 1.2" }, { text: "Details 1.2" }],
  },
  {
    id: 103,
    cells: [
      { text: "#103" },
      { text: "Featured (colSpan 2)", colSpan: 2, tone: "#f3f0ff" },
      { text: "Details 1.3" },
    ],
  },
  {
    id: 104,
    cells: [{ text: "#104" }, { text: "Standard" }, { text: "Normal" }, { text: "Regular" }],
  },
  {
    id: 105,
    cells: [
      { text: "#105" },
      { text: "Project Omega (rowSpan 3)", rowSpan: 3, tone: "#ebfbee" },
      { text: "Phase 1" },
      { text: "Completed" },
    ],
  },
  { id: 106, cells: [{ text: "#106" }, { text: "Phase 2" }, { text: "In Progress" }] },
  { id: 107, cells: [{ text: "#107" }, { text: "Phase 3" }, { text: "Planned" }] },
  {
    id: 108,
    cells: [{ text: "#108" }, { text: "Warning: maintenance scheduled", colSpan: 3, tone: "#fff5f5" }],
  },
];

const statusColor = (status: string) => colors[status] ?? "#868e96";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1 style={{ marginBottom: "20px", color: "#213547" }}>Virtual Table Example</h1>
      <p style={{ marginBottom: "20px", color: "#666" }}>
        Showing {data.length.toLocaleString()} rows. Only the visible window is rendered.
        Drag the column edges in the header to resize.
      </p>
      <Table totalData={data.length} height={600} rowHeight={45} resizable>
        <Thead>
          <Th width={100}>ID</Th>
          <Th width={200}>Name</Th>
          <Th width={250}>Email</Th>
          <Th width={100}>Age</Th>
          <Th width={120}>Status</Th>
        </Thead>
        <Tbody>
          {(startIndex: number, endIndex: number) =>
            data.slice(startIndex, endIndex).map((row, i) => (
              <Tr key={row.id} rowIndex={startIndex + i}>
                <Td>
                  <strong>{row.id}</strong>
                </Td>
                <Td>
                  <span style={{ color: "#646cff", fontWeight: 500 }}>{row.name}</span>
                </Td>
                <Td>{row.email}</Td>
                <Td>
                  <span style={{ color: row.age > 50 ? "#ff6b6b" : "#51cf66" }}>{row.age}</span>
                </Td>
                <Td>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      backgroundColor: `${statusColor(row.status)}20`,
                      color: statusColor(row.status),
                      fontSize: "12px",
                      fontWeight: 500,
                    }}
                  >
                    {row.status}
                  </span>
                </Td>
              </Tr>
            ))
          }
        </Tbody>
      </Table>
      <br />
      <Table totalData={smallData.length} rowHeight={45} height={400}>
        <Thead>
          <Th width={100}>ID</Th>
          <Th width={200}>Name</Th>
          <Th width={300}>Email</Th>
          <Th width={100}>Age</Th>
          <Th width={100}>Status</Th>
          <Th width={150}>Phone</Th>
          <Th width={150}>Department</Th>
          <Th width={120}>Salary</Th>
          <Th width={150}>Location</Th>
          <Th width={120}>Join Date</Th>
          <Th width={180}>Manager</Th>
        </Thead>
        <Tbody>
          {(startIndex: number, endIndex: number) =>
            smallData.slice(startIndex, endIndex).map((row, i) => (
              <Tr key={row.id} rowIndex={startIndex + i}>
                <Td>{row.id}</Td>
                <Td>{row.name}</Td>
                <Td>{row.email}</Td>
                <Td>{row.age}</Td>
                <Td>{row.status}</Td>
                <Td>{row.phone || "-"}</Td>
                <Td>{row.department || "-"}</Td>
                <Td>{row.salary ? `$${row.salary.toLocaleString()}` : "-"}</Td>
                <Td>{row.location || "-"}</Td>
                <Td>{row.joinDate || "-"}</Td>
                <Td>{row.manager || "-"}</Td>
              </Tr>
            ))
          }
        </Tbody>
      </Table>
      <br />
      <h2 style={{ marginBottom: "8px", color: "#213547" }}>Row &amp; Column Spanning</h2>
      <p style={{ marginBottom: "10px", fontSize: "14px", color: "#666" }}>
        Spans come from <code>getCellSpan</code> or per-cell props. Cells after a row span are
        positioned automatically — do not add placeholders.
      </p>
      <Table
        totalData={spanData.length}
        rowHeight={60}
        height={500}
        getCellSpan={(row, col) => {
          const cell = spanData[row]?.cells[col];
          return cell ? { rowSpan: cell.rowSpan, colSpan: cell.colSpan } : null;
        }}
      >
        <Thead>
          <Th width={100}>ID</Th>
          <Th width={300} colSpan={3}>Merged Header (colSpan 3)</Th>
          <Th width={150}>Actions</Th>
        </Thead>
        <Tbody>
          <Tr rowIndex={0}>
            {spanData[0].cells.map((c, i) => (
              <Td key={i} style={c.tone ? { backgroundColor: c.tone } : undefined}>{c.text}</Td>
            ))}
          </Tr>
          <Tr rowIndex={1}>
            <Td>{spanData[1].cells[0].text}</Td>
            <Td>{spanData[1].cells[1].text}</Td>
            <Td>{spanData[1].cells[2].text}</Td>
          </Tr>
          <Tr rowIndex={2}>
            <Td>{spanData[2].cells[0].text}</Td>
            <Td>{spanData[2].cells[1].text}</Td>
            <Td>{spanData[2].cells[2].text}</Td>
          </Tr>
          <Tr rowIndex={3}>
            {spanData[3].cells.map((c, i) => (
              <Td key={i}>{c.text}</Td>
            ))}
          </Tr>
          <Tr rowIndex={4}>
            <Td>{spanData[4].cells[0].text}</Td>
            <Td>{spanData[4].cells[1].text}</Td>
            <Td>{spanData[4].cells[2].text}</Td>
          </Tr>
          <Tr rowIndex={5}>
            <Td>{spanData[5].cells[0].text}</Td>
            <Td>{spanData[5].cells[1].text}</Td>
            <Td>{spanData[5].cells[2].text}</Td>
          </Tr>
          <Tr rowIndex={6}>
            <Td>{spanData[6].cells[0].text}</Td>
            <Td>{spanData[6].cells[1].text}</Td>
            <Td>{spanData[6].cells[2].text}</Td>
          </Tr>
          <Tr rowIndex={7}>
            <Td>{spanData[7].cells[0].text}</Td>
            <Td colSpan={3}>{spanData[7].cells[1].text}</Td>
          </Tr>
        </Tbody>
      </Table>
    </div>
  );
}

export default App;
