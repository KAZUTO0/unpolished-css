# Unpolished CSS

**Bold by design. Clear by default. Built from CSS.**

Unpolished CSS is a framework-agnostic neo-brutalist interface library: paper and ink, crisp borders, hard shadows, expressive type and accessible interaction patterns. Static components need no JavaScript. Themes are CSS variables; the optional TypeScript enhancement layer is dependency-free.

[Documentation](https://kazuto0.github.io/unpolished-css/) · [Source](https://github.com/KAZUTO0/unpolished-css)

The library has no mandatory runtime service, external fonts or tracking. Install the CSS package in your application, explore the hosted documentation, or build everything locally. Read [QUALITY.md](QUALITY.md) for verified behavior and remaining accessibility checks.

## Run locally

Node.js 22.12 or later is required for tooling.

```sh
npm ci
npm start
```

Open **http://127.0.0.1:4173/docs/**. The start command prepares the library, documentation and downloadable package before launching the local development server. It binds only to loopback.

For subsequent development, use `npm run dev`. To inspect the production build, run `npm run build:docs && npm run preview`, then open **http://127.0.0.1:4174/docs/**. Stop either server with Ctrl+C.

## Install

```sh
npm install unpolished-css
```

To install a local build instead, run `npm pack` in this repository and install the resulting archive in your application:

```sh
npm install /path/to/unpolished-css-0.1.0.tgz
```

```css
@import 'unpolished-css';
```

Or with a CSS-aware application bundler:

```js
import 'unpolished-css';
```

```html
<body class="up-root" data-up-theme="classic">
  <main class="up-container up-section">
    <button class="up-btn up-btn-primary up-btn-lg">Make something useful</button>
  </main>
</body>
```

`up-root` opts a subtree into the reset, reading typography and background. Components are explicitly namespaced. Without a bundler, copy `dist/unpolished.min.css` into your application and load it with `<link rel="stylesheet">`.

## Imports

| Entry                                  | Contents                                                               |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `unpolished-css`                       | Readable full stylesheet                                               |
| `unpolished-css/min.css`               | Minified full stylesheet                                               |
| `unpolished-css/core`                  | Tokens, scoped reset, base, typography, layouts, themes, accessibility |
| `unpolished-css/components/buttons`    | Buttons plus foundation                                                |
| `unpolished-css/components/cards`      | Card patterns plus foundation                                          |
| `unpolished-css/components/badges`     | Badges, tags, chips, avatars and indicators                            |
| `unpolished-css/components/forms`      | Native form controls and field layouts                                 |
| `unpolished-css/components/navigation` | Navigation, tabs, menus and pagination                                 |
| `unpolished-css/components/feedback`   | Alerts, dialog, drawers, toasts, tooltips and states                   |
| `unpolished-css/components/data`       | Tables, lists, timelines, code, accordion, calendar                    |
| `unpolished-css/components/advanced`   | Carousel, combobox, resizable panels and widgets                       |
| `unpolished-css/themes/dark`           | One theme; classic, pastel, mono, contrast, terminal also exist        |
| `unpolished-css/js`                    | Optional ESM enhancement, toast utility and TypeScript declarations    |
| `unpolished-css/tokens.json`           | Default token values for tooling                                       |
| `unpolished-css/custom-data.json`      | VS Code CSS custom-property completion metadata                        |
| `unpolished-css/source/*`              | Unbundled CSS and TypeScript source files                              |

Component entry points are groups, not individually tree-shaken selectors. Each includes the foundation for correct standalone rendering; prefer the full bundle when using many groups. Source maps accompany CSS and emitted JavaScript.

## Optional interactions

```js
import { enhance, toast } from 'unpolished-css/js';
const dispose = enhance(document);
// After your component tree is removed:
// dispose();
// A notification on a mounted interface:
// toast('Saved to this browser.');
```

```html
<button class="up-btn" data-up-open="example-dialog">Open dialog</button>
<dialog class="up-dialog" id="example-dialog" aria-labelledby="dialog-title">
  <h2 id="dialog-title">A focused conversation</h2>
  <p>Native modal isolation and Escape handling.</p>
  <button class="up-btn" data-up-close>Close dialog</button>
</dialog>
```

Call `enhance` after mounting markup and dispose before replacing it. It is safe to import during server rendering. Native details/summary, select, multiple select, inputs and popover behavior do not require enhancement. Dialogs, tabs, menus, comboboxes, carousels, OTP fields, command palettes and keyboard-resizable panels have opt-in controllers. They never initialize merely because the module is imported.

## Theming

```html
<html data-up-theme="pastel"></html>
```

```css
@layer overrides {
  [data-up-theme='brand'] {
    --up-primary: #ffde59;
    --up-radius: 0.25rem;
    --up-border-width: 2px;
  }
}
```

Primitive tokens feed semantic tokens and component overrides. Use the live playground to export custom CSS, a theme file, JSON tokens, HTML or a configuration file. Custom colors require their own contrast audit.

## Framework integration

- **React / Next.js:** import CSS from the application entry or root layout. Use a ref plus `useEffect(() => enhance(ref.current), [])` for optional behavior in a client component.
- **Vue / Nuxt:** import CSS globally. Enhance a template ref in `onMounted`, and call its disposer in `onBeforeUnmount`.
- **Svelte / SvelteKit:** import CSS in the layout and return the disposer from `onMount`.
- **Angular:** import CSS through the global styles entry; enhance in `ngAfterViewInit`, dispose in `ngOnDestroy`.
- **Astro / plain HTML:** import or link CSS; enhance in a client script after the markup exists. For Astro view transitions, dispose before swaps and enhance after navigation.

Framework lifecycles own DOM mounting. Do not use enhancement and a framework's stateful controller on the same component.

## CLI

After installing the package:

```sh
npx unpolished-css init --dir ./my-interface
npx unpolished-css add buttons --dir ./my-interface
npx unpolished-css theme pastel --dir ./my-interface
npx unpolished-css doctor --dir ./my-interface
```

The CLI uses only Node built-ins. `init` writes a complete HTML/CSS starter; `add` copies a standalone component group into `vendor/`; `theme` writes theme CSS and a small application guide; `doctor` validates configuration and stylesheet. Existing files are preserved. Apply a copied theme by loading its CSS and setting the theme attribute.

## Development and validation

```sh
npm run check
npx playwright install chromium firefox webkit
npm run test:browser
npm run test:visual -- --update-snapshots # baseline creation requires human review
```

`npm run check` covers lint, formatting, TypeScript, unit tests, builds, byte budgets and an offline installation of the packed package. Browser tests use Chromium, Firefox, WebKit and mobile viewport emulations; those are not a replacement for real Safari/Edge/device or assistive-technology testing. Visual snapshots are committed per platform when approved.

The framework targets WCAG 2.2 AA patterns. It does not confer compliance on an application. Labels, content, keyboard order and custom theme contrast remain application responsibilities. See [QUALITY.md](QUALITY.md).

## Repository

`src` contains the library; `docs` the documentation app; `playground` the theme editor; `examples` eight distinct interfaces; `packages/cli` the CLI; `tests` the automated checks. `dist` is generated package output and `build` is the static documentation output used for preview and GitHub Pages. [IMPLEMENTATION.md](IMPLEMENTATION.md) records decisions and phase evidence.

[Contribute](CONTRIBUTING.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)

MIT licensed. No external fonts or icon services are required.
