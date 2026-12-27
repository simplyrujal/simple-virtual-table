import type { ColumnKind, TableSchema } from "./types";

type Definition = TableSchema | boolean | undefined;

export interface SchemaField {
  path: string[];
  schema: TableSchema;
}

const asSchema = (definition: Definition): TableSchema =>
  typeof definition === "object" ? definition : {};

const lookup = (root: TableSchema, ref: string): TableSchema => {
  if (!ref.startsWith("#")) return {};
  const found = ref
    .slice(1)
    .split("/")
    .filter(Boolean)
    .map((part) => decodeURIComponent(part).replace(/~1/g, "/").replace(/~0/g, "~"))
    .reduce<any>((node, part) => node?.[part], root);
  return asSchema(found);
};

const merge = (base: TableSchema, extra: TableSchema): TableSchema => {
  const merged = { ...base, ...extra };
  if (base.properties && extra.properties) {
    merged.properties = { ...base.properties, ...extra.properties };
  }
  return merged;
};

const isNull = (schema: TableSchema): boolean =>
  schema.type === "null" || schema.const === null;

// Follows references and flattens `allOf` and nullable unions. `refs` collects
// the references on the way down, so a self-referencing schema stops expanding.
export const expand = (
  definition: Definition,
  root: TableSchema,
  refs: readonly string[] = [],
): { schema: TableSchema; refs: readonly string[] } => {
  const { $ref, allOf, ...own } = asSchema(definition);
  let schema: TableSchema = {};
  let seen = refs;

  const include = (part: Definition) => {
    const expanded = expand(part, root, seen);
    schema = merge(schema, expanded.schema);
    seen = expanded.refs;
  };

  if ($ref && !refs.includes($ref)) {
    seen = [...refs, $ref];
    include(lookup(root, $ref));
  }
  allOf?.forEach(include);
  schema = merge(schema, own);

  const { oneOf, anyOf, ...rest } = schema;
  const options = (oneOf ?? anyOf)?.map(asSchema).filter((option) => !isNull(option));
  const [only] = options ?? [];
  if (options?.length !== 1 || !only || only.const !== undefined) {
    return { schema, refs: seen };
  }
  const expanded = expand(only, root, seen);
  return { schema: merge(expanded.schema, rest), refs: expanded.refs };
};

const typeOf = ({ type, properties, items }: TableSchema): string | undefined => {
  const declared = typeof type === "string" ? type : type?.find((t) => t !== "null");
  return declared ?? (properties ? "object" : items ? "array" : undefined);
};

export const kindOf = (schema: TableSchema): ColumnKind => {
  if (schema.format === "date") return "date";
  if (schema.format === "date-time") return "datetime";
  const type = typeOf(schema);
  if (type === "integer" || type === "number") return "number";
  if (type === "boolean" || type === "object") return type;
  return type === "array" ? "list" : "text";
};

export const itemsOf = (schema: TableSchema, root: TableSchema): TableSchema => {
  const { items } = schema;
  return Array.isArray(items) ? {} : expand(items as Definition, root).schema;
};

export const labelsOf = (schema: TableSchema): Map<unknown, string> | null => {
  const options = (schema.oneOf ?? schema.anyOf)?.map(asSchema);
  const labelled = options?.filter(({ const: value, title }) => value !== undefined && title);
  if (!labelled?.length) return null;
  return new Map(labelled.map(({ const: value, title }) => [value, title ?? ""]));
};

export const fieldsOf = (
  root: TableSchema,
  keepWhole: (key: string) => boolean,
): SchemaField[] => {
  const fields: SchemaField[] = [];

  const visit = (parent: TableSchema, path: string[], refs: readonly string[]) => {
    for (const [name, definition] of Object.entries(parent.properties ?? {})) {
      if (definition === false) continue;
      const fieldPath = [...path, name];
      const field = expand(definition, root, refs);
      if (field.schema.properties && !keepWhole(fieldPath.join("."))) {
        visit(field.schema, fieldPath, field.refs);
      } else {
        fields.push({ path: fieldPath, schema: field.schema });
      }
    }
  };

  let row = expand(root, root);
  if (kindOf(row.schema) === "list") {
    row = expand(row.schema.items as Definition, root, row.refs);
  }
  visit(row.schema, [], row.refs);
  return fields;
};
