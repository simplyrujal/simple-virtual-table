import { useCallback, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const applyTheme = (theme: Theme): void => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("svt-theme", theme);
  } catch {
    // Storage can be unavailable in private or embedded contexts.
  }
  listeners.forEach((listener) => listener());
};

export const useTheme = (): [Theme, () => void] => {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const toggle = useCallback((): void => {
    applyTheme(readTheme() === "dark" ? "light" : "dark");
  }, []);
  return [theme, toggle];
};
