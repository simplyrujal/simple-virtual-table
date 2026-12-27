import { useMemo, useState } from "react";
import { nextSort, sortRows } from "./sort";
import type { Column, SortState } from "./types";

interface SortOptions<T> {
  data: readonly T[];
  columns: readonly Column<T>[];
  initial?: SortState;
  sort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  manualSort?: boolean;
  locale?: string;
}

const pickSort = (
  ...candidates: (SortState | null | undefined)[]
): SortState | null => candidates.find((sort) => sort !== undefined) ?? null;

export const useSortedRows = <T,>({
  data,
  columns,
  initial,
  sort: controlled,
  onSortChange,
  manualSort,
  locale,
}: SortOptions<T>) => {
  const [chosen, setChosen] = useState<SortState | null>();
  const sort = pickSort(controlled, chosen, initial);
  const column = columns.find(({ key }) => key === sort?.key);
  const direction = sort?.direction;
  const { compare, value, visibleWhen } = column?.ui ?? {};
  const visibleRule = typeof visibleWhen === "function" ? visibleWhen : undefined;

  // Keyed by what affects the order, so an inline `uiSchema` does not re-sort.
  const rows = useMemo(() => {
    if (!column || !direction || manualSort) return data;
    return sortRows(data, column, direction, locale);
  }, [data, column?.sortId, compare, value, visibleRule, direction, manualSort, locale]);

  const toggleSort = (key: string) => {
    const next = nextSort(sort, key);
    setChosen(next);
    onSortChange?.(next);
  };

  return { rows, sort, toggleSort };
};
