import React from "react";
import type { SortDirection } from "./types";

interface IProps {
  title: string;
  direction: SortDirection | undefined;
  onToggle: () => void;
}

const ARROW = { asc: "▲", desc: "▼" };
const LABEL = { asc: "sorted ascending", desc: "sorted descending" };

const SortButton = ({ title, direction, onToggle }: IProps) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={`${title}, ${direction ? LABEL[direction] : "not sorted"}`}
    style={{
      display: "flex",
      alignItems: "center",
      gap: 6,
      minWidth: 0,
      padding: 0,
      border: "none",
      background: "none",
      color: "inherit",
      font: "inherit",
      cursor: "pointer",
    }}
  >
    <span
      style={{
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {title}
    </span>
    <span aria-hidden="true" style={{ fontSize: 10, opacity: direction ? 1 : 0.35 }}>
      {direction ? ARROW[direction] : "↕"}
    </span>
  </button>
);

export default SortButton;
