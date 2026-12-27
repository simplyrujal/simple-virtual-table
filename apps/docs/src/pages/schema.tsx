import type { ReactNode } from "react";
import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { CodeTabs } from "../components/code-tabs";
import { DemoFrame, Preview } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { PropsTable, type PropRow } from "../components/props-table";
import BasicExample from "../examples/schema/basic";
import basicSvelte from "../examples/schema/basic.svelte?raw";
import basicReact from "../examples/schema/basic.tsx?raw";
import ColumnsExample from "../examples/schema/columns";
import columnsSvelte from "../examples/schema/columns.svelte?raw";
import columnsReact from "../examples/schema/columns.tsx?raw";
import SortingExample from "../examples/schema/sorting";
import sortingSvelte from "../examples/schema/sorting.svelte?raw";
import sortingReact from "../examples/schema/sorting.tsx?raw";
import ActionsExample from "../examples/schema/actions";
import actionsSvelte from "../examples/schema/actions.svelte?raw";
import actionsReact from "../examples/schema/actions.tsx?raw";
import MergedCellsExample from "../examples/schema/merged-cells";
import mergedCellsSvelte from "../examples/schema/merged-cells.svelte?raw";
import mergedCellsReact from "../examples/schema/merged-cells.tsx?raw";
import NestedTableExample from "../examples/schema/nested-table";
import nestedTableSvelte from "../examples/schema/nested-table.svelte?raw";
import nestedTableReact from "../examples/schema/nested-table.tsx?raw";
import LoadFromApiExample from "../examples/schema/load-from-api";
import loadFromApiSvelte from "../examples/schema/load-from-api.svelte?raw";
import loadFromApiReact from "../examples/schema/load-from-api.tsx?raw";
import CompleteExample from "../examples/schema/complete";
import completeSvelte from "../examples/schema/complete.svelte?raw";
import completeReact from "../examples/schema/complete.tsx?raw";

interface StepProps {
  title: string;
  demo: string;
  react: string;
  svelte: string;
  example: ReactNode;
  children: ReactNode;
}

const SERVER_SORT_CODE = `<STable
  schema={schema}
  data={rowsFromServer}
  sort={sort}
  onSortChange={(next) => { setSort(next); refetch(next); }}
  manualSort
/>`;

const PROPS: PropRow[] = [
  { name: "schema", type: "TableSchema", required: true, description: "JSON Schema for one row, or for an array of rows. Local $ref, allOf and nullable unions are resolved." },
  { name: "data", type: "readonly T[]", required: true, description: "Your rows." },
  { name: "uiSchema", type: "UiSchema<T>", description: "Column order, initial sort and per-column settings." },
  { name: "cells", type: "Record<string, CellRenderer<T>>", description: "Custom cells by name: functions or components in React, snippets in Svelte." },
  { name: "rowKey", type: "string | (row, index) => string | number", defaultValue: '"id"', description: "Unique identity of a row. Open rows and cell state follow it when sorting. Falls back to the position when the field is missing." },
  { name: "rowProps", type: "(row, index) => div attributes", description: "Class, style, events and other attributes for a row." },
  { name: "detail", type: "RowDetail<T>", description: "Makes rows expandable. See the settings below." },
  { name: "expanded / onExpandedChange", type: "(string | number)[]", description: "Control which rows are open, by row key." },
  { name: "sort / onSortChange", type: "SortState | null", description: "Control sorting. null means unsorted." },
  { name: "manualSort", type: "boolean", defaultValue: "false", description: "Keep data in the order given, for rows sorted by a server." },
  { name: "locale", type: "string", defaultValue: "browser locale", description: "Locale for dates, numbers and sorting. Set it when rendering on a server." },
  { name: "headerHeight", type: "number", defaultValue: "50", description: "Header height in px." },
];

const DETAIL_PROPS: PropRow[] = [
  { name: "render", type: "(row, index, data) => content", required: true, description: "What the panel shows. A function in React, a snippet in Svelte. data is the result of load." },
  { name: "load", type: "(row) => data | Promise", description: "Fetches the data for one row when it opens. Every row needs a unique id or a rowKey." },
  { name: "renderStatus", type: "({ status, error, retry }) => content", description: "Replaces the built-in loading and error messages." },
  { name: "height", type: "number | (row) => number", defaultValue: "measured", description: "Fixed panel height in px. The content scrolls if it is taller." },
  { name: "canExpand", type: "(row) => boolean", description: "Return false for rows with nothing to open." },
  { name: "single", type: "boolean", defaultValue: "false", description: "Keep at most one row open." },
  { name: "animated", type: "boolean", defaultValue: "true", description: "Slide open and closed. Always off for users who ask their system for reduced motion." },
];

const COLUMN_PROPS: PropRow[] = [
  { name: "title", type: "string", description: "Header text. Defaults to the schema title, then to a readable form of the key." },
  { name: "width / minWidth / maxWidth", type: "number", defaultValue: "150 / 50 / —", description: "Column width and resize limits in px." },
  { name: "align", type: '"left" | "center" | "right"', defaultValue: "left", description: "Alignment of the header and cells." },
  { name: "hidden", type: "boolean", defaultValue: "false", description: "Leave the column out. It can still be sorted by." },
  { name: "format", type: "name | options | (value, row) => string", description: '"text", "number", "date" or "datetime", or an object with a type plus Intl options.' },
  { name: "cell / cellOptions", type: "string | renderer / object", description: "Custom cell and the options passed to it." },
  { name: "value", type: "(row) => unknown", description: "Compute the value instead of reading it from the row." },
  { name: "visibleWhen", type: "{ field, equals } | (row) => boolean", description: "Leave the cell blank on rows that do not match." },
  { name: "sortable", type: "boolean", description: "On by default, except for lists, objects and columns that are not in the schema." },
  { name: "compare", type: "(a, b, rowA, rowB) => number", description: "Custom ascending order. Empty values always come last." },
  { name: "rowSpan", type: '"auto" | number | { field } | (row, index, rows) => number', description: "Rows the cell covers." },
  { name: "colSpan", type: "number | { field } | (row, index, rows) => number", description: "Columns the cell covers." },
  { name: "className / style", type: "string / style", description: "Applied to every cell in the column." },
];

const Step = ({ title, demo, react, svelte, example, children }: StepProps) => (
  <section className="section">
    <div className="prose">
      <h2>{title}</h2>
      {children}
    </div>
    <div style={{ margin: "16px 0" }}>
      <DemoFrame title={demo}>
        <Preview>{example}</Preview>
      </DemoFrame>
    </div>
    <CodeTabs
      tabs={[
        { label: "React", code: react.trim(), filename: "Example.tsx" },
        { label: "Svelte", code: svelte.trim(), filename: "Example.svelte" },
      ]}
    />
  </section>
);

const Schema = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Tables from a schema"
      lead="STable builds the whole table from a JSON Schema. If you know react-jsonschema-form, it is the same idea for tables. Start with the first example and add only what you need."
    />

    <Step title="1. Start with a schema" demo="Schema and data" react={basicReact} svelte={basicSvelte} example={<BasicExample />}>
      <p>
        <code>schema</code> describes one row, and <code>data</code> is your
        list. Every property becomes a sortable column. Titles come from the
        keys, and dates and booleans are formatted for you.
      </p>
    </Step>

    <Step title="2. Choose how columns look" demo="Order, titles, formats and hidden columns" react={columnsReact} svelte={columnsSvelte} example={<ColumnsExample />}>
      <p>
        <code>uiSchema</code> controls the display, so <code>schema</code> can
        stay exactly as your backend sends it.
      </p>
      <ul>
        <li>
          <code>order</code> lists column keys. <code>"*"</code> stands for
          every other column.
        </li>
        <li>
          <code>visibleWhen</code> leaves a cell blank unless another field
          matches.
        </li>
        <li>
          Fields of a nested object use a path as their key, such as{" "}
          <code>"address.city"</code>.
        </li>
      </ul>
    </Step>

    <Step title="3. Sorting" demo="Sorted by priority to begin with" react={sortingReact} svelte={sortingSvelte} example={<SortingExample />}>
      <p>
        Clicking a header goes from ascending to descending to unsorted. Set the
        first sort with <code>sort</code>, a custom order with{" "}
        <code>compare</code>, and turn a column off with{" "}
        <code>sortable: false</code>. Empty values always come last.
      </p>
    </Step>

    <Step title="4. Custom cells and action buttons" demo="A badge and two buttons" react={actionsReact} svelte={actionsSvelte} example={<ActionsExample />}>
      <p>
        Set <code>cell</code> to a name and pass the matching renderer in{" "}
        <code>cells</code>, like a custom widget. It receives <code>value</code>
        , <code>text</code>, <code>row</code>, <code>index</code>,{" "}
        <code>column</code> and <code>options</code>. A column that is not in the
        schema, such as <code>actions</code>, is added at the end.
      </p>
    </Step>

    <Step title="5. Merged cells" demo="Merged regions and total rows" react={mergedCellsReact} svelte={mergedCellsSvelte} example={<MergedCellsExample />}>
      <p>
        <code>rowSpan: "auto"</code> merges neighbouring rows with the same
        value, after sorting. Both spans also accept a number, a function, or{" "}
        <code>{'{ field: "span" }'}</code> to read the number from the row. An
        automatic merge also ends where an automatic merge to its left ends,
        which keeps groups inside their parent group.
      </p>
    </Step>

    <Step title="6. A table inside a row" demo="Click a row to open its items" react={nestedTableReact} svelte={nestedTableSvelte} example={<NestedTableExample />}>
      <p>
        <code>detail</code> slides open a panel below a row, holding another
        table or anything else. <code>render</code> receives the row, so pass it
        that row's own array, or look one up by id, such as{" "}
        <code>itemsByOrder[order.id]</code>. Clicks on buttons, links and inputs do not toggle it. The
        panel fills the visible width and is as tall as its content unless you
        set <code>height</code>. Leave out <code>single</code> to allow several
        open rows.
      </p>
      <Callout variant="info">
        A panel is removed while it is scrolled out of view, like any other row.
        Keep state you need to preserve, such as unsaved input, outside it.
      </Callout>
    </Step>

    <Step title="7. Load a row's table from an API" demo="Each customer's orders load when you open the row" react={loadFromApiReact} svelte={loadFromApiSvelte} example={<LoadFromApiExample />}>
      <p>
        Add <code>load</code> to fetch the data for one row by its id. The result
        is the third argument of <code>render</code>.
      </p>
      <ul>
        <li>
          The result belongs to the row's <code>id</code> (or your{" "}
          <code>rowKey</code>), so it stays with its row while sorting and
          scrolling.
        </li>
        <li>
          It loads once each time a row opens. Reopening a row shows the previous
          result while it refreshes.
        </li>
        <li>
          Loading and error messages, with a retry button, are built in. Replace
          them with <code>renderStatus</code>, which receives{" "}
          <code>status</code>, <code>error</code> and <code>retry</code>.
        </li>
      </ul>
    </Step>

    <Step title="8. Everything together" demo="1,000 orders" react={completeReact} svelte={completeSvelte} example={<CompleteExample />}>
      <p>
        Sorting, merged customers, a conditional column, an action button,
        resizable columns and nested tables in one virtualized table.
      </p>
    </Step>

    <div className="prose section">
      <h2>Tips</h2>
      <ul>
        <li>
          Keep <code>schema</code> and <code>uiSchema</code> outside your
          component so they are not rebuilt on every render.
        </li>
        <li>
          Rows are identified by <code>id</code>. Set <code>rowKey</code> if
          yours use another field, so open rows follow their row when sorting.
        </li>
        <li>
          To sort on a server, control the sort and set <code>manualSort</code>:
        </li>
      </ul>
      <CodeBlock code={SERVER_SORT_CODE} filename="Server sorting" />

      <h2>STable props</h2>
      <p>
        Also accepts <code>height</code>, <code>rowHeight</code>,{" "}
        <code>overscan</code>, <code>resizable</code>, <code>fullWidth</code>,{" "}
        <code>containerStyle</code> and <code>containerClassName</code> from{" "}
        <a href="#/api">Table</a>.
      </p>
      <PropsTable rows={PROPS} />

      <h2>Expandable row settings</h2>
      <p>
        Set in <code>detail</code>.
      </p>
      <PropsTable rows={DETAIL_PROPS} />

      <h2>Column settings</h2>
      <p>
        Set in <code>uiSchema.columns</code>, by column key.
      </p>
      <PropsTable rows={COLUMN_PROPS} />
    </div>
  </>
);

export default Schema;
