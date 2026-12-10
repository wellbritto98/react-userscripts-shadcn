# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A userscript template (Tampermonkey / Violentmonkey / ScriptCat) built with React 19, Vite 8, Tailwind CSS v4 and shadcn/ui. All code lives in `userscript/`; the repo root holds only docs. README, code comments and commit messages are in Brazilian Portuguese, with Conventional Commits (`feat(escopo): ...`, `chore: ...`). The older Popgram app (Popmundo + Firebase) lives on the `popgram` branch, not on `master`.

## Commands

Run from `userscript/`:

- `npm run dev`: Vite dev server on `localhost:5173` with real HMR via vite-plugin-monkey (see "Dev mode" below).
- `npm run build`: `tsc --noEmit` (type check of `src/` only) and then `vite build`. Output is `dist/react-userscript.user.js`.
- `npx shadcn@latest add <component>`: add a shadcn component (new-york style, no prefix, lucide icons; see `components.json`).

There is no test runner and no linter. `npm run build` is the only check. `vite.config.ts` is covered by `tsconfig.node.json`, which the build script does not type-check.

## Dev mode

1. Run `npm run dev`. The server listens on `localhost` only, with CORS enabled.
2. Install `http://localhost:5173/__vite-plugin-monkey.install.user.js` in the userscript manager once. It shows up as `server:React Userscript` (the `server:` prefix comes from the plugin's `server.prefix` option). This script has no app code: it loads `__vite-plugin-monkey.entry.js` from the dev server, which imports `src/main.tsx` as ES modules, so HMR works.
3. Chromium 142+ (Chrome, Brave, Edge) blocks public sites from loading anything from localhost. Allow it in the target site's settings → "Apps no dispositivo" (formerly "Acesso ao localhost"/"Acesso à rede local"), or add e.g. `[*.]popmundo.com` under `chrome://settings/content` (or `brave://settings/content`). Without it, the app silently fails to appear.
4. Reload the page once. From then on, saving a file updates the page without a reload.

In dev the code runs as ES modules in the page's own context, so `window` is the host window. The built script runs in the userscript manager's context instead, which differs once grants are enabled (see below).

If the app doesn't appear, look for `__vite-plugin-monkey.entry.js` in DevTools → Network:

| What shows | Cause | Fix |
| --- | --- | --- |
| Not listed | Script not installed, disabled, or `match` doesn't cover the page | Check the manager and `match` |
| "Provisional headers are shown", no response | Browser blocked localhost | Step 3 |
| `(failed)` / `net::ERR_CONNECTION_REFUSED` | Dev server not running | `npm run dev` |
| `200` | Loaded | Check the Console tab for the error |

## Userscript header

The userscript metadata is set in the `monkey({ userscript: {...} })` block of `userscript/vite.config.ts`, not in a header comment. The plugin generates the `// ==UserScript==` block for both the dev script and the build. The `userscript` object takes any standard metadata key, typed by the plugin: `match`, `include`, `exclude`, `icon`, `require`, `resource`, `connect`, `run-at`, `noframes`, `downloadURL`, `updateURL` and so on. Keys it doesn't type go in `$extra`. `name`, `version`, `description` and `author` default to `package.json` values if omitted.

- `match` currently targets `https://*.popmundo.com/*`. Change it to the sites the script should run on.
- After changing any header field, restart `npm run dev` and reinstall the dev script from the install URL. The manager does not pick up header changes on its own.
- `vite-plugin-monkey` must stay the last plugin in the list.
- `build.fileName` sets the output name. `build.metaFileName` can also emit a header-only `.meta.js` for `updateURL`.

### `grant` and the GM_* APIs

The template sets `grant: "none"`, so the script runs with no special privileges. With `"none"` in the list, the plugin emits only `@grant none`, in both dev and build, and ignores any GM_* API the code uses. To use GM_* APIs (`GM_getValue`, `GM_setValue`, `GM_xmlhttpRequest`, `GM_addStyle`, ...):

1. Remove `grant: "none"` from `vite.config.ts` (or list the APIs explicitly). With no `grant`, the build adds an `@grant` line for each GM_* API the bundle uses (`build.autoGrant`, on by default), and the dev script gets every grant.
2. Import the APIs from `$`, the plugin's client alias (`vite-plugin-monkey/dist/client`), already typed through `vite-plugin-monkey/client` in `tsconfig.json`: `import { GM_getValue, GM_setValue, unsafeWindow } from "$";`
3. Restart `npm run dev` and reinstall the dev script.

Once any API is granted, the manager runs the built script in a sandbox: `window` is no longer the page's `window`, so use `unsafeWindow` (from `$`) to reach the page's JavaScript globals. The DOM is still shared, so `document` works as before. `GM_xmlhttpRequest` also needs `connect` entries for the hosts it calls.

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
