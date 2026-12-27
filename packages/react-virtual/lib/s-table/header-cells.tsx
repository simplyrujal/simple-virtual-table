import React from "react";
import Th from "../table/th";
import { TEXT_STYLE } from "./cell-content";
import { DEFAULT_WIDTH, JUSTIFY } from "./layout";
import SortButton from "./sort-button";
import type { Column, SortState } from "./types";

// Returns elements instead of being a component because `Thead` reads the
// widths from its direct `Th` children.
export const renderHeaderCells = <T,>(
  columns: readonly Column<T>[],
  sort: SortState | null,
  onToggleSort: (key: string) => void
) =>
  columns.map(({ key, title, description, sortable, align, ui }) => (
    <Th
      key={key}
      width={ui.width ?? DEFAULT_WIDTH}
      minWidth={ui.minWidth}
      maxWidth={ui.maxWidth}
      title={description}
      style={{ justifyContent: JUSTIFY[align] }}
    >
      {sortable ? (
        <SortButton
          title={title}
          direction={sort?.key === key ? sort.direction : undefined}
          onToggle={() => onToggleSort(key)}
        />
      ) : (
        <span style={TEXT_STYLE}>{title}</span>
      )}
    </Th>
  ));
