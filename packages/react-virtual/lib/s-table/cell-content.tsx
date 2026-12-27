import React, { createElement } from "react";
import type { CellProps, CellRenderer, Column } from "./types";

export const TEXT_STYLE: React.CSSProperties = {
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const isComponent = (cell: object | ((...args: never[]) => unknown)): boolean =>
  typeof cell !== "function" || Boolean(cell.prototype?.isReactComponent);

// Calling the function here instead of using it as an element type keeps cells
// mounted when `cells` is written inline and recreated on every render.
const CustomCell = <T,>({ cell, props }: { cell: CellRenderer<T>; props: CellProps<T> }) =>
  isComponent(cell)
    ? createElement(cell as React.ComponentType<CellProps<T>>, props)
    : (cell as (props: CellProps<T>) => React.ReactNode)(props);

export const renderCellContent = <T,>(column: Column<T>, row: T, index: number) => {
  const text = column.text(row);
  if (!column.cell) return <span style={TEXT_STYLE}>{text}</span>;
  if (!column.isVisible(row)) return null;

  const name = typeof column.ui.cell === "string" ? column.ui.cell : undefined;
  const props: CellProps<T> = {
    value: column.value(row),
    text,
    row,
    index,
    column: column.key,
    options: column.ui.cellOptions ?? {},
  };
  return <CustomCell key={name} cell={column.cell} props={props} />;
};
