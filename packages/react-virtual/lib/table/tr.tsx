import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
} from "react";
import {
  coveredColumns,
  normalizeSpan,
  placeCells,
  type CellShape,
  type CellSpan,
} from "./spans";
import { useTableActions, useTableStore } from "./table";
import { useRowIndex, useTbodyContext } from "./tbody";

interface TrContextValue {
  columnCount: number;
  prefixWidths: number[];
  rowHeight: number;
  rowsBelow: number;
  spanAt: (col: number) => CellSpan;
  gapStart: (col: number) => number;
}

const TrContext = createContext<TrContextValue | null>(null);

export const useTrContext = (): TrContextValue => {
  const context = useContext(TrContext);
  if (!context) {
    throw new Error("Td component must be used inside Tr component");
  }
  return context;
};

const DEFAULT_SPAN: CellSpan = { rowSpan: 1, colSpan: 1 };

interface TrProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Set automatically when `Tbody` is given `data`. */
  rowIndex?: number;
  children?: React.ReactNode;
}

const readShapes = (children: React.ReactNode): CellShape[] =>
  React.Children.toArray(children)
    .filter((child) => React.isValidElement<Partial<CellShape>>(child))
    .map(({ props }) => ({
      colIndex: props.colIndex,
      colSpan: normalizeSpan(props.colSpan),
      rowSpan: normalizeSpan(props.rowSpan),
    }));

const useRowSpans = (rowIndex: number, shapes: CellShape[], enabled: boolean) => {
  const { registerRow } = useTableActions();
  const hasRowSpan = enabled && shapes.some((shape) => shape.rowSpan > 1);
  const shapeKey = hasRowSpan ? JSON.stringify(shapes) : "";

  useLayoutEffect(() => {
    if (!shapeKey) return;
    return registerRow(rowIndex, JSON.parse(shapeKey));
  }, [rowIndex, shapeKey, registerRow]);

  const coveredKey = useTableStore((s) =>
    coveredColumns(s.rowSpans, rowIndex).join()
  );
  return coveredKey ? coveredKey.split(",").map(Number) : [];
};

const Tr = ({ children, style, rowIndex: rowIndexProp, ...props }: TrProps) => {
  const {
    contentWidth,
    rowHeight,
    offsets,
    totalData,
    columnCount,
    prefixWidths,
    span,
  } = useTbodyContext();
  const autoIndex = useRowIndex();
  const rowIndex = rowIndexProp ?? autoIndex;
  if (rowIndex === null) {
    throw new Error("Tr needs `rowIndex` unless Tbody is given `data`");
  }

  const shapes = readShapes(children);
  const covered = useRowSpans(rowIndex, shapes, !span);
  const cols = placeCells(
    shapes,
    (col) => covered.includes(col) || (span?.isCovered(rowIndex, col) ?? false)
  );

  const gapStarts = cols.map((_, i) => {
    if (i === 0) return 0;
    const resolved = span?.spanFor(rowIndex, cols[i - 1]).colSpan ?? 1;
    return cols[i - 1] + Math.max(resolved, shapes[i - 1].colSpan);
  });
  const placementKey = JSON.stringify([cols, gapStarts]);

  let position = 0;
  const cells = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    return React.cloneElement(child, {
      colIndex: cols[position++],
    } as Record<string, unknown>);
  });

  const maxRowSpan = (span?.layout.cells ?? []).reduce(
    (max, cell) => (cell.row === rowIndex ? Math.max(max, cell.rowSpan) : max),
    1
  );

  const contextValue = useMemo<TrContextValue>(
    () => ({
      columnCount,
      prefixWidths,
      rowHeight,
      rowsBelow: totalData - rowIndex,
      spanAt: (col) => span?.spanFor(rowIndex, col) ?? DEFAULT_SPAN,
      gapStart: (col) => gapStarts[cols.indexOf(col)] ?? col,
    }),
    [columnCount, prefixWidths, rowHeight, totalData, rowIndex, span, placementKey]
  );

  return (
    <TrContext.Provider value={contextValue}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: offsets.top(rowIndex),
          display: "flex",
          width: "100%",
          minWidth: contentWidth,
          height: rowHeight * maxRowSpan,
          borderBottom: "1px solid #e0e0e0",
          backgroundColor: rowIndex % 2 === 0 ? "#ffffff" : "#fafafa",
          boxSizing: "border-box",
          ...style,
        }}
        {...props}
      >
        {cells}
      </div>
    </TrContext.Provider>
  );
};

export default Tr;
