import React from "react";
import { useTheadContext } from "./thead";

interface IProps extends React.HTMLAttributes<HTMLDivElement> {
  colIndex?: number;
  width?: number;
  colSpan?: number;
}

const Th = ({
  children,
  style,
  colIndex,
  width = 100,
  colSpan = 1,
  ...props
}: IProps) => {
  const { columnCount, prefixWidths } = useTheadContext();

  const col = colIndex ?? 0;
  const end = Math.min(col + colSpan, prefixWidths.length - 1);
  const start = Math.min(col, prefixWidths.length - 1);
  const effectiveWidth = prefixWidths.length > 1 ? prefixWidths[end] - prefixWidths[start] : width;

  return (
    <div
      style={{
        width: effectiveWidth,
        borderRight:
          columnCount > 0 && col + colSpan - 1 < columnCount - 1
            ? "1px solid #e0e0e0"
            : "none",
        display: "flex",
        alignItems: "center",
        userSelect: "none",
        flexShrink: 0,
        flexGrow: 0,
        boxSizing: "border-box",
        textAlign: "left",
        padding: "8px 16px",
        fontWeight: "600",
        fontSize: "14px",
        position: "relative",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default Th;
