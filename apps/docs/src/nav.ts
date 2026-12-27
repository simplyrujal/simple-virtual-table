export interface NavItem {
  path: string;
  label: string;
  group: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

const OVERVIEW = "Overview";
const GUIDES = "Guides";
const REFERENCE = "Reference";

export const NAV: NavGroup[] = [
  {
    title: OVERVIEW,
    items: [
      { path: "/", label: "Introduction", group: OVERVIEW },
      { path: "/getting-started", label: "Getting started", group: OVERVIEW },
    ],
  },
  {
    title: GUIDES,
    items: [
      { path: "/virtualization", label: "Virtualization", group: GUIDES },
      { path: "/schema", label: "Tables from a schema", group: GUIDES },
      { path: "/spanning", label: "Row & column span", group: GUIDES },
      { path: "/resizable", label: "Resizable columns", group: GUIDES },
      { path: "/examples", label: "Recipes & examples", group: GUIDES },
      { path: "/svelte", label: "Svelte 5", group: GUIDES },
    ],
  },
  {
    title: REFERENCE,
    items: [
      { path: "/api", label: "Table props", group: REFERENCE },
      { path: "/stable", label: "STable props", group: REFERENCE },
      { path: "/migration", label: "Migrating to v2", group: REFERENCE },
      { path: "/limitations", label: "Limitations", group: REFERENCE },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV.flatMap((group) => group.items);

export const findNavItem = (path: string): NavItem | undefined =>
  NAV_ITEMS.find((item) => item.path === path);
