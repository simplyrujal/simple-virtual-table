import React, { createContext, useContext, useMemo } from "react";
import { useTableSpan } from "./table";
import { useTbodyContext } from "./tbody";

interface TrContextValue {
  columnCount: number;
  prefixWidths: number[];
  rowHeight: number;
  rowIndex: number;
  colSpanAt: (col: number) => { rowSpan: number; colSpan: number };
}

const TrContext = createContext<TrContextValue | null>(null);

export const useTrContext = (): TrContextValue => {
  const context = useContext(TrContext);
  if (!context) {
    throw new Error("Td component must be used inside Tr component");
  }
  return context;
};

const DEFAULT_SPAN = { rowSpan: 1, colSpan: 1 };

interface TrProps extends React.HTMLAttributes<HTMLDivElement> {
  rowIndex: number;
  children?: React.ReactNode;
}

const Tr = ({ children, style, rowIndex, ...props }: TrProps) => {
  const { contentWidth, rowHeight, columnCount, prefixWidths } = useTbodyContext();
  const span = useTableSpan();
  const totalColumns = span?.columnCount || columnCount;

  const isCovered = (col: number): boolean =>
    span ? span.isCovered(rowIndex, col) : false;

  const colSpanAt = (col: number) =>
    span ? span.spanFor(rowIndex, col) : DEFAULT_SPAN;

  const rowHeightForRow = (): number => {
    if (!span) return rowHeight;
    let maxSpan = 1;
    for (const cell of span.layout.cells) {
      if (cell.row === rowIndex && cell.rowSpan > maxSpan) {
        maxSpan = cell.rowSpan;
      }
    }
    return rowHeight * maxSpan;
  };

  let cursor = 0;
  const assigned = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const childProps = child.props as { colIndex?: number; colSpan?: number };

    if (childProps.colIndex !== undefined) {
      cursor = childProps.colIndex + (childProps.colSpan ?? 1);
      return child;
    }

    while (cursor < totalColumns && isCovered(cursor)) cursor++;
    const col = cursor;
    cursor = col + (childProps.colSpan ?? 1);
    return React.cloneElement(child, { colIndex: col } as Record<string, unknown>);
  });

  const contextValue = useMemo<TrContextValue>(
    () => ({ columnCount, prefixWidths, rowHeight, rowIndex, colSpanAt }),
    [columnCount, prefixWidths, rowHeight, rowIndex, span]
  );

  return (
    <TrContext.Provider value={contextValue}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: rowIndex * rowHeight,
          display: "flex",
          width: "100%",
          minWidth: contentWidth,
          height: rowHeightForRow(),
          borderBottom: "1px solid #e0e0e0",
          backgroundColor: rowIndex % 2 === 0 ? "#ffffff" : "#fafafa",
          boxSizing: "border-box",
          ...style,
        }}
        {...props}
      >
        {assigned}
      </div>
    </TrContext.Provider>
  );
};

export default Tr;
