import type { CellHandle, CellRegistry } from "./context";
import { placeCells } from "./spans";

const byDomOrder = (a: CellHandle, b: CellHandle): number => {
  const position = a.element!.compareDocumentPosition(b.element!);
  return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
};

// Cells register in DOM order while their row is being created, so their first
// position comes from a running cursor. Once the row is mounted, positions come
// from a derived map that tracks added, removed and re-spanned cells.
export class CellList<T extends CellHandle> implements CellRegistry<T> {
  #cells: T[] = [];
  #initial = new Map<T, number>();
  #cursor = 0;
  #ready = $state(false);
  #version = $state(0);
  #isTaken: (col: number) => boolean;
  #columns = $derived.by(() => {
    const cols = placeCells(this.cells, this.#isTaken);
    return new Map(this.#cells.map((cell, i) => [cell, cols[i]]));
  });

  constructor(isTaken: (col: number) => boolean) {
    this.#isTaken = isTaken;
  }

  get cells(): readonly T[] {
    this.#version;
    return this.#cells;
  }

  add(cell: T) {
    this.#cells.push(cell);
    while (cell.colIndex === undefined && this.#isTaken(this.#cursor)) this.#cursor++;
    const col = cell.colIndex ?? this.#cursor;
    this.#initial.set(cell, col);
    this.#cursor = col + cell.colSpan;
  }

  mounted(cell: T) {
    if (this.#ready) {
      this.#cells.sort(byDomOrder);
      this.#version++;
    }
    return () => {
      this.#cells = this.#cells.filter((other) => other !== cell);
      this.#version++;
    };
  }

  open() {
    this.#ready = true;
    this.#initial.clear();
  }

  columnOf(cell: T): number {
    if (!this.#ready) return this.#initial.get(cell) ?? 0;
    return this.#columns.get(cell) ?? 0;
  }

  previous(cell: T): T | undefined {
    return this.cells[this.#cells.indexOf(cell) - 1];
  }
}
