import React from "react";
import { normalizeSpan } from "./spans";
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
  const { columnCount, prefixWidths, rowHeight, rowsBelow, spanAt, gapStart } = useTrContext();

  const col = colIndex ?? 0;
  const resolved = spanAt(col);
  const effectiveColSpan =
    resolved.colSpan > 1 ? resolved.colSpan : normalizeSpan(colSpan);
  const effectiveRowSpan = Math.min(
    resolved.rowSpan > 1 ? resolved.rowSpan : normalizeSpan(rowSpan),
    Math.max(1, rowsBelow)
  );

  const hasWidths = prefixWidths.length > 1;
  const end = Math.min(col + effectiveColSpan, prefixWidths.length - 1);
  const start = Math.min(col, prefixWidths.length - 1);
  const width = hasWidths ? prefixWidths[end] - prefixWidths[start] : undefined;

  const gapStartOffset = prefixWidths[Math.min(gapStart(col), start)] ?? 0;
  const gap = hasWidths ? prefixWidths[start] - gapStartOffset : 0;

  return (
    <div
      style={{
        width,
        marginLeft: gap || undefined,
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
