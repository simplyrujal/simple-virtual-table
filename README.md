# Simple Virtual Table

Virtualized table components for **React** and **Svelte 5** — row & column spanning, row
virtualization, and a constant number of DOM nodes regardless of dataset size.

| Package | Framework | npm |
| --- | --- | --- |
| [`react-virtual`](packages/react-virtual) | React 19 | `simple-virtual-table-react` |
| [`svelte-virtual`](packages/svelte-virtual) | Svelte 5 | `simple-virtual-table-svelte` |

Both packages share the same API surface, spanning behavior, and virtualization math. Only the
templating idiom differs (JSX render function vs. Svelte snippet).

```bash
npm install simple-virtual-table-react
npm install simple-virtual-table-svelte
```

Use the `Table` primitives to write the rows yourself, or `STable` to build the whole table from a
JSON Schema, with sorting, merged cells, custom cells and expandable rows. See
[Tables from a schema](https://simplyrujal.github.io/simple-virtual-table/#/schema).

See each package README for full docs: [React](packages/react-virtual/README.md) ·
[Svelte](packages/svelte-virtual/README.md).

## Documentation website

**Live site:** [https://simplyrujal.github.io/simple-virtual-table/](https://simplyrujal.github.io/simple-virtual-table/)

A full documentation site with guides, API reference, and live demos lives in
[`apps/docs`](apps/docs) and is deployed to GitHub Pages by
[`.github/workflows/deploy-docs.yml`](.github/workflows/deploy-docs.yml).

The workflow sets the Vite base path from the repository name. One-time setup:
enable **Pages → Build and deployment → Source: GitHub Actions** in the
repository settings.

```bash
pnpm start:docs           # docs dev server
pnpm build:docs           # production build into apps/docs/dist
```

---

## Structure

```
.
├── apps/
│   ├── docs/                 # Documentation website (Vite + React, GitHub Pages)
│   ├── react-app/            # React demo (Vite)
│   └── svelte-app/           # Svelte demo (Vite)
├── packages/
│   ├── react-virtual/        # simple-virtual-table-react
│   └── svelte-virtual/       # simple-virtual-table-svelte
├── pnpm-workspace.yaml
└── package.json
```

**Package manager:** pnpm (`pnpm@10.20.0`). Do not use npm or yarn — the lockfile is
`pnpm-lock.yaml`.

---

## Getting started

```bash
pnpm install
```

### Demos

```bash
pnpm start:react      # React demo
pnpm start:svelte     # Svelte demo
pnpm start            # Both in parallel
```

### Build

```bash
pnpm build            # Packages + apps
pnpm build:packages   # Both libraries only
pnpm build:apps       # Both demo apps only
pnpm build:react      # react-virtual only
pnpm build:svelte     # svelte-virtual only
```

### Verification

```bash
pnpm --filter react-app lint      # ESLint (React demo)
pnpm --filter svelte-app check    # svelte-check + tsc (Svelte demo)
```

### Publish

```bash
pnpm publish:react
pnpm publish:svelte
pnpm publish:all
```

---

## How it works

1. **`Table`** tracks scroll position and computes the visible row range from `height`,
   `rowHeight`, and `overscan`.
2. **`Tbody`** takes your list as `data` and renders only the rows in that range.
3. **`Tr`** is absolutely positioned by its index in `data`; the body container is as tall as the
   full dataset, so the scrollbar reflects the full dataset.
4. **Spanning** is resolved once per visible window into a layout, then cells are placed
   deterministically — no counters, no render-order dependence.

### Span resolution

Put `colSpan` / `rowSpan` on a `Td` and leave out the cells it covers, like an HTML table. The row
that owns a span stays mounted while the span is on screen; keep `overscan` at least as large as your
tallest `rowSpan`. A `getCellSpan(row, col)` resolver on `Table` is available for computed spans.

---

## Development

Libraries live in `packages/*/lib/`; build output goes to `packages/*/dist/` (git-ignored). Demo
apps consume the packages via the `workspace:*` protocol.

The two packages resolve differently:

- **React** resolves to `dist/` (`exports.import` → `dist/index.mjs`, `exports.types` →
  `dist/index.d.ts`). Run `pnpm build:react` after changing library code, or the demo runs stale
  output.
- **Svelte** resolves to source for both code and types (`exports.svelte` and `exports.types` →
  `lib/index.ts`), so the demo picks up changes directly.

## License

ISC
