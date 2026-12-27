import React, { useEffectEvent, useLayoutEffect, useRef } from "react";
import { FullWidthProvider, useTableStore } from "../table/table";

interface IProps {
  top: number;
  /** Height shown now, which changes while the panel slides. */
  height: number;
  /** Height when open, if it is fixed. */
  fixedHeight?: number;
  /** Receives the content height. Omit when the height is fixed. */
  onMeasure?: (height: number) => void;
  children: React.ReactNode;
}

const BORDER = 1;

const DetailPanel = ({ top, height, fixedHeight, onMeasure, children }: IProps) => {
  const viewportWidth = useTableStore((s) => s.viewportWidth);
  const contentRef = useRef<HTMLDivElement>(null);
  const isMeasured = onMeasure !== undefined;

  const report = useEffectEvent(() => {
    const contentHeight = contentRef.current?.offsetHeight ?? 0;
    if (contentHeight > 0) onMeasure?.(contentHeight + BORDER);
  });

  useLayoutEffect(() => {
    if (!isMeasured || !contentRef.current) return;
    report();
    const observer = new ResizeObserver(() => report());
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [isMeasured]);

  return (
    <div
      data-row-detail
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        height,
        overflow: "clip",
        boxSizing: "border-box",
        borderBottom: `${BORDER}px solid #e0e0e0`,
        backgroundColor: "#ffffff",
      }}
    >
      <div
        ref={contentRef}
        style={{
          position: "sticky",
          left: 0,
          display: "flow-root",
          width: viewportWidth || "100%",
          height: fixedHeight === undefined ? undefined : fixedHeight - BORDER,
          overflow: fixedHeight === undefined ? undefined : "auto",
          boxSizing: "border-box",
          padding: "12px 16px",
        }}
      >
        <FullWidthProvider value={true}>{children}</FullWidthProvider>
      </div>
    </div>
  );
};

export default DetailPanel;
