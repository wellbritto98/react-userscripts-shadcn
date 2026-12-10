# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A userscript template (Tampermonkey / Violentmonkey / ScriptCat) built with React 19, Vite 8, Tailwind CSS v4 and shadcn/ui. All code lives in `userscript/`; the repo root holds only docs. README, code comments and commit messages are in Brazilian Portuguese, with Conventional Commits (`feat(escopo): ...`, `chore: ...`). The older Popgram app (Popmundo + Firebase) lives on the `popgram` branch, not on `master`.

## Commands

Run from `userscript/`:

- `npm run dev`: Vite dev server on `localhost:5173` with real HMR via vite-plugin-monkey. Install `http://localhost:5173/__vite-plugin-monkey.install.user.js` in the userscript manager once; it loads code from the dev server. Chromium 142+ also needs the target site allowed to reach localhost (site settings → "Apps no dispositivo"), or nothing appears. README has a troubleshooting table based on the `__vite-plugin-monkey.entry.js` network request.
- `npm run build`: `tsc --noEmit` (type check of `src/` only) and then `vite build`. Output is `dist/react-userscript.user.js`.
- `npx shadcn@latest add <component>`: add a shadcn component (new-york style, no prefix, lucide icons; see `components.json`).

There is no test runner and no linter. `npm run build` is the only check. `vite.config.ts` is covered by `tsconfig.node.json`, which the build script does not type-check.

## Userscript header

The userscript metadata (`name`, `match`, `grant`, `version`, ...) is set in the `monkey({ userscript: {...} })` block of `userscript/vite.config.ts`, not in a header comment. `match` currently targets `https://*.popmundo.com/*`. After changing any header field, restart `npm run dev` and reinstall the dev script. `vite-plugin-monkey` must stay the last plugin in the list.

## Architecture: Shadow DOM isolation (no iframe)

The app runs in the page's own `window`, so it can read and change the host DOM directly, but its CSS is sealed inside a shadow root. Several files work together to make this hold:

- `src/main.tsx` appends a host `<div id="react-userscript-host">` to `document.body` (and skips mounting if it already exists), attaches an open shadow root, injects `globals.css`, and mounts React into `#app` inside it, wrapped in `ShadowRootProvider`.
- `import globalsStyle from "./globals.css?style"` (a vite-plugin-monkey feature, typed by `vite-plugin-monkey/style`) yields an `HTMLStyleElement` that is placed in the shadow root and hot-swapped on HMR.
- `src/globals.css` defines the shadcn theme on `:host`, not `:root`, because `:root` does not reach into a shadow root. `:host { all: initial }` cuts inheritance of font, color and so on from the page. Dark mode is the `dark` class on `#app` (`@custom-variant dark (&:is(.dark *))`).
- `src/lib/register-css-properties.ts` exists because browsers ignore `@property` inside shadow roots. It parses the injected CSS and calls `CSS.registerProperty` on the document for Tailwind's `--tw-*` properties, and re-runs it through a `MutationObserver` when HMR replaces the style. Without it, shadows, rings and transforms break.
- `src/lib/shadow-root.tsx` exposes `useShadowRoot()`.

## Rules when writing UI

- **Portals:** Radix/shadcn components that portal (Dialog, Popover, Select, DropdownMenu, Tooltip, Sheet, ...) render into `document.body` by default, which puts them outside the shadow root with no styles. Their `Portal` must get `container={useShadowRoot()}`. When adding such a component with the shadcn CLI, edit its generated `*Portal` wrapper (example in `SHADCN_SETUP.md`).
- Use Tailwind classes with no prefix (the shadow root already isolates them). Use `cn()` from `@/lib/utils` to merge classes.
- `rem` follows the host page's `<html>` font-size, so Tailwind sizes shift if the site changes it.
- Sites with a strict CSP may block the dev script served from localhost. The production build is not affected.
- `@/` is an alias for `userscript/src/` (set in both `vite.config.ts` and `tsconfig.json`). Use `log()` from `src/utils.ts` for prefixed console output.
