import React from "react";

interface IProps {
  expanded: boolean;
  onToggle: () => void;
}

const ExpandButton = ({ expanded, onToggle }: IProps) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={expanded}
    aria-label={expanded ? "Collapse row" : "Expand row"}
    style={{
      flexShrink: 0,
      width: 24,
      height: 24,
      padding: 0,
      border: "none",
      background: "none",
      color: "inherit",
      fontSize: 10,
      lineHeight: 1,
      cursor: "pointer",
      transform: expanded ? "rotate(90deg)" : undefined,
      transition: "transform 0.15s",
    }}
  >
    ▶
  </button>
);

export default ExpandButton;
