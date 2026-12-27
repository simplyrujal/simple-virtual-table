import React from "react";
import Td from "../table/td";
import { renderCellContent } from "./cell-content";
import { JUSTIFY, stripeColor } from "./layout";
import type { PlacedCell } from "./merge";
import type { Column } from "./types";

interface IProps<T> {
  column: Column<T>;
  placed: PlacedCell;
  /** Row that fills the cell. */
  row: T;
  index: number;
  headerHeight: number;
  /** Assigned by `Tr`. */
  colIndex?: number;
  colSpan?: number;
}

const BodyCell = <T,>({
  column,
  placed,
  row,
  index,
  headerHeight,
  colIndex,
  colSpan,
}: IProps<T>) => {
  const { rowSpan, className, style } = column.ui;
  const content = renderCellContent(column, row, placed.owner);
  const base: React.CSSProperties = {
    justifyContent: JUSTIFY[column.align],
    ...(placed.owner !== index && { backgroundColor: stripeColor(placed.owner) }),
  };
  if (rowSpan === undefined) {
    return (
      <Td colIndex={colIndex} colSpan={colSpan} className={className} style={{ ...base, ...style }}>
        {content}
      </Td>
    );
  }

  // `sticky` keeps the content of a tall merged cell on screen. It needs
  // `overflow: clip` because `hidden` would stop it from working.
  return (
    <Td
      colIndex={colIndex}
      colSpan={colSpan}
      className={className}
      style={{ ...base, overflow: "clip", ...style }}
    >
      <div
        style={{
          position: "sticky",
          top: headerHeight,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          minWidth: 0,
        }}
      >
        {content}
      </div>
    </Td>
  );
};

export default BodyCell;
