# Architecture and conventions

How this app is put together, and the Angular practices it follows.

## Folder structure

```
src/app/
  core/       App-wide, used once: layout shell, routing setup, storage
  shared/     Reusable and feature-agnostic: UI components, utils
  features/   One folder per area, each lazy-loaded
    problems/   models, problem data, catalog service, list page
    workspace/  editor, preview, checks, timer: components, store, services, sandbox
    history/    attempts: model, store, page
```

Inside a feature: `pages/` (routed), `components/` (presentational), `store/`
(state), `services/`, `models/`, plus feature-specific folders like `sandbox/`.

Rules of thumb:

- `shared` never imports from `core` or `features` (one exception: shared UI may
  use a feature's model type, like `Difficulty`).
- Features don't reach into each other's components; they share through
  services, stores and models.
- Path aliases instead of `../../..`: `@core/*`, `@shared/*`, `@features/*`.

## Angular practices

- **Standalone components only**, no NgModules.
- **Signals everywhere**: `input()`, `output()`, `computed()`, `viewChild()`.
  No `@Input()` decorators.
- **OnPush** on every component (enforced by ESLint), and the app is **zoneless**.
- **`inject()`** instead of constructor injection.
- **New control flow**: `@if`, `@for` with `track`, `@switch` (enforced by ESLint).
- **Lazy routes** with `loadComponent`; route params arrive as component inputs
  (`withComponentInputBinding`).
- **Page titles** through a custom `TitleStrategy` ("Problem | Practice Room").
- **File names follow the Angular 20+ style guide**: `timer-ring.ts`, not
  `timer-ring.component.ts`.
- **Host bindings** through the `host` object, not `@HostBinding`.

## State management

- **NgRx SignalStore** for feature state:
  - `WorkspaceStore`: provided on the workspace page, so it lives and dies with
    it. Holds the files, timer, check results and console.
  - `AttemptsStore`: app-wide (`providedIn: 'root'`), loads history once.
- **Plain signals** inside a component when state is purely local (the active
  editor tab, for example).
- Side effects (saving drafts, running checks) live in store methods, so
  components stay thin.

Why SignalStore: it's small, built on signals, typed end to end, and the
current standard for Angular state. A full Redux-style store would be overkill
here.

## Libraries vs our own code

Libraries where they're clearly better:

- **CodeMirror 6**: the editor
- **Angular Aria**: accessible tabs
- **NgRx SignalStore**: state
- **Fontsource**: self-hosted fonts (no third-party font requests)

Our own code where it's small and specific:

- **IndexedDB wrapper** (`core/storage`): about 40 lines, with a memory fallback
- **Sandbox and check runner**: the core of the product
- **Timer ring**

## Themes

Light and dark, chosen from a small theme button in the header that opens a
native `popover` (Light / Dark / System). The popover closes with Esc or a click
outside and returns focus to the button, with no library needed. "System"
follows the OS setting live; a manual choice is remembered in `localStorage`.

Colours are **semantic tokens** (`primary`, `on-primary`, `canvas`, `success`,
`code-bg`…) defined in Tailwind's `@theme`. Dark overrides them on
`:root[data-theme='dark']`, so components never mention a theme. The code
editor reads the same variables. A tiny inline script in `index.html` applies the
theme before Angular starts, so there's no flash. `color-scheme` is set too, so
scrollbars and form controls match.

## The sandbox

User code runs in an `<iframe sandbox="allow-scripts allow-forms allow-modals">`
**without** `allow-same-origin`, so it can't touch the app, its storage or
cookies. A small harness script is injected before the user's code:

- forwards `console.*` and errors to the app with `postMessage`
- runs checks when asked, with helpers like `click`, `type`, `press`, `waitFor`

Each check runs in a **fresh hidden iframe**, so checks can't leak state into
each other. Checks are sent as source text, which is why they must be
self-contained (a unit test enforces this).

## Imports

ESLint (`simple-import-sort`) enforces this order, one blank line between groups:

1. Angular (`@angular/*`)
2. Other packages
3. Our components (`.../components/`, `.../ui/`, `.../pages/`)
4. Our stores and services
5. Everything else of ours (models, utils, data)

## Tooling

| Command                   | What it does                          |
| ------------------------- | ------------------------------------- |
| `npm start`               | Dev server on http://localhost:4200   |
| `npm run lint`            | ESLint, including template a11y rules |
| `npm run format`          | Prettier                              |
| `npm test`                | Vitest unit tests                     |
| `npm run e2e`             | Playwright end-to-end + axe           |
| `npm run storybook`       | Component stories on :6006            |
| `npm run build-storybook` | Static Storybook                      |

## Accessibility (WCAG 2.2 AA)

Automated:

- `@angular-eslint/template` accessibility rules on every template
- **axe** in Playwright on every page, in both light and dark (WCAG 2.0, 2.1 and
  2.2, A and AA)
- Storybook a11y add-on set to fail on violations

Built in:

- Skip link, landmarks (`header`, `nav`, `main`), one `h1` per page
- `aria-current="page"` on the active nav link
- Visible 3px focus ring everywhere
- Targets at least 24px (most are 44px)
- All colour pairs checked for contrast (text ≥ 4.5:1, UI parts ≥ 3:1), then
  measured on the rendered pages in both themes
- Dark mode avoids near-black and uses slightly heavier text, because light
  text on very dark backgrounds blurs (halation) even when the ratio passes
- `prefers-reduced-motion` turns animation off
- The timer uses `role="timer"` and speaks in whole minutes, so screen readers
  aren't flooded every second
- Check results are announced through a `role="status"` region
- The editor doesn't trap the keyboard: Esc then Tab leaves it

Manual checklist, run before a release:

- [ ] Do a full round with the keyboard only (open, code, run checks, finish)
- [ ] VoiceOver: headings, tabs, timer and check results read sensibly
- [ ] Zoom to 200%: nothing overlaps or gets cut off
- [ ] Windows High Contrast / forced colours: focus and buttons still visible
- [ ] Reduced motion on: no animations
