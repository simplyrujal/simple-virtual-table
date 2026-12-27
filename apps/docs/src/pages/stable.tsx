import { PageHeader } from "../components/page-header";
import { PropDocs } from "../components/prop-docs";
import { jumpTo } from "../lib/jump-to";
import { CELL_PROPS, COLUMN_PROPS, DETAIL_PROPS, STABLE_PROPS, UI_SCHEMA_PROPS } from "../reference/s-table";

const JUMPS = [
  { id: "stable", label: "STable" },
  { id: "ui-schema", label: "uiSchema" },
  { id: "column", label: "Column settings" },
  { id: "detail", label: "detail" },
  { id: "cell", label: "Custom cell props" },
  { id: "keywords", label: "Schema keywords" },
];

const KEYWORDS = [
  { name: "type", effect: "How values are shown and sorted: string, number, integer, boolean, array or object." },
  { name: "format", effect: '"date" and "date-time" show a localized date. Other formats are shown as text.' },
  { name: "title", effect: "Header text." },
  { name: "description", effect: "Tooltip on the header." },
  { name: "properties", effect: "One column for each property. Properties of a nested object become their own columns. A property set to false is left out." },
  { name: "items", effect: "The type of a list's items, used to format them. At the top level of an array schema, it describes the row." },
  { name: "oneOf / anyOf", effect: "Options with const and title show the title instead of the value. A choice between one type and null is treated as that type." },
  { name: "allOf", effect: "All parts are combined." },
  { name: "$ref, $defs, definitions", effect: "References inside the same schema are followed. References to other files or URLs are not." },
];

const STableReference = () => (
  <>
    <PageHeader
      eyebrow="Reference"
      title="STable props"
      lead="Every prop and setting of STable, with its type, default, behaviour and an example. New to it? Start with the guide, Tables from a schema."
    />

    <div className="jump-nav" role="navigation" aria-label="Sections">
      {JUMPS.map(({ id, label }) => (
        <button key={id} type="button" className="jump-btn" onClick={() => jumpTo(id)}>
          {label}
        </button>
      ))}
    </div>

    <PropDocs id="stable" title="STable" intro={<>Only <code>schema</code> and <code>data</code> are required.</>} props={STABLE_PROPS} />
    <PropDocs id="ui-schema" title="uiSchema" intro={<>The object you pass as <code>uiSchema</code>. Every setting is optional.</>} props={UI_SCHEMA_PROPS} />
    <PropDocs id="column" title="Column settings" intro={<>Set in <code>uiSchema.columns</code>, by column key. The examples show the <code>columns</code> object.</>} props={COLUMN_PROPS} />
    <PropDocs id="detail" title="detail" intro={<>The object you pass as <code>detail</code> to make rows expandable.</>} props={DETAIL_PROPS} />
    <PropDocs id="cell" title="Custom cell props" intro="What a custom cell receives." props={CELL_PROPS} />

    <section className="section" id="keywords">
      <h2 className="section-title">Schema keywords</h2>
      <p className="prop-docs-intro">The parts of JSON Schema that affect the table.</p>
      <div className="table-wrap">
        <table className="props-table">
          <thead>
            <tr>
              <th scope="col">Keyword</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {KEYWORDS.map(({ name, effect }) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{effect}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </>
);

export default STableReference;
