# Unpolished CSS implementation record

## Architecture decided before implementation

- Package: `unpolished-css`; display name: **Unpolished CSS**; prefix: `up-`; custom properties: `--up-*`; theme attribute: `data-up-theme`.
- Package version: `0.1.0`. Distribution supports npm installation, a local archive and static documentation on GitHub Pages.
- CSS cascade order: `reset, tokens, base, layouts, components, utilities, overrides`. Resets and base styles are scoped to `.up-root` (or opt-in component classes), so importing a component does not restyle unrelated applications.
- Three token layers: primitives → semantic roles → component overrides. Six attribute themes: classic, pastel, mono, contrast, dark, terminal. Default system fonts; no network assets.
- Standalone component bundles include foundation tokens and accessibility rules. An additional foundation-only entry supports selective source imports. Duplication across independent component bundles is an explicit convenience tradeoff.
- Static HTML uses native controls. TypeScript enhancement is opt-in, idempotent and disposable. Dialogs use native modal focus isolation; details/summary handles collapsibles without JavaScript.
- PostCSS resolves CSS imports and minifies with source maps. TypeScript emits ESM plus declarations. Vite builds the documentation and eight examples independently of package assets.
- Documentation is a client-side static app with hash routes and real component demonstrations, searchable navigation, integration snippets and theme editing. No backend is implied by demo forms or sample commerce data.
- CLI uses Node built-ins, explicit output directories, and refuses to overwrite user files.

## Project structure

`src/{tokens,reset,base,typography,layouts,components,utilities,themes,animations,accessibility,javascript}`, `packages/{core,cli}`, `docs`, `examples`, `playground`, `tests/{unit,browser}`, `scripts`, `dist`, `.github`.

## Design language

Paper and ink establish the reading surface; yellow marks primary actions, with pink, blue and green reserved for supporting emphasis. Three-pixel borders, square corners, solid four-pixel shadows, editorial type and deliberate whitespace form the default. Compact applications may reduce shadow and spacing using tokens.

## Acceptance criteria

- All public exports resolve in an installed tarball; CSS and JS build with source maps and TypeScript declarations.
- Core CSS <20 KiB gzip; full CSS <50 KiB gzip, measured from actual artifacts.
- Static components require no JavaScript runtime dependencies.
- Unit tests exercise state, keyboard behavior and teardown. Browser tests exercise navigation, theme editing, interactive components, responsive overflow and automated accessibility.
- CSS lint, JS/TS lint, formatting, typecheck, build and package validation pass.
- Each documented component has a working preview, import/usage, API/states, customization, accessibility and common mistakes sections.
- Eight distinct usable static example interfaces exist; local-only actions clearly describe their scope.
- Browser coverage and accessibility evidence distinguish automated engine tests from real-device and assistive-technology audits.

## Phase checklist

- [x] 1. Foundation, tokens, reset, typography, themes and build tools
- [x] 2. Core component styles
- [x] 3. Layouts and utilities
- [x] 4. Optional interactive modules and tests
- [x] 5. Documentation and theme playground
- [x] 6. Eight templates, integration guides and CLI
- [ ] 7. Lint, tests, browser QA, package validation, performance and extended browser review

Verification was refreshed on 2 December 2026; see QUALITY.md for evidence and limits.

## Phase results

| Phase                    | Implemented files and decisions                                                                                                                                                                             | Verification and remaining limits                                                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Foundation           | `src/tokens`, `reset`, `base`, `typography`, `themes`, `accessibility`; PostCSS and strict TS build configs. Low-specificity root tokens, inherited semantic themes and recomputed derived spacing/shadows. | CSS lint/build and 168 semantic contrast checks pass. Theme selector specificity and invalid pseudo-element selectors were found and fixed. Targeted local Chrome checks pass; automated engine checks run in GitHub Actions. |
| 2 — Components           | Eight files in `src/components`; native controls and semantic composition cover 70 documented patterns.                                                                                                     | Every used framework class resolves to an implemented selector. Static structural scans and JSX syntax checks pass. Targeted browser smoke checks pass; complete visual-state coverage remains open.                          |
| 3 — Layout and utilities | `src/layouts`, `src/utilities`, `src/animations`; logical properties, fixed documented breakpoints, container queries and reduced-motion rules.                                                             | Lint/build pass. Hidden-state precedence fixed in overrides. 320px Chrome reflow passes for home, playground and storefront; RTL/forced-colors review remains open.                                                           |
| 4 — Interactions         | `src/javascript/{shared,index,tabs,dialogs,menus,advanced,toast}.ts`; native dialogs and details, scoped opt-in controllers, disposal, text-only toasts.                                                    | 38 logic tests and strict typecheck pass; Chrome dialog boundaries, Escape, menus, tabs and combobox behavior verified; device review remains open.                                                                           |
| 5 — Docs and playground  | `docs/{index,main,catalog,guides,jsx,site}`, `playground`; search, route navigation, live demos, variant/size/state selectors, three code formats, theme persistence and five export types.                 | 105 documentation checks pass, including 70 component references and 71 structural axe scans. Theme exports preserve full selected theme roles. Production build passes. Desktop and 320px Chrome inspection completed.       |
| 6 — Templates and CLI    | Eight `examples/*/index.html` entries with shared local interactions; `packages/cli`. Example interfaces use only framework CSS and inline SVG/illustration geometry.                                       | 14 example checks pass; installed archive CLI commands and overwrite refusal verified. No real authentication, commerce, subscription or analytics backend is claimed.                                                        |
| 7 — Verification         | `tests`, `scripts`, `.github`, README, MIT license, contribution/security/conduct policies, roadmap, package exports and reports.                                                                           | All 331 unit/DOM checks plus lint/format/type/build/package checks pass. Gzip: 3,748-byte core; 12,953-byte full. Browser, visual and manual accessibility gates remain incomplete; see QUALITY.md.                           |

The implementation checklist records shipped source, not a production-compliance claim. Phases 1–6 have functional source and automated non-browser verification. Phase 7 remains open for reviewed visual baselines and manual accessibility audits. No tests or screenshots were fabricated.

## Resume instructions

Run `npm ci`, `npm run check`, `npx playwright install chromium firefox webkit`, then `npm run test:browser` on an unrestricted host. Resolve browser failures before updating approved visual baselines. Read QUALITY.md and ROADMAP.md for remaining manual checks. Source package output is `dist/`; static website output is `build/`; run `npm start` to build and serve the documentation on this machine.
