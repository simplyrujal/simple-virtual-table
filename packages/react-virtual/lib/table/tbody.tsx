import React, { createContext, useContext, useMemo } from "react";
import { useTableStore } from "./table";

interface TbodyContextValue {
  contentWidth: number;
  rowHeight: number;
  columnWidths: number[];
  prefixWidths: number[];
  columnCount: number;
}

const TbodyContext = createContext<TbodyContextValue | null>(null);

export const useTbodyContext = (): TbodyContextValue => {
  const context = useContext(TbodyContext);
  if (!context) {
    throw new Error("Tr component must be used inside Tbody component");
  }
  return context;
};

export const buildPrefixWidths = (widths: number[]): number[] => {
  const prefix = new Array<number>(widths.length + 1);
  prefix[0] = 0;
  for (let i = 0; i < widths.length; i++) {
    prefix[i + 1] = prefix[i] + widths[i];
  }
  return prefix;
};

interface IProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children?:
    | React.ReactNode
    | ((startIndex: number, endIndex: number) => React.ReactNode);
}

const Tbody = ({ children, style, ...props }: IProps) => {
  const rowHeight = useTableStore((s) => s.rowHeight);
  const totalData = useTableStore((s) => s.totalData);
  const startIndex = useTableStore((s) => s.startIndex);
  const endIndex = useTableStore((s) => s.endIndex);
  const contentWidth = useTableStore((s) => s.contentWidth);
  const columnWidths = useTableStore((s) => s.columnWidths);
  const columnCount = useTableStore((s) => s.columnCount);

  const prefixWidths = useMemo(() => buildPrefixWidths(columnWidths), [columnWidths]);

  const contextValue: TbodyContextValue = useMemo(
    () => ({
      contentWidth,
      rowHeight,
      columnWidths,
      prefixWidths,
      columnCount,
    }),
    [contentWidth, rowHeight, columnWidths, prefixWidths, columnCount]
  );

  const rendered =
    typeof children === "function"
      ? children(startIndex, endIndex)
      : React.Children.count(children) > 0
        ? React.Children.toArray(children).slice(startIndex, endIndex)
        : children;

  return (
    <TbodyContext.Provider value={contextValue}>
      <div
        style={{
          position: "relative",
          height: totalData * rowHeight,
          width: "100%",
          minWidth: contentWidth,
          boxSizing: "border-box",
          ...style,
        }}
        {...props}
      >
        <RowIndexProvider value={startIndex}>{rendered}</RowIndexProvider>
      </div>
    </TbodyContext.Provider>
  );
};

const RowIndexContext = createContext(0);
export const RowIndexProvider = RowIndexContext.Provider;
export const useRowIndexBase = (): number => useContext(RowIndexContext);

export default Tbody;
