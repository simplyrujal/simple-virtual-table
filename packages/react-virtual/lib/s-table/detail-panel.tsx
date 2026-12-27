import React, { useEffectEvent, useLayoutEffect, useRef } from "react";
import { FullWidthProvider } from "../table/table";

interface IProps {
  top: number;
  height: number;
  /** Receives the content height. Omit when the height is fixed. */
  onMeasure?: (height: number) => void;
  children: React.ReactNode;
}

const BORDER = 1;

const DetailPanel = ({ top, height, onMeasure, children }: IProps) => {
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
        overflow: isMeasured ? "hidden" : "auto",
        boxSizing: "border-box",
        borderBottom: `${BORDER}px solid #e0e0e0`,
        backgroundColor: "#ffffff",
      }}
    >
      <div
        ref={contentRef}
        style={{ display: "flow-root", boxSizing: "border-box", padding: "12px 16px" }}
      >
        <FullWidthProvider value={true}>{children}</FullWidthProvider>
      </div>
    </div>
  );
};

export default DetailPanel;
