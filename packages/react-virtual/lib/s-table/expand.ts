import { readField } from "./columns";
import type { Column, RowKey } from "./types";

export const EXPAND_KEY = "__expand";
export const ESTIMATED_DETAIL_HEIGHT = 200;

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
