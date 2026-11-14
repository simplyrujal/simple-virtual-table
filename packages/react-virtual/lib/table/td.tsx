import React from "react";
import { useTrContext } from "./tr";

interface IProps extends React.HTMLAttributes<HTMLDivElement> {
  colIndex?: number;
  colSpan?: number;
  rowSpan?: number;
}

const Td = ({
  children,
  style,
  colIndex,
  colSpan = 1,
  rowSpan = 1,
  ...props
}: IProps) => {
  const { columnCount, prefixWidths, rowHeight, colSpanAt } = useTrContext();

  const col = colIndex ?? 0;
  const resolved = colSpanAt(col);
  const effectiveRowSpan = resolved.rowSpan || rowSpan;
  const effectiveColSpan = resolved.colSpan || colSpan;

  const hasWidths = prefixWidths.length > 1;
  const end = Math.min(col + effectiveColSpan, prefixWidths.length - 1);
  const start = Math.min(col, prefixWidths.length - 1);
  const width = hasWidths ? prefixWidths[end] - prefixWidths[start] : undefined;

  return (
    <div
      style={{
        width,
        minWidth: width === undefined ? 100 : undefined,
        height: rowHeight * effectiveRowSpan,
        padding: "8px 16px",
        fontSize: "14px",
        borderRight:
          columnCount > 0 && col + effectiveColSpan - 1 < columnCount - 1
            ? "1px solid #e0e0e0"
            : "none",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        boxSizing: "border-box",
        backgroundColor: "inherit",
        zIndex: effectiveRowSpan > 1 ? 1 : "auto",
        flexShrink: 0,
        flexGrow: 0,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default Td;
