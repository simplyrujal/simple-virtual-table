import React, { createContext, useContext, useMemo } from "react";
import type { RowOffsets } from "./offsets";
import { buildSpanLayout, normalizeSpan, pinnedRows } from "./spans";
import {
  TableConfigProvider,
  useSpanSource,
  useTableConfig,
  useTableStore,
  type SpanContextValue,
  type TableConfig,
} from "./table";

interface TbodyContextValue {
  contentWidth: number;
  rowHeight: number;
  offsets: RowOffsets;
  totalData: number;
  prefixWidths: number[];
  columnCount: number;
  span: SpanContextValue | null;
}

const TbodyContext = createContext<TbodyContextValue | null>(null);
const RowIndexContext = createContext<number | null>(null);

export const useRowIndex = (): number | null => useContext(RowIndexContext);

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

type DivProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children">;

export interface DataTbodyProps<T> extends DivProps {
  data: readonly T[];
  children: (row: T, index: number) => React.ReactNode;
}

type WindowRenderer = (startIndex: number, endIndex: number) => React.ReactNode;

export interface WindowTbodyProps extends DivProps {
  data?: undefined;
  children?: React.ReactNode | WindowRenderer;
}

export type TbodyProps<T> = DataTbodyProps<T> | WindowTbodyProps;

interface TbodyComponent {
  <T>(props: DataTbodyProps<T>): React.ReactElement;
  (props: WindowTbodyProps): React.ReactElement;
}

const useSpanLayout = (
  config: TableConfig,
  data: unknown
): SpanContextValue | null => {
  const { getCellSpan, fallbackColumnCount } = useSpanSource();
  const startIndex = useTableStore((s) => s.startIndex, config);
  const endIndex = useTableStore((s) => s.endIndex, config);
  const registeredColumns = useTableStore((s) => s.columnCount, config);
  const columnCount = registeredColumns || fallbackColumnCount;

  return useMemo(() => {
    if (!getCellSpan || columnCount === 0) return null;
    const layout = buildSpanLayout({
      startIndex,
      endIndex,
      columnCount,
      resolve: (row, col) => {
        const result = getCellSpan(row, col);
        if (!result) return null;
        return {
          rowSpan: normalizeSpan(result.rowSpan),
          colSpan: normalizeSpan(result.colSpan),
        };
      },
    });
    return {
      layout,
      columnCount,
      isCovered: (row, col) =>
        col < columnCount && layout.covered.has(row * columnCount + col),
      spanFor: (row, col) =>
        layout.cells.find((c) => c.row === row && c.col === col) ?? {
          rowSpan: 1,
          colSpan: 1,
        },
    };
  }, [getCellSpan, columnCount, startIndex, endIndex, data]);
};

const renderRow = (node: React.ReactNode, index: number) => {
  const key = React.isValidElement(node) ? node.key : null;
  return (
    <RowIndexContext.Provider key={key ?? index} value={index}>
      {node}
    </RowIndexContext.Provider>
  );
};

const range = (start: number, end: number): number[] =>
  Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);

const countRows = (
  data: readonly unknown[] | undefined,
  children: unknown,
  totalData: number | undefined
): number => {
  if (data) return data.length;
  if (totalData !== undefined) return totalData;
  if (typeof children === "function") {
    throw new Error("Pass `data` to Tbody, or `totalData` to Table");
  }
  return React.Children.toArray(children as React.ReactNode).length;
};

const Tbody: TbodyComponent = <T,>(props: TbodyProps<T>) => {
  const { data, children, style, ...rest } = props;
  const tableConfig = useTableConfig();
  const totalData = countRows(data, children, tableConfig.totalData);
  const config = useMemo(
    () => ({ ...tableConfig, totalData }),
    [tableConfig, totalData]
  );

  const { rowHeight, offsets } = config;
  const startIndex = useTableStore((s) => s.startIndex, config);
  const endIndex = useTableStore((s) => s.endIndex, config);
  const contentWidth = useTableStore((s) => s.contentWidth, config);
  const columnWidths = useTableStore((s) => s.columnWidths, config);
  const columnCount = useTableStore((s) => s.columnCount, config);
  const pinnedKey = useTableStore(
    (s) => pinnedRows(s.rowSpans, s.startIndex).join(),
    config
  );
  const span = useSpanLayout(config, data);

  const prefixWidths = useMemo(() => buildPrefixWidths(columnWidths), [columnWidths]);

  const contextValue = useMemo<TbodyContextValue>(
    () => ({ contentWidth, rowHeight, offsets, totalData, prefixWidths, columnCount, span }),
    [contentWidth, rowHeight, offsets, totalData, prefixWidths, columnCount, span]
  );

  const renderRows = (): React.ReactNode => {
    if (props.data !== undefined) {
      const { data: rows, children: renderItem } = props as DataTbodyProps<T>;
      const pinned = pinnedKey ? pinnedKey.split(",").map(Number) : [];
      return [...pinned, ...range(startIndex, endIndex)]
        .filter((index) => index < rows.length)
        .map((index) => renderRow(renderItem(rows[index], index), index));
    }
    const content = props.children as WindowTbodyProps["children"];
    if (typeof content === "function") return content(startIndex, endIndex);
    return React.Children.toArray(content)
      .slice(startIndex, endIndex)
      .map((node, i) => renderRow(node, startIndex + i));
  };

  return (
    <TableConfigProvider value={config}>
      <TbodyContext.Provider value={contextValue}>
        <div
          style={{
            position: "relative",
            height: offsets.top(totalData),
            width: "100%",
            minWidth: contentWidth,
            boxSizing: "border-box",
            ...style,
          }}
          {...rest}
        >
          {renderRows()}
        </div>
      </TbodyContext.Provider>
    </TableConfigProvider>
  );
};

export default Tbody;
