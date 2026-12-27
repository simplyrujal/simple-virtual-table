<script lang="ts" generics="T">
  import { onMount, type ComponentProps } from "svelte";
  import Table from "../table/table.svelte";
  import Tbody from "../table/tbody.svelte";
  import Th from "../table/th.svelte";
  import Thead from "../table/thead.svelte";
  import { createOffsets } from "../table/offsets";
  import BodyRow from "./body-row.svelte";
  import { resolveColumns } from "./columns";
  import DetailContent from "./detail-content.svelte";
  import { createDetailLoader } from "./detail-loader";
  import DetailPanel from "./detail-panel.svelte";
  import {
    expandColumn,
    findOpenRows,
    rowKeyOf,
    shownHeights,
    targetHeights,
    toggleKey,
  } from "./expand";
  import { createHeightAnimator, type ShownHeights } from "./height-animator";
  import { DEFAULT_WIDTH, indexRange, JUSTIFY } from "./layout";
  import { createMergeModel, separateCells } from "./merge";
  import SortButton from "./sort-button.svelte";
  import { nextSort, sortRows } from "./sort";
  import type {
    CellRenderer,
    Column,
    RowAttributes,
    RowDetail,
    RowKey,
    SortState,
    TableSchema,
    UiSchema,
  } from "./types";

  let {
    schema,
    uiSchema,
    data,
    cells,
    rowKey = "id",
    rowProps,
    detail,
    expanded: controlledExpanded,
    onExpandedChange,
    sort: controlledSort,
    onSortChange,
    manualSort = false,
    locale,
    headerHeight = 50,
    rowHeight = 40,
    ...tableProps
  }: Omit<
    ComponentProps<typeof Table>,
    "children" | "totalData" | "getCellSpan" | "extraHeights"
  > & {
    /** JSON Schema describing one row. */
    schema: TableSchema;
    uiSchema?: UiSchema<T>;
    data: readonly T[];
    /** Custom cells, referred to by name in `uiSchema`. */
    cells?: Record<string, CellRenderer<T>>;
    /** Field name or function that identifies a row. Defaults to `id`. */
    rowKey?: string | ((row: T, index: number) => RowKey);
    rowProps?: (row: T, index: number) => RowAttributes | undefined;
    /** Makes rows expandable. */
    detail?: RowDetail<T>;
    /** Controls which rows are open, by row key. */
    expanded?: readonly RowKey[];
    onExpandedChange?: (expanded: RowKey[]) => void;
    /** Controls sorting. `null` means unsorted. */
    sort?: SortState | null;
    onSortChange?: (sort: SortState | null) => void;
    /** Set when `data` already arrives sorted, for example from a server. */
    manualSort?: boolean;
    /** Locale for dates, numbers and sorting. */
    locale?: string;
    headerHeight?: number;
  } = $props();

  const allColumns = $derived(resolveColumns({ schema, uiSchema, cells, locale }));
  const columns = $derived.by((): Column<T>[] => {
    const visible = allColumns.filter(({ hidden }) => !hidden);
    return detail ? [expandColumn, ...visible] : visible;
  });

  let chosenSort = $state.raw<SortState | null>();
  const sort = $derived.by(() => {
    if (controlledSort !== undefined) return controlledSort;
    return chosenSort !== undefined ? chosenSort : (uiSchema?.sort ?? null);
  });

  const rows = $derived.by(() => {
    const column = allColumns.find(({ key }) => key === sort?.key);
    if (!sort || !column || manualSort) return data;
    return sortRows(data, column, sort.direction, locale);
  });

  const keyOf = (index: number): RowKey => rowKeyOf(rows[index] as T, index, rowKey);
  const canExpand = (row: T): boolean =>
    detail !== undefined && (detail.canExpand?.(row) ?? true);

  let chosenExpanded = $state.raw<readonly RowKey[]>([]);
  let measured = $state.raw<ReadonlyMap<RowKey, number>>(new Map());
  let shown = $state.raw<ShownHeights | null>(null);
  const animator = createHeightAnimator((next) => (shown = next));
  const loader = createDetailLoader();

  const expandedKeys = $derived(detail ? (controlledExpanded ?? chosenExpanded) : []);
  const expanded = $derived(new Set(expandedKeys));
  const closing = $derived(shown?.closing);
  const openRows = $derived(
    findOpenRows(rows, rowKey, detail, new Set([...expandedKeys, ...(closing ?? [])]))
  );
  const targets = $derived(
    targetHeights(rows, openRows, expanded, detail?.height, measured)
  );
  const extraHeights = $derived(shownHeights(openRows, targets, shown));

  $effect(() => animator.update(targets, detail?.animated ?? true));
  $effect(() => loader.keepOpen(expanded));
  onMount(() => animator.stop);

  const offsets = $derived(createOffsets(rowHeight, extraHeights));

  const toggle = (key: RowKey) => {
    const next = toggleKey(expandedKeys, key, detail?.single);
    chosenExpanded = next;
    onExpandedChange?.(next);
  };

  const measure = (key: RowKey, height: number) => {
    if (measured.get(key) !== height) measured = new Map(measured).set(key, height);
  };

  const buildMerge = $derived(createMergeModel(columns, rows));
  const merge = $derived(buildMerge?.(offsets));

  const toggleSort = (key: string) => {
    const next = nextSort(sort, key);
    chosenSort = next;
    onSortChange?.(next);
  };
</script>

<Table
  {...tableProps}
  {rowHeight}
  totalData={rows.length}
  getCellSpan={merge?.getCellSpan}
  {extraHeights}
>
  <Thead {headerHeight}>
    {#each columns as { key, title, description, sortable, align, ui } (key)}
      <Th
        width={ui.width ?? DEFAULT_WIDTH}
        minWidth={ui.minWidth}
        maxWidth={ui.maxWidth}
        title={description}
        style="justify-content:{JUSTIFY[align]}"
      >
        {#if sortable}
          <SortButton
            {title}
            direction={sort?.key === key ? sort.direction : undefined}
            onToggle={() => toggleSort(key)}
          />
        {:else}
          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis">{title}</span>
        {/if}
      </Th>
    {/each}
  </Thead>
  <Tbody>
    {#snippet children(startIndex: number, endIndex: number)}
      {@const merged = merge?.cellsIn(startIndex, endIndex)}
      {#each indexRange(startIndex, endIndex) as index (keyOf(index))}
        {@const openKey = openRows.get(index)}
        <BodyRow
          {index}
          {rows}
          {columns}
          cells={merged ? (merged.get(index) ?? []) : separateCells(columns.length, index)}
          {rowHeight}
          {headerHeight}
          attributes={rowProps?.(rows[index] as T, index)}
          expandable={canExpand(rows[index] as T)}
          expanded={expanded.has(keyOf(index))}
          onToggle={() => toggle(keyOf(index))}
        />
        {#if detail && openKey !== undefined}
          <DetailPanel
            top={offsets.top(index) + rowHeight}
            height={extraHeights.get(index) ?? 0}
            fixedHeight={typeof detail.height === "function"
              ? detail.height(rows[index] as T)
              : detail.height}
            onMeasure={detail.height === undefined
              ? (height) => measure(openKey, height)
              : undefined}
          >
            <DetailContent {detail} row={rows[index] as T} {index} id={openKey} isOpen={expanded.has(openKey)} {loader} />
          </DetailPanel>
        {/if}
      {/each}
    {/snippet}
  </Tbody>
</Table>
