import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { createOffsets } from "../table/offsets";
import { createDetailLoader } from "./detail-loader";
import { findOpenRows, shownHeights, targetHeights, toggleKey } from "./expand";
import {
  createHeightAnimator,
  type DetailHeight,
  type ShownHeights,
} from "./height-animator";
import type { RowDetail, RowKey } from "./types";

interface ExpansionOptions<T> {
  rows: readonly T[];
  rowHeight: number;
  rowKey?: string | ((row: T, index: number) => RowKey);
  detail?: RowDetail<T>;
  expanded?: readonly RowKey[];
  onExpandedChange?: (expanded: RowKey[]) => void;
}

const NO_KEYS: readonly RowKey[] = [];

const useAnimatedHeights = () => {
  const [shown, setShown] = useState<ShownHeights | null>(null);
  const [animator] = useState(() => createHeightAnimator(setShown));
  useEffect(() => animator.stop, [animator]);
  return { shown, animator };
};

const useDetailLoader = (expanded: ReadonlySet<RowKey>) => {
  const [loader] = useState(createDetailLoader);
  useEffect(() => loader.keepOpen(expanded), [loader, expanded]);
  return loader;
};

export const useExpansion = <T,>({
  rows,
  rowHeight,
  rowKey,
  detail,
  expanded: controlled,
  onExpandedChange,
}: ExpansionOptions<T>) => {
  const [chosen, setChosen] = useState(NO_KEYS);
  const [measured, setMeasured] = useState<ReadonlyMap<RowKey, number>>(() => new Map());
  const { shown, animator } = useAnimatedHeights();
  const expandedKeys = detail ? (controlled ?? chosen) : NO_KEYS;
  const expanded = useMemo(() => new Set(expandedKeys), [expandedKeys]);
  const loader = useDetailLoader(expanded);

  const closing = shown?.closing ?? NO_KEYS;
  const { canExpand, height, animated = true } = detail ?? {};
  const openRows = useMemo(
    () => findOpenRows(rows, rowKey, detail, new Set([...expandedKeys, ...closing])),
    [rows, rowKey, canExpand, expandedKeys, closing]
  );
  const targets = useMemo<Map<RowKey, DetailHeight>>(
    () => targetHeights(rows, openRows, expanded, height, measured),
    [rows, openRows, expanded, height, measured]
  );
  useLayoutEffect(() => animator.update(targets, animated), [animator, targets, animated]);

  const extraHeights = useMemo(
    () => shownHeights(openRows, targets, shown),
    [openRows, targets, shown]
  );
  const offsets = useMemo(
    () => createOffsets(rowHeight, extraHeights),
    [rowHeight, extraHeights]
  );

  const toggle = (key: RowKey) => {
    const next = toggleKey(expandedKeys, key, detail?.single);
    setChosen(next);
    onExpandedChange?.(next);
  };

  const measure = (key: RowKey, next: number) =>
    setMeasured((current) =>
      current.get(key) === next ? current : new Map(current).set(key, next)
    );

  return { openRows, expanded, extraHeights, offsets, loader, toggle, measure };
};
