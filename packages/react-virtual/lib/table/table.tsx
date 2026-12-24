import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  normalizeSpan,
  resolveRowSpans,
  type CellShape,
  type SpanCell,
  type SpanLayout,
} from "./spans";

export interface TableConfig {
  totalData: number | undefined;
  rowHeight: number;
  height: number;
  overscan: number;
  resizable: boolean;
}

export interface StoreState {
  scrollTop: number;
  headerHeight: number;
  contentWidth: number;
  columnWidths: number[];
  columnCount: number;
  rowSpans: SpanCell[];
}

export interface TableState extends StoreState {
  totalData: number;
  rowHeight: number;
  height: number;
  overscan: number;
  resizable: boolean;
  startIndex: number;
  endIndex: number;
}

export interface TableStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => StoreState;
  setScrollTop: (scrollTop: number) => void;
  setColumnWidths: (widths: number[]) => void;
  setColumnWidth: (index: number, width: number) => void;
  setHeaderHeight: (height: number) => void;
  registerRow: (rowIndex: number, shapes: CellShape[]) => () => void;
}

export interface CellSpanSource {
  rowSpan?: number;
  colSpan?: number;
}

export type GetCellSpan = (
  row: number,
  col: number
) => CellSpanSource | null | undefined;

export interface SpanContextValue {
  layout: SpanLayout;
  columnCount: number;
  isCovered: (row: number, col: number) => boolean;
  spanFor: (row: number, col: number) => { rowSpan: number; colSpan: number };
}

interface SpanSource {
  getCellSpan?: GetCellSpan;
  fallbackColumnCount: number;
}

const TableContext = createContext<TableStore | null>(null);
const SpanSourceContext = createContext<SpanSource>({ fallbackColumnCount: 0 });
const ConfigContext = createContext<TableConfig | null>(null);
export const TableConfigProvider = ConfigContext.Provider;

export const useSpanSource = (): SpanSource => useContext(SpanSourceContext);

const useStoreContext = (): TableStore => {
  const store = useContext(TableContext);
  if (!store) {
    throw new Error("Table components must be used within a Table provider");
  }
  return store;
};

export const useTableConfig = (): TableConfig => {
  const config = useContext(ConfigContext);
  if (!config) {
    throw new Error("Table components must be used within a Table provider");
  }
  return config;
};

export const useTableResizable = (): boolean => useTableConfig().resizable;

const calculateIndices = (s: StoreState, config: TableConfig) => {
  const { rowHeight, height, overscan, totalData = 0 } = config;
  const maxScrollTop = totalData * rowHeight + s.headerHeight - height;
  const scrollTop = Math.min(s.scrollTop, Math.max(0, maxScrollTop));
  const adjustedScrollTop = Math.max(0, scrollTop - s.headerHeight);
  const visibleStart = Math.floor(adjustedScrollTop / rowHeight);
  const visibleEnd = Math.ceil((adjustedScrollTop + height) / rowHeight);
  return {
    startIndex: Math.max(0, visibleStart - overscan),
    endIndex: Math.min(totalData, visibleEnd + overscan),
  };
};

const viewCache = new WeakMap<TableConfig, TableState & { source: StoreState }>();

const viewOf = (source: StoreState, config: TableConfig): TableState => {
  const cached = viewCache.get(config);
  if (cached?.source === source) return cached;
  const view = {
    ...source,
    ...config,
    totalData: config.totalData ?? 0,
    ...calculateIndices(source, config),
    source,
  };
  viewCache.set(config, view);
  return view;
};

export const useTableStore = <T,>(
  selector: (state: TableState) => T,
  configOverride?: TableConfig
): T => {
  const store = useStoreContext();
  const inherited = useTableConfig();
  const config = configOverride ?? inherited;
  const getSelection = () => selector(viewOf(store.getSnapshot(), config));
  return useSyncExternalStore(store.subscribe, getSelection, getSelection);
};

export const useTableActions = (): Pick<
  TableStore,
  "setColumnWidths" | "setColumnWidth" | "setHeaderHeight" | "registerRow"
> => useStoreContext();

const createTableStore = (): TableStore => {
  let state: StoreState = {
    scrollTop: 0,
    headerHeight: 0,
    contentWidth: 0,
    columnWidths: [],
    columnCount: 0,
    rowSpans: [],
  };
  const listeners = new Set<() => void>();
  const rows = new Map<number, CellShape[]>();

  const setState = (patch: Partial<StoreState>) => {
    const keys = Object.keys(patch) as (keyof StoreState)[];
    if (keys.every((key) => patch[key] === state[key])) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };

  const setColumnWidths = (columnWidths: number[]) =>
    setState({
      columnWidths,
      columnCount: columnWidths.length,
      contentWidth: columnWidths.reduce((sum, w) => sum + w, 0),
    });

  return {
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getSnapshot: () => state,
    setScrollTop: (scrollTop) => setState({ scrollTop }),
    setHeaderHeight: (headerHeight) => setState({ headerHeight }),
    setColumnWidths,
    setColumnWidth: (index, width) => {
      const next = state.columnWidths.slice();
      next[index] = width;
      setColumnWidths(next);
    },
    registerRow: (rowIndex, shapes) => {
      rows.set(rowIndex, shapes);
      setState({ rowSpans: resolveRowSpans(rows) });
      return () => {
        if (rows.get(rowIndex) !== shapes) return;
        rows.delete(rowIndex);
        setState({ rowSpans: resolveRowSpans(rows) });
      };
    },
  };
};

export interface TableProps {
  /** Only needed when `Tbody` is not given `data`. */
  totalData?: number;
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
  getCellSpan?: GetCellSpan;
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
  const storeRef = useRef<TableStore | null>(null);
  if (!storeRef.current) storeRef.current = createTableStore();
  const store = storeRef.current;

  const config = useMemo<TableConfig>(
    () => ({ totalData, rowHeight, height, overscan, resizable }),
    [totalData, rowHeight, height, overscan, resizable]
  );

  const fallbackColumnCount = countColumns(children);
  const spanSource = useMemo<SpanSource>(
    () => ({ getCellSpan, fallbackColumnCount }),
    [getCellSpan, fallbackColumnCount]
  );

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      store.setScrollTop(e.currentTarget.scrollTop);
    },
    [store]
  );

  return (
    <TableContext.Provider value={store}>
      <ConfigContext.Provider value={config}>
        <SpanSourceContext.Provider value={spanSource}>
          <div
            style={{
              border: "1px solid",
              borderRadius: "4px",
              ...containerStyle,
              height,
              width: "fit-content",
              maxWidth: containerStyle?.maxWidth ?? "100%",
              overflow: "auto",
              position: "relative",
            }}
            {...(containerClassName && { className: containerClassName })}
            onScroll={handleScroll}
          >
            {children}
          </div>
        </SpanSourceContext.Provider>
      </ConfigContext.Provider>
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
        total += normalizeSpan((th.props as { colSpan?: number }).colSpan);
      });
      return;
    }
    if (typeof props.children !== "function") total += countColumns(props.children);
  });
  return total;
};

export default Table;
