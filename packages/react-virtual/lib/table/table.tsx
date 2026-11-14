import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  buildSpanLayout,
  normalizeSpan,
  type SpanLayout,
} from "./spans";

export interface TableState {
  totalData: number;
  rowHeight: number;
  height: number;
  scrollTop: number;
  headerHeight: number;
  contentWidth: number;
  columnWidths: number[];
  overscan: number;
  startIndex: number;
  endIndex: number;
  columnCount: number;
  resizable: boolean;
}

export interface TableStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => TableState;
  setState: (
    patch: Partial<TableState> | ((state: TableState) => Partial<TableState>)
  ) => void;
  setColumnWidths: (widths: number[]) => void;
  setColumnWidth: (index: number, width: number) => void;
  setHeaderHeight: (height: number) => void;
}

export interface CellSpanSource {
  rowSpan?: number;
  colSpan?: number;
}

export interface SpanContextValue {
  layout: SpanLayout;
  columnCount: number;
  isCovered: (row: number, col: number) => boolean;
  spanFor: (row: number, col: number) => { rowSpan: number; colSpan: number };
}

const TableContext = createContext<TableStore | null>(null);
const ResizableContext = createContext(false);
export const useTableResizable = (): boolean => useContext(ResizableContext);
const SpanContext = createContext<SpanContextValue | null>(null);

export const useTableStore = <T,>(selector: (state: TableState) => T): T => {
  const store = useContext(TableContext);
  if (!store) {
    throw new Error("Table components must be used within a Table provider");
  }
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getSnapshot()),
    () => selector(store.getSnapshot())
  );
};

export const useTableActions = (): Pick<
  TableStore,
  "setColumnWidths" | "setColumnWidth" | "setHeaderHeight"
> => {
  const store = useContext(TableContext);
  if (!store) {
    throw new Error("Table components must be used within a Table provider");
  }
  return {
    setColumnWidths: store.setColumnWidths,
    setColumnWidth: store.setColumnWidth,
    setHeaderHeight: store.setHeaderHeight,
  };
};

export const useTableSpan = (): SpanContextValue | null =>
  useContext(SpanContext);

const sameState = (a: TableState, b: TableState): boolean => {
  const keys = Object.keys(a) as (keyof TableState)[];
  for (const key of keys) {
    if (a[key] !== b[key]) return false;
  }
  return true;
};

const calculateIndices = (s: TableState) => {
  const adjustedScrollTop = Math.max(0, s.scrollTop - s.headerHeight);
  const visibleStart = Math.floor(adjustedScrollTop / s.rowHeight);
  const visibleEnd = Math.ceil((adjustedScrollTop + s.height) / s.rowHeight);
  return {
    startIndex: Math.max(0, visibleStart - s.overscan),
    endIndex: Math.min(s.totalData, visibleEnd + s.overscan),
  };
};

const DERIVED_KEYS: (keyof TableState)[] = [
  "scrollTop",
  "height",
  "rowHeight",
  "totalData",
  "overscan",
  "headerHeight",
];

export const useTableContext = (): TableState & {
  setColumnWidths: (widths: number[]) => void;
} => {
  const store = useContext(TableContext);
  if (!store) {
    throw new Error("Table components must be used within a Table provider");
  }
  return { ...store.getSnapshot(), setColumnWidths: store.setColumnWidths };
};

export interface TableProps {
  totalData: number;
  rowHeight?: number;
  height?: number;
  containerStyle?: Omit<
    React.CSSProperties,
    "width" | "height" | "position" | "overflow"
  >;
  overscan?: number;
  children: ReactNode;
  containerClassName?: string;
  resizable?: boolean;
  getCellSpan?: (row: number, col: number) => CellSpanSource | null | undefined;
}

const Table = ({
  totalData,
  rowHeight = 40,
  children,
  height = 400,
  overscan = 5,
  containerStyle,
  containerClassName,
  resizable = false,
  getCellSpan,
}: TableProps) => {
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<TableStore | null>(null);

  if (!storeRef.current) {
    let state: TableState = {
      totalData,
      rowHeight,
      height,
      overscan,
      scrollTop: 0,
      headerHeight: 0,
      contentWidth: 0,
      columnWidths: [],
      startIndex: 0,
      endIndex: 0,
      columnCount: 0,
      resizable: false,
    };

    const listeners = new Set<() => void>();

    const { startIndex, endIndex } = calculateIndices(state);
    state = { ...state, startIndex, endIndex };

    storeRef.current = {
      subscribe: (l) => {
        listeners.add(l);
        return () => listeners.delete(l);
      },
      getSnapshot: () => state,
      setState: (patch) => {
        const nextPartial = typeof patch === "function" ? patch(state) : patch;
        const nextState = { ...state, ...nextPartial };

        if (DERIVED_KEYS.some((key) => nextPartial[key] !== undefined)) {
          const indices = calculateIndices(nextState);
          nextState.startIndex = indices.startIndex;
          nextState.endIndex = indices.endIndex;
        }

        if (nextPartial.columnWidths !== undefined) {
          nextState.contentWidth = nextState.columnWidths.reduce(
            (sum, w) => sum + w,
            0
          );
          nextState.columnCount = nextState.columnWidths.length;
        }

        if (sameState(state, nextState)) return;

        state = nextState;
        listeners.forEach((l) => l());
      },
      setColumnWidths: (widths) => {
        storeRef.current?.setState({ columnWidths: widths });
      },
      setColumnWidth: (index, width) => {
        const store = storeRef.current;
        if (!store) return;
        const current = store.getSnapshot().columnWidths;
        const next = current.slice();
        next[index] = width;
        store.setState({ columnWidths: next });
      },
      setHeaderHeight: (height) => {
        storeRef.current?.setState({ headerHeight: height });
      },
    };
  }

  const store = storeRef.current!;

  useEffect(() => {
    store.setState({ totalData, rowHeight, height, overscan, resizable });
  }, [totalData, rowHeight, height, overscan, resizable, store]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      store.setState({ scrollTop: e.currentTarget.scrollTop });
    },
    [store]
  );

  return (
    <TableContext.Provider value={store}>
      <ResizableContext.Provider value={resizable}>
      <TableSpanProvider
        store={store}
        getCellSpan={getCellSpan}
        fallbackColumnCount={countColumns(children)}
      >
        <div
          style={{
            height,
            width: "fit-content",
            maxWidth: "100%",
            overflow: "auto",
            position: "relative",
            ...containerStyle,
            border: "1px solid",
            borderRadius: "4px",
          }}
          {...(containerClassName && { className: containerClassName })}
          ref={scrollElementRef}
          onScroll={handleScroll}
        >
          {children}
        </div>
      </TableSpanProvider>
      </ResizableContext.Provider>
    </TableContext.Provider>
  );
};

const countColumns = (children: ReactNode): number => {
  let total = 0;
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { children?: ReactNode; colSpan?: number };
    if ((child.type as { displayName?: string })?.displayName === "Thead" && props.children !== undefined) {
      React.Children.forEach(props.children, (th) => {
        if (!React.isValidElement(th)) return;
        total += Math.max(1, Math.floor((th.props as { colSpan?: number }).colSpan ?? 1));
      });
      return;
    }
    total += countColumns(props.children);
  });
  return total;
};

interface TableSpanProviderProps {
  store: TableStore;
  getCellSpan?: (row: number, col: number) => CellSpanSource | null | undefined;
  fallbackColumnCount: number;
  children: ReactNode;
}

const TableSpanProvider = ({
  store,
  getCellSpan,
  fallbackColumnCount,
  children,
}: TableSpanProviderProps) => {
  const startIndex = useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot().startIndex,
    () => store.getSnapshot().startIndex
  );
  const endIndex = useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot().endIndex,
    () => store.getSnapshot().endIndex
  );
  const columnCount = useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot().columnCount,
    () => store.getSnapshot().columnCount
  );

  const layout = useMemo<SpanLayout>(() => {
    const columns = columnCount || fallbackColumnCount;
    if (!getCellSpan || columns === 0) {
      return { cells: [], covered: new Set<number>() };
    }
    return buildSpanLayout({
      startIndex,
      endIndex,
      columnCount: columns,
      resolve: (row, col) => {
        const result = getCellSpan(row, col);
        if (!result) return null;
        return {
          rowSpan: normalizeSpan(result.rowSpan),
          colSpan: normalizeSpan(result.colSpan),
        };
      },
    });
  }, [getCellSpan, columnCount, fallbackColumnCount, startIndex, endIndex]);

  const effectiveColumns = columnCount || fallbackColumnCount;

  const value = useMemo<SpanContextValue>(
    () => ({
      layout,
      columnCount: effectiveColumns,
      isCovered: (row, col) =>
        layout.covered.has(row * Math.max(1, effectiveColumns) + col),
      spanFor: (row, col) => {
        const cell = layout.cells.find((c) => c.row === row && c.col === col);
        return cell
          ? { rowSpan: cell.rowSpan || 1, colSpan: cell.colSpan || 1 }
          : { rowSpan: 1, colSpan: 1 };
      },
    }),
    [layout, effectiveColumns]
  );

  return <SpanContext.Provider value={value}>{children}</SpanContext.Provider>;
};

export { normalizeSpan };
export default Table;
