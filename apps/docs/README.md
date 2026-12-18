# Simple Virtual Table — documentation site

Vite + React 19 documentation website for `simple-virtual-table-react` and
`simple-virtual-table-svelte`. The site includes live demos powered by the real
library package.

## Develop

The React package resolves to `packages/react-virtual/dist`, so build the
library once (or keep a watch running) before starting the dev server:

```bash
pnpm install
pnpm build:react          # or: pnpm --filter simple-virtual-table-react build:watch
pnpm start:docs           # http://localhost:5173
```

Other useful commands:

```bash
pnpm build:docs           # production build to apps/docs/dist
pnpm preview:docs         # preview the production build locally
```

## Build and base path

The Vite `base` is read from the `DOCS_BASE` environment variable and defaults
to `/simple-virtual-table/` for local builds:

```bash
DOCS_BASE=/my-repo/ pnpm --filter docs build
```

The deploy workflow sets `DOCS_BASE=/${{ github.event.repository.name }}/`
automatically, so the site keeps working at the correct GitHub Pages project
URL even if the repository is renamed.

## Deploy to GitHub Pages

Deployment is handled by [`.github/workflows/deploy-docs.yml`](../../.github/workflows/deploy-docs.yml)
on every push to `main` that touches the docs app, packages, or this workflow.
To allow the workflow to publish:

1. Open the repository on GitHub → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run **Deploy docs website** from the Actions tab).

With the repository named `simple-virtual-table`, the workflow publishes the
site at `https://simplyrujal.github.io/simple-virtual-table/`. The base path is
derived from the repository name, so no config changes are needed if the
repository is renamed later.

## Structure

```
apps/docs/
├── index.html              # shell, meta, theme bootstrap
├── public/favicon.svg
├── src/
│   ├── App.tsx             # hash-based route table
│   ├── config.ts           # version, links, peer ranges
│   ├── nav.ts              # sidebar navigation
│   ├── styles.css          # design system (light + dark)
│   ├── components/         # layout, code blocks, callouts, props tables
│   ├── lib/                # router, theme, highlighter, demo data
│   └── pages/              # one file per documentation page
└── vite.config.ts
```
