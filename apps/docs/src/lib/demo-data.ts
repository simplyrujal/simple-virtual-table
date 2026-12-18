export type Status = "Active" | "Inactive" | "Pending";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  age: number;
  status: Status;
  department: string;
  salary: number;
  location: string;
  joined: string;
}

export interface SimpleRow {
  id: number;
  name: string;
  team: string;
  score: number;
}

export interface SpanCellData {
  text: string;
  rowSpan?: number;
  colSpan?: number;
  tone?: string;
}

export interface SpanRowData {
  id: number;
  cells: SpanCellData[];
}

export const STATUS_COLORS: Record<Status, string> = {
  Active: "#16a34a",
  Inactive: "#b45309",
  Pending: "#2563eb",
};

const FIRST_NAMES = [
  "Aarav", "Maya", "Liam", "Sofia", "Noah", "Aria", "Ethan", "Priya",
  "Lucas", "Emma", "Kabir", "Chloe", "Owen", "Zara", "Leo", "Nina",
];

const LAST_NAMES = [
  "Sharma", "Patel", "Chen", "Garcia", "Kim", "Okafor", "Silva", "Novak",
  "Reyes", "Haddad", "Larsen", "Moreau", "Tanaka", "Ibrahim", "Costa", "Bauer",
];

const DEPARTMENTS = ["Engineering", "Design", "Marketing", "Sales", "Finance", "People"];

const LOCATIONS = ["Bengaluru", "Berlin", "Toronto", "Austin", "Lisbon", "Tokyo", "London", "Remote"];

const STATUSES: Status[] = ["Active", "Inactive", "Pending"];

const TEAMS = ["Platform", "Growth", "Core", "Infra", "Mobile", "Data"];

const makeRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const pick = <T,>(items: T[], random: () => number): T =>
  items[Math.floor(random() * items.length)];

const pad = (value: number): string => String(value).padStart(2, "0");

export const makeUsers = (count: number): UserRow[] => {
  const random = makeRandom(20261114);
  return Array.from({ length: count }, (_, i) => {
    const first = pick(FIRST_NAMES, random);
    const last = pick(LAST_NAMES, random);
    const id = i + 1;
    const year = 2016 + Math.floor(random() * 10);
    const month = 1 + Math.floor(random() * 12);
    const day = 1 + Math.floor(random() * 28);
    return {
      id,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@example.com`,
      age: 21 + Math.floor(random() * 40),
      status: STATUSES[Math.floor(random() * STATUSES.length)],
      department: pick(DEPARTMENTS, random),
      salary: 55_000 + Math.floor(random() * 130_000),
      location: pick(LOCATIONS, random),
      joined: `${year}-${pad(month)}-${pad(day)}`,
    };
  });
};

export const makeSimpleRows = (count: number): SimpleRow[] => {
  const random = makeRandom(7331);
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${pick(FIRST_NAMES, random)} ${pick(LAST_NAMES, random)}`,
    team: pick(TEAMS, random),
    score: Math.floor(random() * 1000),
  }));
};

export const SPAN_ROWS: SpanRowData[] = [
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
    cells: [
      { text: "#108" },
      { text: "Warning: maintenance scheduled", colSpan: 3, tone: "#fff5f5" },
    ],
  },
];
