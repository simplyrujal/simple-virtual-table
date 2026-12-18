import { useSyncExternalStore } from "react";

const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

const readRoute = (): string => {
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw || raw === "/") return "/";
  return raw.startsWith("/") ? raw : `/${raw}`;
};

export const useRoute = (): string =>
  useSyncExternalStore(subscribe, readRoute, () => "/");

export const href = (path: string): string => `#${path}`;
