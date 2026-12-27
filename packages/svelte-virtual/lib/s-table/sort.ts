import { toNumber, toTime } from "./format";
import type { Column, SortState } from "./types";

type SortKey = string | number | null;

export const nextSort = (
  current: SortState | null,
  key: string,
): SortState | null => {
  if (current?.key !== key) return { key, direction: "asc" };
  return current.direction === "asc" ? { key, direction: "desc" } : null;
};

const numericKey = (value: number): SortKey => (Number.isNaN(value) ? null : value);

const sortKey = <T>(column: Column<T>, row: T): SortKey => {
  const value = column.value(row);
  if (value === null || value === undefined || value === "") return null;
  if (column.labelled) return column.text(row);
  if (column.kind === "number") return numericKey(toNumber(value));
  if (column.kind === "date" || column.kind === "datetime" || value instanceof Date) {
    return numericKey(toTime(value));
  }
  if (typeof value === "number") return numericKey(value);
  if (typeof value === "boolean" || typeof value === "bigint") return Number(value);
  return typeof value === "string" ? value : column.text(row);
};

export const sortRows = <T>(
  rows: readonly T[],
  column: Column<T>,
  direction: SortState["direction"],
  locale?: string,
): readonly T[] => {
  const sign = direction === "asc" ? 1 : -1;
  const { compare } = column.ui;
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });

  const compareKeys = (a: SortKey, b: SortKey): number => {
    if (typeof a === "string" && typeof b === "string") return collator.compare(a, b);
    if (typeof a === "number" && typeof b === "number") return a - b;
    return typeof a === "number" ? -1 : 1;
  };

  const entries = rows.map((row) => {
    const value = compare ? column.value(row) : undefined;
    return { row, value, key: compare ? null : sortKey(column, row) };
  });

  if (compare) {
    const isEmpty = (value: unknown) => value === null || value === undefined;
    entries.sort((a, b) => {
      if (isEmpty(a.value) || isEmpty(b.value)) {
        return Number(isEmpty(a.value)) - Number(isEmpty(b.value));
      }
      return sign * compare(a.value, b.value, a.row, b.row);
    });
  } else {
    entries.sort((a, b) => {
      if (a.key === null || b.key === null) {
        return Number(a.key === null) - Number(b.key === null);
      }
      return sign * compareKeys(a.key, b.key);
    });
  }
  return entries.map(({ row }) => row);
};
