---
name: parity
description: Mirror a change across the React and Svelte virtual-table packages so their public APIs and behavior stay in sync
whenToUse: Use when a change touches one library's public API, props, or rendering behavior and the other framework should match.
---

# Cross-Framework Parity

Apply a change symmetrically to `packages/react-virtual/` and `packages/svelte-virtual/`.

## 1. Locate the counterpart

The packages mirror each other file-for-file:

| React | Svelte |
| :---- | :----- |
| `lib/table/table.tsx` | `lib/table/table.svelte` |
| `lib/table/thead.tsx` | `lib/table/thead.svelte` |
| `lib/table/tbody.tsx` | `lib/table/tbody.svelte` |
| `lib/table/tr.tsx` | `lib/table/tr.svelte` |
| `lib/table/th.tsx` | `lib/table/th.svelte` |
| `lib/table/td.tsx` | `lib/table/td.svelte` |
| `lib/s-table/*.tsx` | `lib/s-table/*.svelte` |
| `lib/index.ts` | `lib/index.ts` |

These files hold framework-independent logic and must stay byte-identical, so copy them across:
`lib/table/{offsets,fill}.ts` and `lib/s-table/{schema,format,columns,sort,merge,expand,layout,height-animator,detail-loader}.ts`.

In `lib/s-table/`, React keeps sorting, expansion and header cells in `use-sorted-rows.ts`,
`use-expansion.ts` and `header-cells.tsx`; Svelte keeps them inside `s-table.svelte`.

Svelte has no direct counterpart for `context.ts`; React equivalents live in the corresponding
component file.

## 2. Compare the public surface

Read both `lib/index.ts` files and both component prop types. List every difference introduced by
the change:

- Prop names and types must match (casing aside: React `camelCase`, Svelte `$props()` keys same).
- Default values must match.
- Exported names must match.

## 3. Port the change

- Translate idiomatically — do **not** transliterate. React `useMemo` ↔ Svelte `$derived`;
  React `useEffect` ↔ Svelte `$effect` (both only for external side effects).
- Keep rendering logic equivalent so row heights and virtualization math stay identical.
- Apply the rules in `.dsh/rules/` to each side.

## 4. Verify both

```bash
pnpm build:react
pnpm build:svelte
pnpm --filter svelte-app check
```

All must pass. If parity is intentionally broken (a framework-specific feature), state that
explicitly in your summary and note the gap.
