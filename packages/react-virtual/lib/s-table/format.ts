import { itemsOf, kindOf, labelsOf } from "./schema";
import type { ColumnFormat, TableSchema } from "./types";

type Formatter = (value: unknown) => string;
type NamedFormat = Exclude<ColumnFormat<never>, (...args: never[]) => unknown>;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const formatText: Formatter = (value) => {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

export const toNumber = (value: unknown): number => {
  if (typeof value === "string" && value.trim() === "") return NaN;
  return typeof value === "object" ? NaN : Number(value);
};

export const toTime = (value: unknown): number =>
  value instanceof Date || typeof value === "string" || typeof value === "number"
    ? new Date(value).getTime()
    : NaN;

const numberFormatter = (
  options: Intl.NumberFormatOptions,
  locale?: string,
): Formatter => {
  const formatter = new Intl.NumberFormat(locale, options);
  return (value) => {
    const number = value === null ? NaN : toNumber(value);
    return Number.isNaN(number) ? formatText(value) : formatter.format(number);
  };
};

const dateFormatter = (
  type: "date" | "datetime",
  { timeZone, ...options }: Intl.DateTimeFormatOptions,
  locale?: string,
): Formatter => {
  const defaults: Record<string, string> =
    type === "date"
      ? { dateStyle: "medium" }
      : { dateStyle: "medium", timeStyle: "short" };
  const style = Object.keys(options).length > 0 ? options : defaults;
  const formatter = new Intl.DateTimeFormat(locale, { ...style, timeZone });
  // A date without a time is the same calendar day in every time zone.
  const dayFormatter = new Intl.DateTimeFormat(locale, { ...style, timeZone: "UTC" });

  return (value) => {
    const time = toTime(value);
    if (Number.isNaN(time)) return formatText(value);
    const isDay = typeof value === "string" && DATE_ONLY.test(value);
    return (isDay ? dayFormatter : formatter).format(time);
  };
};

const namedFormatter = (format: NamedFormat, locale?: string): Formatter => {
  const { type, ...options } = typeof format === "string" ? { type: format } : format;
  if (type === "number") {
    return numberFormatter(options as Intl.NumberFormatOptions, locale);
  }
  if (type === "date" || type === "datetime") {
    return dateFormatter(type, options as Intl.DateTimeFormatOptions, locale);
  }
  return formatText;
};

export const createFormatter = (
  schema: TableSchema,
  root: TableSchema,
  format: NamedFormat | undefined,
  locale?: string,
): Formatter => {
  if (format) return namedFormatter(format, locale);

  const labels = labelsOf(schema);
  if (labels) return (value) => labels.get(value) ?? formatText(value);

  const kind = kindOf(schema);
  if (kind === "date" || kind === "datetime") return namedFormatter(kind, locale);
  if (kind === "boolean") {
    return (value) =>
      typeof value === "boolean" ? (value ? "Yes" : "No") : formatText(value);
  }
  if (kind === "list") {
    const formatItem = createFormatter(itemsOf(schema, root), root, undefined, locale);
    return (value) =>
      Array.isArray(value) ? value.map(formatItem).join(", ") : formatText(value);
  }
  return formatText;
};
