import type { RowKey } from "./types";

export interface DetailEntry {
  status: "loading" | "ready" | "error";
  data?: unknown;
  error?: unknown;
}

export interface DetailLoader {
  subscribe: (listener: () => void) => () => void;
  get: (key: RowKey) => DetailEntry | undefined;
  /** Loads once per opening. Reopening shows the old data while it refreshes. */
  open: (key: RowKey, load: () => unknown) => void;
  retry: (key: RowKey, load: () => unknown) => void;
  /** Marks every other row as closed. */
  keepOpen: (keys: ReadonlySet<RowKey>) => void;
}

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === "function";

export const createDetailLoader = (): DetailLoader => {
  const entries = new Map<RowKey, DetailEntry>();
  const requests = new Map<RowKey, object>();
  const listeners = new Set<() => void>();

  const set = (key: RowKey, entry: DetailEntry) => {
    entries.set(key, entry);
    listeners.forEach((listener) => listener());
  };

  const start = (key: RowKey, load: () => unknown) => {
    const request = {};
    requests.set(key, request);
    // Only the latest request for a row may change what it shows.
    const finish = (entry: DetailEntry) => {
      if (requests.get(key) === request) set(key, entry);
    };
    if (entries.get(key)?.status !== "ready") set(key, { status: "loading" });
    try {
      const result = load();
      if (!isPromise(result)) return finish({ status: "ready", data: result });
      result.then(
        (data) => finish({ status: "ready", data }),
        (error) => finish({ status: "error", error }),
      );
    } catch (error) {
      finish({ status: "error", error });
    }
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: (key) => entries.get(key),
    open: (key, load) => {
      if (!requests.has(key)) start(key, load);
    },
    retry: start,
    keepOpen: (keys) => {
      for (const key of [...requests.keys()]) {
        if (!keys.has(key)) requests.delete(key);
      }
    },
  };
};
