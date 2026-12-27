import { createFormatter } from "./format";
import { fieldsOf, kindOf, labelsOf, type SchemaField } from "./schema";
import type {
  CellRenderer,
  Column,
  ColumnUi,
  TableSchema,
  UiSchema,
} from "./types";

interface ResolveOptions<T> {
  schema: TableSchema;
  uiSchema?: UiSchema<T>;
  cells?: Record<string, CellRenderer<T>>;
  locale?: string;
}

const readPath = (row: unknown, path: readonly string[]): unknown =>
  path.reduce<any>((value, part) => value?.[part], row);

export const readField = (row: unknown, field: string): unknown => {
  const direct = readPath(row, [field]);
  return direct === undefined ? readPath(row, field.split(".")) : direct;
};

const humanize = (path: readonly string[]): string => {
  const words = path
    .join(" ")
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_\-.\s]+/g, " ")
    .trim()
    .replace(/\b[A-Z](?=[a-z])/g, (letter) => letter.toLowerCase());
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const matches = <T>(row: T, rule: ColumnUi<T>["visibleWhen"]): boolean => {
  if (!rule) return true;
  if (typeof rule === "function") return rule(row);
  const value = readField(row, rule.field);
  return Array.isArray(rule.equals)
    ? rule.equals.includes(value)
    : rule.equals === value;
};

const findCell = <T>(
  { cell }: ColumnUi<T>,
  cells: ResolveOptions<T>["cells"],
): CellRenderer<T> | undefined => {
  if (typeof cell !== "string") return cell;
  const found = cells?.[cell];
  if (!found) {
    throw new Error(`STable: no cell named "${cell}". Add it to the \`cells\` prop`);
  }
  return found;
};

const createColumn = <T>(
  { path, schema }: SchemaField,
  ui: ColumnUi<T>,
  { schema: root, cells, locale }: ResolveOptions<T>,
  inSchema: boolean,
): Column<T> => {
  const key = path.join(".");
  const kind = kindOf(schema);
  const labels = labelsOf(schema);
  const { format } = ui;
  const formatValue =
    typeof format === "function"
      ? null
      : createFormatter(schema, root, format, locale);

  const isVisible = (row: T): boolean => matches(row, ui.visibleWhen);
  const value = (row: T): unknown => {
    if (!isVisible(row)) return undefined;
    return ui.value ? ui.value(row) : readPath(row, path);
  };
  const text = (row: T): string => {
    if (!isVisible(row)) return "";
    if (typeof format === "function") return format(value(row), row);
    return formatValue?.(value(row)) ?? "";
  };
  const comparable = kind !== "list" && kind !== "object";

  return {
    key,
    title: ui.title ?? schema.title ?? humanize(path),
    description: schema.description,
    hidden: ui.hidden ?? false,
    sortable:
      ui.sortable ??
      Boolean(ui.compare || (comparable && (inSchema || ui.value))),
    sortId: JSON.stringify([key, kind, ui.visibleWhen, labels && [...labels]]),
    kind,
    labelled: labels !== null,
    align: ui.align ?? (kind === "number" && !labels ? "right" : "left"),
    ui,
    cell: findCell(ui, cells),
    isVisible,
    value,
    text,
  };
};

const inOrder = <T>(
  columns: Column<T>[],
  order: readonly string[] = [],
): Column<T>[] => {
  const byKey = new Map(columns.map((column) => [column.key, column]));
  const rest = columns.filter(({ key }) => !order.includes(key));
  const keys = order.includes("*") ? order : [...order, "*"];
  return [...new Set(keys)].reduce<Column<T>[]>((sorted, key) => {
    if (key === "*") return [...sorted, ...rest];
    const column = byKey.get(key);
    return column ? [...sorted, column] : sorted;
  }, []);
};

export const resolveColumns = <T>(options: ResolveOptions<T>): Column<T>[] => {
  const { schema, uiSchema } = options;
  const settings = uiSchema?.columns ?? {};

  const fields = fieldsOf(schema, (key) => {
    const ui = settings[key];
    return Boolean(ui?.cell || ui?.format || ui?.value || ui?.hidden);
  });
  const known = new Set(fields.map(({ path }) => path.join(".")));

  const extra = Object.entries(settings)
    .filter(([key, ui]) => !known.has(key) && (ui.cell || ui.value))
    .map(([key, ui]) => createColumn({ path: [key], schema: {} }, ui, options, false));

  const columns = fields.map((field) =>
    createColumn(field, settings[field.path.join(".")] ?? {}, options, true),
  );
  return inOrder([...columns, ...extra], uiSchema?.order);
};
