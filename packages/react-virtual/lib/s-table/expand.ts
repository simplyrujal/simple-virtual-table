import { readField } from "./columns";
import type { DetailHeight, ShownHeights } from "./height-animator";
import type { Column, RowKey } from "./types";

export const EXPAND_KEY = "__expand";
const ESTIMATED_DETAIL_HEIGHT = 200;

const EXPAND_WIDTH = 48;
const INTERACTIVE =
  "a,button,input,select,textarea,label,summary,[role=button],[role=menuitem],[contenteditable]";

export const expandColumn: Column<any> = {
  key: EXPAND_KEY,
  title: "",
  hidden: false,
  sortable: false,
  sortId: EXPAND_KEY,
  kind: "text",
  labelled: false,
  align: "center",
  ui: {
    width: EXPAND_WIDTH,
    minWidth: EXPAND_WIDTH,
    maxWidth: EXPAND_WIDTH,
  },
  isVisible: () => true,
  value: () => undefined,
  text: () => "",
};

export const rowKeyOf = <T>(
  row: T,
  index: number,
  rowKey: string | ((row: T, index: number) => RowKey) = "id",
): RowKey => {
  if (typeof rowKey === "function") return rowKey(row, index);
  return (readField(row, rowKey) as RowKey | null | undefined) ?? index;
};

interface ExpandableDetail<T> {
  height?: number | ((row: T) => number);
  canExpand?: (row: T) => boolean;
  load?: unknown;
}

const checkRowKey = <T>(row: T, rowKey: Parameters<typeof rowKeyOf<T>>[2]) => {
  if (typeof rowKey === "function") return;
  const field = rowKey ?? "id";
  if (readField(row, field) !== undefined) return;
  throw new Error(
    `STable: \`detail.load\` needs a unique \`${field}\` on every row, or a \`rowKey\``,
  );
};

/** Finds the position of every row that is open or still closing. */
export const findOpenRows = <T>(
  rows: readonly T[],
  rowKey: Parameters<typeof rowKeyOf<T>>[2],
  detail: ExpandableDetail<T> | undefined,
  keys: ReadonlySet<RowKey>,
): Map<number, RowKey> => {
  const open = new Map<number, RowKey>();
  if (!detail || keys.size === 0) return open;
  rows.forEach((row, index) => {
    const key = rowKeyOf(row, index, rowKey);
    if (!keys.has(key) || !(detail.canExpand?.(row) ?? true)) return;
    if (detail.load) checkRowKey(row, rowKey);
    open.set(index, key);
  });
  return open;
};

export const targetHeights = <T>(
  rows: readonly T[],
  openRows: ReadonlyMap<number, RowKey>,
  expanded: ReadonlySet<RowKey>,
  height: ExpandableDetail<T>["height"],
  measured: ReadonlyMap<RowKey, number>,
): Map<RowKey, DetailHeight> => {
  const targets = new Map<RowKey, DetailHeight>();
  openRows.forEach((key, index) => {
    if (!expanded.has(key)) return;
    const fixed = typeof height === "function" ? height(rows[index] as T) : height;
    const known = fixed ?? measured.get(key);
    targets.set(key, {
      height: known ?? ESTIMATED_DETAIL_HEIGHT,
      estimated: known === undefined,
    });
  });
  return targets;
};

/** Space below each open row. Before the first animation frame it is the target. */
export const shownHeights = (
  openRows: ReadonlyMap<number, RowKey>,
  targets: ReadonlyMap<RowKey, DetailHeight>,
  shown: ShownHeights | null,
): Map<number, number> => {
  const result = new Map<number, number>();
  openRows.forEach((key, index) => {
    const height = shown ? shown.heights.get(key) : targets.get(key)?.height;
    result.set(index, height ?? 0);
  });
  return result;
};

export const toggleKey = (
  expanded: readonly RowKey[],
  key: RowKey,
  single = false,
): RowKey[] => {
  if (expanded.includes(key)) return expanded.filter((other) => other !== key);
  return single ? [key] : [...expanded, key];
};

export const isRowClick = (event: {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
  defaultPrevented: boolean;
}): boolean => {
  const { target, currentTarget, defaultPrevented } = event;
  if (defaultPrevented || !(target instanceof Element)) return false;
  if (!(currentTarget instanceof Element) || !currentTarget.contains(target)) return false;
  const control = target.closest(INTERACTIVE);
  if (control && currentTarget.contains(control)) return false;
  return window.getSelection()?.isCollapsed ?? true;
};
