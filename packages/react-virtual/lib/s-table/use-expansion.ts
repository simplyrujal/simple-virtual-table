import { useMemo, useState } from "react";
import { createOffsets } from "../table/offsets";
import { ESTIMATED_DETAIL_HEIGHT, rowKeyOf, toggleKey } from "./expand";
import type { RowDetail, RowKey } from "./types";

interface ExpansionOptions<T> {
  rows: readonly T[];
  rowHeight: number;
  rowKey?: string | ((row: T, index: number) => RowKey);
  detail?: RowDetail<T>;
  expanded?: readonly RowKey[];
  onExpandedChange?: (expanded: RowKey[]) => void;
}

const NONE: readonly RowKey[] = [];

export const useExpansion = <T,>({
  rows,
  rowHeight,
  rowKey,
  detail,
  expanded: controlled,
  onExpandedChange,
}: ExpansionOptions<T>) => {
  const [chosen, setChosen] = useState<readonly RowKey[]>(NONE);
  const [measured, setMeasured] = useState<ReadonlyMap<RowKey, number>>(() => new Map());
  const expanded = detail ? (controlled ?? chosen) : NONE;
  const canExpand = detail?.canExpand;
  const height = detail?.height;

  const openRows = useMemo(() => {
    const open = new Map<number, RowKey>();
    if (expanded.length === 0) return open;
    const keys = new Set(expanded);
    rows.forEach((row, index) => {
      const key = rowKeyOf(row, index, rowKey);
      if (keys.has(key) && (canExpand?.(row) ?? true)) open.set(index, key);
    });
    return open;
  }, [rows, rowKey, expanded, canExpand]);

  const extraHeights = useMemo(() => {
    const heightOf = (index: number, key: RowKey): number => {
      if (typeof height === "function") return height(rows[index]);
      return height ?? measured.get(key) ?? ESTIMATED_DETAIL_HEIGHT;
    };
    return new Map([...openRows].map(([index, key]) => [index, heightOf(index, key)]));
  }, [openRows, rows, height, measured]);

  const offsets = useMemo(
    () => createOffsets(rowHeight, extraHeights),
    [rowHeight, extraHeights]
  );

  const toggle = (key: RowKey) => {
    const next = toggleKey(expanded, key, detail?.single);
    setChosen(next);
    onExpandedChange?.(next);
  };

  const measure = (key: RowKey, next: number) =>
    setMeasured((current) =>
      current.get(key) === next ? current : new Map(current).set(key, next)
    );

  return { openRows, extraHeights, offsets, toggle, measure };
};
