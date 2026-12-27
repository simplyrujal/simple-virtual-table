---
name: release
description: Release a new version of both npm packages when they have changed, and update the docs website
---

# Release

Publish new versions of `simple-virtual-table-react` and `simple-virtual-table-svelte`, and update the
docs website. An optional argument sets the version: `patch`, `minor`, `major`, or an exact number.

Pushing a version bump to `main` publishes to npm and cannot be undone. Being asked to run this release
covers the commit and the push, except where a step below says to ask.

## 1. Check the starting point

```bash
git fetch origin
git status -sb
npm view simple-virtual-table-react version
npm view simple-virtual-table-svelte version
```

- Be on `main` and not behind `origin/main`. If not, stop and say so.
- If a version in `packages/*/package.json` is already ahead of npm, an earlier release did not finish.
  Find out why before bumping again.

## 2. Look for changes

```bash
LAST=$(git log -1 --format=%H -G'"version":' -- packages/react-virtual/package.json)
git log --oneline $LAST..HEAD -- packages
git diff --stat $LAST -- packages
git status --short -- packages
```

This covers committed and uncommitted work. `git diff` leaves out untracked files, so read the
`git status` output too.

- **Nothing changed in `packages/`:** do not release. Say so. If only the docs changed, offer to push
  those on their own.
- **Changed:** read the full diff. The version and the docs must describe what the code does, not what
  the commit messages say.
- **Uncommitted files:** include the ones that belong to this release. Leave out unrelated files, such
  as `.DS_Store`, and mention them. Ask if it is unclear.
- **Only one package changed:** apply the `parity` skill. Both packages are released with the same
  version.

## 3. Choose the version

Use the argument if there is one. Otherwise:

| Change | Bump |
| :----- | :--- |
| Fixes, internal changes, dependencies | patch |
| New props, components or exports that break nothing | minor |
| Removed or renamed exports, changed defaults or behaviour | major |

Ask before a major release, or when the argument is smaller than the changes call for.

## 4. Update the version and the docs

- `version` in both `packages/*/package.json`
- `VERSION` in `apps/docs/src/config.ts`, and the badge in `apps/docs/src/pages/home.tsx`
- A new entry at the top of the version history in `apps/docs/src/pages/migration.tsx`, with upgrade
  steps if users must change anything
- Every docs page and both package READMEs that describe something that changed, including
  `apps/docs/src/reference/` for props and `limitations.tsx` for lifted limits
- An example for each new feature

Search for the old version number afterwards, so none is left behind by mistake.

## 5. Verify

```bash
pnpm build
pnpm --filter react-app lint
pnpm --filter svelte-app check
```

- Read the output: `pnpm build:svelte` can print type errors and still succeed.
- There are no automated tests. Check what changed in a browser, in both demo apps and on the docs site.
- If anything fails, stop. Do not push.

## 6. Commit and push

Use Conventional Commits, with the packages and the docs in separate commits. End the package commit
subject with `release vX.Y.Z`. Stage files by path, then push `main` once, with all commits together.

## 7. Confirm the release

The push starts "Publish Simple Virtual Table Packages" and "Deploy docs website". Wait for both:

```bash
curl -s "https://api.github.com/repos/simplyrujal/simple-virtual-table/actions/runs?head_sha=$(git rev-parse HEAD)"
```

Then check that `npm view <package> version` shows the new version for both packages, and that
<https://simplyrujal.github.io/simple-virtual-table/> shows it too. npm can take a few minutes to
update after the workflow succeeds.

Report the version, what changed, and anything that was skipped or failed.
