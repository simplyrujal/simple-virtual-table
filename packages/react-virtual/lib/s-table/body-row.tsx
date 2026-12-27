import React from "react";
import Td from "../table/td";
import Tr from "../table/tr";
import BodyCell from "./body-cell";
import { EXPAND_KEY, isRowClick } from "./expand";
import ExpandButton from "./expand-button";
import { JUSTIFY } from "./layout";
import type { PlacedCell } from "./merge";
import type { Column, RowAttributes } from "./types";

interface IProps<T> {
  index: number;
  rows: readonly T[];
  columns: readonly Column<T>[];
  cells: readonly PlacedCell[];
  rowHeight: number;
  headerHeight: number;
  attributes?: RowAttributes;
  expandable: boolean;
  expanded: boolean;
  onToggle: () => void;
}

const BodyRow = <T,>({
  index,
  rows,
  columns,
  cells,
  rowHeight,
  headerHeight,
  attributes = {},
  expandable,
  expanded,
  onToggle,
}: IProps<T>) => {
  const { style, onClick, ...rest } = attributes;
  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (expandable && isRowClick(event)) onToggle();
  };

  return (
    <Tr
      rowIndex={index}
      {...rest}
      onClick={handleClick}
      style={{ height: rowHeight, cursor: expandable ? "pointer" : undefined, ...style }}
    >
      {cells.map((placed) => {
        const { col, colSpan, owner } = placed;
        const column = columns[col];
        if (column.key === EXPAND_KEY) {
          return (
            <Td key={column.key} colIndex={col} style={{ justifyContent: JUSTIFY.center }}>
              {expandable && <ExpandButton expanded={expanded} onToggle={onToggle} />}
            </Td>
          );
        }
        return (
          <BodyCell
            key={column.key}
            colIndex={col}
            colSpan={colSpan}
            column={column}
            placed={placed}
            row={rows[owner]}
            index={index}
            rowHeight={rowHeight}
            headerHeight={headerHeight}
          />
        );
      })}
    </Tr>
  );
};

export default BodyRow;
