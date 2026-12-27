import React, { Fragment, useMemo } from "react";
import type { RowOffsets } from "../table/offsets";
import Table, { type TableProps } from "../table/table";
import Tbody from "../table/tbody";
import Thead from "../table/thead";
import BodyRow from "./body-row";
import { resolveColumns } from "./columns";
import DetailContent from "./detail-content";
import DetailPanel from "./detail-panel";
import { expandColumn, rowKeyOf } from "./expand";
import { renderHeaderCells } from "./header-cells";
import { indexRange } from "./layout";
import { createMergeModel, separateCells } from "./merge";
import type {
  CellRenderer,
  Column,
  RowAttributes,
  RowDetail,
  RowKey,
  SortState,
  TableSchema,
  UiSchema,
} from "./types";
import { useExpansion } from "./use-expansion";
import { useSortedRows } from "./use-sorted-rows";

export interface STableProps<T>
  extends Omit<TableProps, "children" | "totalData" | "getCellSpan" | "extraHeights"> {
  /** JSON Schema describing one row. */
  schema: TableSchema;
  uiSchema?: UiSchema<T>;
  data: readonly T[];
  /** Custom cells, referred to by name in `uiSchema`. */
  cells?: Record<string, CellRenderer<T>>;
  /** Field name or function that identifies a row. Defaults to `id`. */
  rowKey?: string | ((row: T, index: number) => RowKey);
  rowProps?: (row: T, index: number) => RowAttributes | undefined;
  /** Makes rows expandable. */
  detail?: RowDetail<T>;
  /** Controls which rows are open, by row key. */
  expanded?: readonly RowKey[];
  onExpandedChange?: (expanded: RowKey[]) => void;
  /** Controls sorting. `null` means unsorted. */
  sort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  /** Set when `data` already arrives sorted, for example from a server. */
  manualSort?: boolean;
  /** Locale for dates, numbers and sorting. */
  locale?: string;
  headerHeight?: number;
}

const useColumns = <T,>({
  schema,
  uiSchema,
  cells,
  locale,
  detail,
}: STableProps<T>) => {
  const allColumns = useMemo(
    () => resolveColumns({ schema, uiSchema, cells, locale }),
    [schema, uiSchema, cells, locale]
  );
  const hasDetail = detail !== undefined;
  const columns = useMemo<Column<T>[]>(() => {
    const visible = allColumns.filter(({ hidden }) => !hidden);
    return hasDetail ? [expandColumn, ...visible] : visible;
  }, [allColumns, hasDetail]);
  return { allColumns, columns };
};

const useMerge = <T,>(
  columns: readonly Column<T>[],
  rows: readonly T[],
  offsets: RowOffsets
) => {
  const buildMerge = useMemo(() => createMergeModel(columns, rows), [columns, rows]);
  return useMemo(() => buildMerge?.(offsets), [buildMerge, offsets]);
};

const STable = <T,>(props: STableProps<T>) => {
  const { data, uiSchema, rowKey, rowProps, detail, rowHeight = 40, headerHeight = 50 } = props;
  const { sort: controlledSort, onSortChange, manualSort, locale } = props;
  const { allColumns, columns } = useColumns(props);
  const { rows, sort, toggleSort } = useSortedRows({
    data,
    columns: allColumns,
    initial: uiSchema?.sort,
    sort: controlledSort,
    onSortChange,
    manualSort,
    locale,
  });
  const { openRows, expanded, extraHeights, offsets, loader, toggle, measure } = useExpansion({
    rows,
    rowHeight,
    rowKey,
    detail,
    expanded: props.expanded,
    onExpandedChange: props.onExpandedChange,
  });
  const merge = useMerge(columns, rows, offsets);

  const renderDetail = (index: number) => {
    const key = openRows.get(index);
    if (!detail || key === undefined) return null;
    const { height } = detail;
    return (
      <DetailPanel
        top={offsets.top(index) + rowHeight}
        height={extraHeights.get(index) ?? 0}
        fixedHeight={typeof height === "function" ? height(rows[index]) : height}
        onMeasure={height === undefined ? (next) => measure(key, next) : undefined}
      >
        <DetailContent
          detail={detail}
          row={rows[index]}
          index={index}
          id={key}
          isOpen={expanded.has(key)}
          loader={loader}
        />
      </DetailPanel>
    );
  };

  const renderRows = (startIndex: number, endIndex: number) => {
    const merged = merge?.cellsIn(startIndex, endIndex);
    return indexRange(startIndex, endIndex).map((index) => {
      const row = rows[index];
      const key = rowKeyOf(row, index, rowKey);
      return (
        <Fragment key={key}>
          <BodyRow
            index={index}
            rows={rows}
            columns={columns}
            cells={merged ? (merged.get(index) ?? []) : separateCells(columns.length, index)}
            rowHeight={rowHeight}
            headerHeight={headerHeight}
            attributes={rowProps?.(row, index)}
            expandable={detail !== undefined && (detail.canExpand?.(row) ?? true)}
            expanded={expanded.has(key)}
            onToggle={() => toggle(key)}
          />
          {renderDetail(index)}
        </Fragment>
      );
    });
  };

  return (
    <Table
      height={props.height}
      rowHeight={rowHeight}
      overscan={props.overscan}
      resizable={props.resizable}
      fullWidth={props.fullWidth}
      containerStyle={props.containerStyle}
      containerClassName={props.containerClassName}
      totalData={rows.length}
      getCellSpan={merge?.getCellSpan}
      extraHeights={extraHeights}
    >
      <Thead headerHeight={headerHeight}>{renderHeaderCells(columns, sort, toggleSort)}</Thead>
      <Tbody>{renderRows}</Tbody>
    </Table>
  );
};

export default STable;
