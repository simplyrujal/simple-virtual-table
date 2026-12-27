import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useTableActions, useTableResizable, useTableStore } from "./table";
import { buildPrefixWidths } from "./tbody";

interface TheadContextValue {
  columnCount: number;
  prefixWidths: number[];
  resizable: boolean;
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

const TheadChildren = ({ children }: { children?: React.ReactNode }) => {
  let currentCol = 0;
  return (
    <>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        const childColSpan = Math.max(
          1,
          Math.floor((child.props as { colSpan?: number }).colSpan ?? 1)
        );
        const colIndex = currentCol;
        currentCol += childColSpan;
        return React.cloneElement(child, { colIndex } as Record<string, unknown>);
      })}
    </>
  );
};

const Thead = ({ children, style, headerHeight = 50, ...props }: IProps) => {
  const contentWidth = useTableStore((s) => s.contentWidth);
  const columnCount = useTableStore((s) => s.columnCount);
  const columnWidths = useTableStore((s) => s.columnWidths);
  const resizable = useTableResizable();
  const { setColumnWidths, setHeaderHeight } = useTableActions();

  const { declaredWidths, maxWidths } = useMemo(() => {
    const widths: number[] = [];
    const maxWidths: (number | undefined)[] = [];
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      const thProps = child.props as {
        width?: number;
        maxWidth?: number;
        colSpan?: number;
      };
      const colSpan = Math.max(1, Math.floor(thProps.colSpan ?? 1));
      const totalWidth = thProps.width ?? 100;
      const widthPerCol = totalWidth / colSpan;
      for (let i = 0; i < colSpan; i++) {
        widths.push(widthPerCol);
        maxWidths.push(colSpan === 1 ? thProps.maxWidth : undefined);
      }
    });
    return { declaredWidths: widths, maxWidths };
  }, [children]);

  // Only re-apply when the declared widths actually change value, so user
  // resizes are preserved across re-renders that recreate the children.
  const declaredKey = useMemo(() => declaredWidths.join(","), [declaredWidths]);
  const appliedKeyRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (declaredWidths.length === 0) return;
    if (appliedKeyRef.current === declaredKey) return;
    appliedKeyRef.current = declaredKey;
    setColumnWidths(declaredWidths, maxWidths);
  }, [declaredKey, declaredWidths, maxWidths, setColumnWidths]);

  useLayoutEffect(() => {
    setHeaderHeight(headerHeight);
  }, [headerHeight, setHeaderHeight]);

  const prefixWidths = useMemo(
    () => buildPrefixWidths(columnWidths.length > 0 ? columnWidths : declaredWidths),
    [columnWidths, declaredWidths]
  );

  const contextValue = useMemo<TheadContextValue>(
    () => ({
      columnCount: columnCount || declaredWidths.length,
      prefixWidths,
      resizable,
    }),
    [columnCount, prefixWidths, resizable, declaredWidths]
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
        <TheadChildren>{children}</TheadChildren>
      </div>
    </TheadContext.Provider>
  );
};

Thead.displayName = "Thead";

export default Thead;
