import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { href } from "../lib/router";
import { useTheme } from "../lib/theme";
import {
  ISSUES_URL,
  NPM_REACT,
  NPM_SVELTE,
  REPO_URL,
  VERSION,
} from "../config";
import { NAV, NAV_ITEMS, findNavItem } from "../nav";
import type { NavItem } from "../nav";
import {
  ChevronRightIcon,
  GitHubIcon,
  MenuIcon,
  MoonIcon,
  NpmIcon,
  SearchIcon,
  SunIcon,
} from "./icons";

const BrandMark = () => (
  <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="brand-gradient" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366f1" />
        <stop offset="1" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="14" fill="url(#brand-gradient)" />
    <rect x="12" y="16" width="40" height="8" rx="2" fill="#fff" fillOpacity="0.95" />
    <rect x="12" y="28" width="18" height="8" rx="2" fill="#fff" fillOpacity="0.7" />
    <rect x="34" y="28" width="18" height="8" rx="2" fill="#fff" fillOpacity="0.7" />
    <rect x="12" y="40" width="18" height="8" rx="2" fill="#fff" fillOpacity="0.45" />
    <rect x="34" y="40" width="18" height="8" rx="2" fill="#fff" fillOpacity="0.45" />
  </svg>
);

const matchesQuery = (item: NavItem, query: string): boolean => {
  const haystack = `${item.label} ${item.group} ${item.path}`.toLowerCase();
  return haystack.includes(query);
};

interface SidebarProps {
  route: string;
  open: boolean;
  onClose: () => void;
}

const Sidebar = ({ route, open, onClose }: SidebarProps) => {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const groups = useMemo(
    () =>
      NAV.map((group) => ({
        ...group,
        items: group.items.filter((item) => matchesQuery(item, normalized)),
      })).filter((group) => group.items.length > 0),
    [normalized]
  );

  return (
    <>
      <div
        className={`sidebar-backdrop${open ? " open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar${open ? " open" : ""}`} aria-label="Documentation">
        <a className="brand" href={href("/")} onClick={onClose}>
          <BrandMark />
          <span>
            <span className="brand-name">Simple Virtual Table</span>
            <span className="brand-sub">React &amp; Svelte docs</span>
          </span>
        </a>

        <div className="side-search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search docs…"
            aria-label="Search documentation"
          />
        </div>

        <nav className="nav">
          {groups.map((group) => (
            <div key={group.title}>
              <div className="nav-group-title">{group.title}</div>
              <div className="nav-items">
                {group.items.map((item) => {
                  const active = item.path === route;
                  return (
                    <a
                      key={item.path}
                      className={`nav-link${active ? " active" : ""}`}
                      href={href(item.path)}
                      aria-current={active ? "page" : undefined}
                      onClick={onClose}
                    >
                      {item.label}
                      {item.path === "/" && <span className="nav-tag">v{VERSION}</span>}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
          {groups.length === 0 && (
            <div className="nav-empty">No pages match “{query.trim()}”.</div>
          )}
        </nav>

        <div className="side-footer">
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            <GitHubIcon />
            GitHub repository
          </a>
          <a href={NPM_REACT} target="_blank" rel="noreferrer">
            <NpmIcon />
            simple-virtual-table-react
          </a>
          <a href={NPM_SVELTE} target="_blank" rel="noreferrer">
            <NpmIcon />
            simple-virtual-table-svelte
          </a>
        </div>
      </aside>
    </>
  );
};

interface TopbarProps {
  route: string;
  onMenu: () => void;
}

const Topbar = ({ route, onMenu }: TopbarProps) => {
  const [theme, toggleTheme] = useTheme();
  const current = findNavItem(route);
  const title = current?.label ?? "Not found";

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn menu-btn"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <MenuIcon />
      </button>
      <div className="topbar-crumbs">
        <span>{current?.group ?? "Docs"}</span>
        <ChevronRightIcon />
        <strong>{title}</strong>
      </div>
      <div className="topbar-spacer" />
      <span className="version-pill">
        <span className="dot" />
        v{VERSION}
      </span>
      <a
        className="icon-btn"
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub repository"
      >
        <GitHubIcon />
      </a>
      <a
        className="icon-btn"
        href={NPM_REACT}
        target="_blank"
        rel="noreferrer"
        aria-label="npm packages"
      >
        <NpmIcon />
      </a>
      <button
        type="button"
        className="icon-btn"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      >
        {theme === "dark" ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  );
};

interface PageNavProps {
  route: string;
}

const PageNav = ({ route }: PageNavProps) => {
  const index = NAV_ITEMS.findIndex((item) => item.path === route);
  if (index < 0) return null;
  const prev = NAV_ITEMS[index - 1];
  const next = NAV_ITEMS[index + 1];

  return (
    <nav className="page-nav" aria-label="Pagination">
      {prev ? (
        <a href={href(prev.path)}>
          <span className="nav-dir">Previous</span>
          <span className="nav-title">{prev.label}</span>
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a className="next" href={href(next.path)}>
          <span className="nav-dir">Next</span>
          <span className="nav-title">{next.label}</span>
        </a>
      )}
    </nav>
  );
};

const SiteFooter = () => (
  <footer className="site-footer">
    <span>© {new Date().getFullYear()} SimplyRujal · ISC License</span>
    <a href={REPO_URL} target="_blank" rel="noreferrer">
      GitHub
    </a>
    <a href={ISSUES_URL} target="_blank" rel="noreferrer">
      Issues
    </a>
    <a href={NPM_REACT} target="_blank" rel="noreferrer">
      npm · React
    </a>
    <a href={NPM_SVELTE} target="_blank" rel="noreferrer">
      npm · Svelte
    </a>
  </footer>
);

interface LayoutProps {
  route: string;
  children: ReactNode;
}

export const Layout = ({ route, children }: LayoutProps) => {
  const [open, setOpen] = useState(false);
  const current = findNavItem(route);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    const page = current?.label ?? "Not found";
    document.title = `${page} — Simple Virtual Table`;
  }, [current]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="app">
      <Sidebar route={route} open={open} onClose={() => setOpen(false)} />
      <div className="main">
        <Topbar route={route} onMenu={() => setOpen(true)} />
        <main className="content">
          {children}
          <PageNav route={route} />
          <SiteFooter />
        </main>
      </div>
    </div>
  );
};
