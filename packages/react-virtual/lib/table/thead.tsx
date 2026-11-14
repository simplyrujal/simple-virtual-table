import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
} from "react";
import { useTableActions, useTableStore } from "./table";
import { buildPrefixWidths } from "./tbody";

interface TheadContextValue {
  columnCount: number;
  prefixWidths: number[];
}

const TheadContext = createContext<TheadContextValue | null>(null);

export const useTheadContext = (): TheadContextValue => {
  const context = useContext(TheadContext);
  if (!context) {
    throw new Error("Th component must be used inside Thead component");
  }
  return context;
};

interface IProps extends React.HTMLAttributes<HTMLDivElement> {
  headerHeight?: number;
  children?: React.ReactNode;
}

const Thead = ({ children, style, headerHeight = 50, ...props }: IProps) => {
  const contentWidth = useTableStore((s) => s.contentWidth);
  const columnCount = useTableStore((s) => s.columnCount);
  const columnWidths = useTableStore((s) => s.columnWidths);
  const { setColumnWidths, setHeaderHeight } = useTableActions();

  const declaredWidths = useMemo(() => {
    const widths: number[] = [];
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      const thProps = child.props as { width?: number; colSpan?: number };
      const colSpan = Math.max(1, Math.floor(thProps.colSpan ?? 1));
      const totalWidth = thProps.width ?? 100;
      const widthPerCol = totalWidth / colSpan;
      for (let i = 0; i < colSpan; i++) widths.push(widthPerCol);
    });
    return widths;
  }, [children]);

  useLayoutEffect(() => {
    if (declaredWidths.length > 0) setColumnWidths(declaredWidths);
  }, [declaredWidths, setColumnWidths]);

  useLayoutEffect(() => {
    setHeaderHeight(headerHeight);
  }, [headerHeight, setHeaderHeight]);

  const prefixWidths = useMemo(() => buildPrefixWidths(columnWidths), [columnWidths]);

  const contextValue = useMemo<TheadContextValue>(
    () => ({ columnCount, prefixWidths }),
    [columnCount, prefixWidths]
  );

  return (
    <TheadContext.Provider value={contextValue}>
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          display: "flex",
          height: headerHeight,
          width: "100%",
          minWidth: contentWidth,
          boxSizing: "border-box",
          backgroundColor: "#f5f5f5",
          borderBottom: "2px solid #ddd",
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    </TheadContext.Provider>
  );
};

Thead.displayName = "Thead";

export default Thead;
