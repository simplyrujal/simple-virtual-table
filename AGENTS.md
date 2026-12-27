# AGENTS.md - Project Instructions for DSH Agents

Project-specific instructions for agents running in **DeepSeek Harness (DSH)**.

This is the DSH equivalent of `CLAUDE.md`. DSH loads this file automatically at the start of
every session. For DSH-specific file discovery rules, see [How DSH loads this file](#how-dsh-loads-this-file).

---

## Project Overview

A virtualized table component library for large datasets, published to npm in two framework
flavors that share the same API surface.

- **Monorepo:** pnpm workspaces (`apps/*`, `packages/*`)
- **Package manager:** `pnpm@10.20.0` — **never** use `npm` or `yarn` (lockfile is `pnpm-lock.yaml`)
- **Node:** v22+ required

### Structure

| Path | Name (npm) | Purpose |
| :--- | :--------- | :------ |
| `packages/react-virtual/` | `simple-virtual-table-react` | React table library (React 19 peer dep) |
| `packages/svelte-virtual/` | `simple-virtual-table-svelte` | Svelte table library (Svelte 5 peer dep) |
| `apps/docs/` | `docs` (private) | Documentation site with live demos, deployed to GitHub Pages |
| `apps/react-app/` | `react-app` (private) | React demo app |
| `apps/svelte-app/` | `svelte-app` (private) | Svelte demo app |

Library source lives in `packages/*/lib/`; build output goes to `packages/*/dist/` (git-ignored).

| Folder | Contents |
| :----- | :------- |
| `lib/table/` | Primitives: `Table`, `Thead`, `Th`, `Tbody`, `Tr`, `Td` |
| `lib/s-table/` | `STable`: builds a table from a JSON Schema, using only the primitives |

`react-app` and `docs` use the built `packages/react-virtual/dist/`, so run `pnpm build:react` after
changing the React library. `svelte-app` uses the Svelte source directly.

---

## Commands

Prefer filtering to the one package you touched — a full build is slow.

```bash
pnpm install                 # Install dependencies (always run first)

# Build
pnpm build                   # All packages + all demo apps
pnpm build:react             # packages/react-virtual only
pnpm build:svelte            # packages/svelte-virtual only
pnpm build:packages          # Both libraries, no apps
pnpm build:apps              # Demo apps and docs, no libraries
pnpm build:docs              # Docs site only (type-checks it too)

# Dev servers
pnpm start:react             # React demo (vite)
pnpm start:svelte            # Svelte demo (vite)
pnpm start:docs              # Docs site (vite)
pnpm start                   # Both demos in parallel

# Verification
pnpm --filter react-app lint          # ESLint (React app only)
pnpm --filter svelte-app check        # svelte-check + tsc (Svelte app only)
```

### Verify before you finish

1. **Changed `packages/react-virtual/`** → `pnpm build:react`
2. **Changed `packages/svelte-virtual/`** → `pnpm build:svelte`
3. **Changed `apps/react-app/`** → `pnpm --filter react-app lint`
4. **Changed `apps/svelte-app/`** → `pnpm --filter svelte-app check`
5. **Changed `apps/docs/`** → `pnpm build:docs`

`pnpm build:svelte` can print type errors and still succeed, so also run
`pnpm --filter svelte-app check` after changing the Svelte library. There are no automated tests:
check behaviour in a browser, in both frameworks.

Never report a task complete without running the matching build or check.

---

## Architecture

### Primitives (`lib/table/`)

- `Table` owns scroll position, column widths and row offsets. React keeps changing state in an
  external store read through `useTableStore` selectors; Svelte passes getter objects through the
  typed contexts in `context.ts`.
- `Thead` reports the widths declared on `Th` back to `Table`. They are re-applied only when their
  values change, so user resizes survive re-renders.
- `Tbody` works out the visible window. It renders rows from `data`, or hands
  `(startIndex, endIndex)` to its children.
- Row positions come from `offsets.ts`, never `index * rowHeight`, because `extraHeights` can add
  space below a row.
- Row spans have two separate paths. Spans set on `Td` are registered by mounted rows, and the owning
  row stays mounted while its span is visible. `getCellSpan` instead builds a layout for the visible
  window and ignores registered spans.

### STable (`lib/s-table/`)

`schema.ts` expands the JSON Schema into fields, `columns.ts` combines them with `uiSchema` into
`Column` objects, `sort.ts` orders the rows, and `merge.ts` resolves spans.

- Spans are computed after sorting, for the whole list, and passed through `getCellSpan`. Asking about
  a row in the middle of a merge returns the remaining rows, so the first rendered row can draw the
  rest of it.
- An expanded row's panel is extra height below that row, supplied through `extraHeights`. It splits
  any merge crossing it.
- Open rows, their loaded data and their heights are tracked by row key, not index, so they follow
  their row when sorting. `height-animator.ts` slides panels by changing `extraHeights` each frame, and
  `detail-loader.ts` holds the results of `detail.load`.

---

## Code Rules

The detailed rules live in [`.dsh/rules/`](.dsh/rules/) and are authoritative — read the relevant
file **before** writing code in that area.

| Rule file | Applies to |
| :-------- | :--------- |
| [`.dsh/rules/code-standards.md`](.dsh/rules/code-standards.md) | React + Svelte architecture, state management, reactivity |
| [`.dsh/rules/code-style.md`](.dsh/rules/code-style.md) | Formatting, naming, TypeScript, file types |

### Non-negotiables

- **TypeScript everywhere.** No `.js` source files in `packages/*/lib/`.
- **Svelte 5 runes only** — `$state`, `$derived`, `$props`, `$bindable`. No Svelte 4 legacy
  syntax (`export let`, `$:`, stores) in new code.
- **React: minimal `useEffect`.** Effects are for external subscriptions only. Use render-time
  computation or event handlers otherwise.
- **No comments** unless explaining genuinely complex logic.
- **`const` over `let`**, early returns, functions under ~30 lines.
- **Naming:** components `PascalCase`, files `kebab-case`, constants `SCREAMING_SNAKE_CASE`.

> Note: `code-style.md` still lists `$:` for Svelte, and `code-standards.md` mandates runes.
> Runes win — `$:` is legacy. Prefer converting adjacent `$:` when you touch that file.

### Performance is the product

This library exists to stay fast at 100k+ rows. Treat these as requirements, not suggestions:

- Avoid re-rendering siblings when unrelated state changes — split state-heavy components.
- In React, select deep primitives from stores (not whole objects); `useSyncExternalStore` compares
  with `Object.is`, so a new object reference re-renders every subscriber.
- In Svelte, prefer `$derived` over `$effect`, and keep `$effect` out of row-render paths.
- Do not add `useMemo`/`useCallback` without a measurable reason.

---

## Working Agreement

- **Stay in scope.** Change only what the task requires; no drive-by refactors or reformatting.
- **Keep the two libraries in parity.** A public API or behavior change in one package should be
  mirrored in the other unless explicitly scoped to one framework.
- **Some files are identical in both packages.** Edit both copies:
  `lib/table/{offsets,fill}.ts` and
  `lib/s-table/{schema,format,columns,sort,merge,expand,layout,height-animator,detail-loader}.ts`.
- **The Svelte package publishes its source,** so users type-check it with their own settings. Avoid
  library features newer than ES2015 that `@tsconfig/svelte` does not include, such as `flatMap`, and
  keep it clean under `strict` and `noUncheckedIndexedAccess`.
- **Document public changes** in both package READMEs and in `apps/docs/`. Every prop has an entry in
  `apps/docs/src/reference/{table,s-table}.tsx`. Schema examples live in
  `apps/docs/src/examples/schema/` as a `.tsx` and `.svelte` pair; the page shows those files as code.
- **Public API is a contract.** Renaming or removing exports from `packages/*/lib/index.ts` is a
  breaking change — call it out.
- **Dependencies:** adding a runtime dependency to a published library requires justification; prefer
  zero-dependency implementations.
- **Do not edit generated or vendored files** — `dist/`, `node_modules/`, `pnpm-lock.yaml`
  (the lockfile changes only via `pnpm add`/`pnpm install`).

---

## Git

- Conventional Commit style: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`
- Keep commits focused on a single concern.
- Do not commit `dist/`, `node_modules/`, or `.env` files.

---

## Releasing

A push to `main` that changes a package runs `.github/workflows/publish.yml`, which publishes every
version not on npm yet. **Bumping a version on `main` is a release, and no tests run first.**

- Keep the version the same in both `packages/*/package.json`, `apps/docs/src/config.ts` and the badge
  in `apps/docs/src/pages/home.tsx`, and add it to `apps/docs/src/pages/migration.tsx`.
- Changes to `packages/**` or `apps/docs/**` on `main` also redeploy the docs site.

---

## Skills

Reusable task instructions live in [`.dsh/skills/`](.dsh/skills/). DSH also scans
`.agents/skills/`. Skills are loaded on demand — call the `skill` tool with the exact name.

| Skill | Use when |
| :---- | :------- |
| `parity` | Mirroring a change across the React and Svelte packages |
| `prompt` | Refactoring a vague request into a structured, actionable prompt (in `.agents/skills/`) |
| `release` | Releasing both packages and updating the docs site (in `.agents/skills/`; `/release` in Claude Code) |

---

## How DSH Loads This File

Reference for anyone editing these files:

- **Instruction files:** DSH loads `AGENTS.md` and `CLAUDE.md` (plus `AGENTS.local.md` /
  `CLAUDE.local.md` overlays) from the project root down to the working directory, broad to
  specific. `GEMINI.md` is **not** read by DSH and should be treated as stale.
- **Project root** is the nearest ancestor containing `.git`.
- **Skills roots:** `<root>/.dsh/skills` → `<root>/.agents/skills` → `~/.dsh/skills`.
  A skill is `<name>/SKILL.md` or flat `<name>.md`, with YAML frontmatter requiring `name`
  (kebab-case) and `description`.
- **Not supported:** `.claude/rules/`, `@path` imports, and lowercase file names are **not**
  interpreted. `.dsh/rules/` is a *convention* in this repo only — nothing auto-loads it, so the
  table above is the mechanism that gets rules read.
- **User-global:** `~/.dsh/AGENTS.md` is loaded before project files.
