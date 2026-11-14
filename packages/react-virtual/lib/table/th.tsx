import React, { useCallback, useRef, useState } from "react";
import { useTheadContext } from "./thead";
import { useTableActions } from "./table";

interface IProps extends React.HTMLAttributes<HTMLDivElement> {
  colIndex?: number;
  width?: number;
  colSpan?: number;
  minWidth?: number;
  maxWidth?: number;
}

const Th = ({
  children,
  style,
  colIndex,
  width = 100,
  colSpan = 1,
  minWidth = 50,
  maxWidth,
  ...props
}: IProps) => {
  const { columnCount, prefixWidths, resizable } = useTheadContext();
  const { setColumnWidth } = useTableActions();
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const col = colIndex ?? 0;
  const end = Math.min(col + colSpan, prefixWidths.length - 1);
  const start = Math.min(col, prefixWidths.length - 1);
  const effectiveWidth =
    prefixWidths.length > 1 ? prefixWidths[end] - prefixWidths[start] : width;

  const isResizable = resizable && colSpan === 1 && col + colSpan - 1 < columnCount - 1;

  const clamp = useCallback(
    (next: number) => Math.min(maxWidth ?? Number.POSITIVE_INFINITY, Math.max(minWidth, next)),
    [minWidth, maxWidth]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isResizable) return;
      e.preventDefault();
      e.stopPropagation();
      dragRef.current = { startX: e.clientX, startWidth: effectiveWidth };
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [isResizable, effectiveWidth]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const delta = e.clientX - drag.startX;
      setColumnWidth(col, clamp(Math.round(drag.startWidth + delta)));
    },
    [col, setColumnWidth, clamp]
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isResizable) return;
      const step = e.shiftKey ? 25 : 10;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? step : -step;
        setColumnWidth(col, clamp(effectiveWidth + delta));
      }
    },
    [isResizable, col, effectiveWidth, setColumnWidth, clamp]
  );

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
      {isResizable && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize column"
          aria-valuenow={Math.round(effectiveWidth)}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          tabIndex={0}
          data-resize-handle
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          style={{
            position: "absolute",
            top: 0,
            right: -4,
            width: 8,
            height: "100%",
            cursor: "col-resize",
            zIndex: 20,
            touchAction: "none",
            backgroundColor: dragging ? "rgba(100,108,255,0.35)" : "transparent",
            transition: dragging ? "none" : "background-color 0.15s",
          }}
        />
      )}
    </div>
  );
};

export default Th;
