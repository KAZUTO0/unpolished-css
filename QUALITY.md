# Verification report — 2 December 2026

Unpolished CSS 0.1.0 includes the framework, documentation, theme editor and eight examples. This report records checks completed against the local source and package archive. Public distribution targets npm and GitHub Pages; release and deployment status are verified separately from these test results.

## Automated verification

`npm run check` covers ESLint, Stylelint, Prettier, strict TypeScript, Vitest, CSS/TypeScript builds, gzip budgets, offline tarball installation and the documentation build.

| Evidence                 | Actual result                                                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Unit and DOM integration | 331 passed in five files                                                                                                          |
| Semantic color checks    | 168 checks across six themes: normal-text pairs at least 4.5:1, focus and boundary pairs at least 3:1                             |
| Interaction logic        | 38 checks covering keyboard navigation, dialog boundaries, teardown, disabled controls and shadow-root scope                      |
| Documentation            | 105 checks, including 70 component references, routes, demo states, JSX conversion and theme exports                              |
| Structural accessibility | 79 axe scans across 70 component pages, the playground and eight examples; no violations in the enabled rules                     |
| Examples                 | 14 checks including cart totals and focus after removal, sorting, filtering, saved articles and local form validation             |
| CLI                      | Six unit checks plus installed-archive init/add/theme/doctor and overwrite refusal                                                |
| Package                  | Offline installation of an actual npm archive; 19 CSS/data exports resolve; optional JS imports without a DOM                     |
| Runtime dependencies     | None                                                                                                                              |
| Builds                   | Full/core CSS, eight component groups, six themes, source maps, declarations, tokens and editor metadata; docs and eight examples |

The axe scans run in jsdom with color-contrast disabled because it does not render layout. They cover accessible names, roles and supported structural rules. The separate color checks cover defined token pairs, not every possible application combination. Neither establishes complete accessibility compliance.

## Local browser checks

Chrome was exercised directly against the local server on 2 December 2026. Observed checks include:

- Homepage rendering, documentation search and result navigation.
- Dropdown focus on opening and Tab dismissal to the next page control.
- Native dialog initial focus, boundary Tab navigation, Escape dismissal and trigger restoration.
- Tab switching past disabled tabs, combobox filtering and keyboard selection.
- Carousel end bounds, keyboard resizer bounds, OTP autofill and command-palette activation.
- Dark theme preview and matching exported color scheme.
- Homepage, playground and storefront at a 320px viewport without page overflow.
- Cart totals, focus on the next Remove button after deletion, and Close cart focus when empty.

The checks found and fixed a 10px mobile navigation overflow and native-dialog boundary focus loss. These browser checks are a targeted smoke test, not a completed cross-browser suite or approved visual baseline.

## Measured CSS performance

Actual generated minified bytes include source-map annotations. Compression uses Node's default gzip/Brotli settings.

| Artifact                  | Minified bytes | Gzip bytes | Brotli bytes | Gzip budget |
| ------------------------- | -------------: | ---------: | -----------: | ----------: |
| `dist/core.min.css`       |         15,824 |      3,748 |        3,242 |      20,480 |
| `dist/unpolished.min.css` |         79,050 |     12,953 |       10,274 |      51,200 |

Both budgets pass. Core includes tokens, scoped reset, typography, layouts, themes and accessibility. JavaScript is optional and separate. Reproduce with `npm run build && npm run size`; measurements are saved to `dist/sizes.json`.

## Cross-browser verification

[GitHub Actions](https://github.com/KAZUTO0/unpolished-css/actions/workflows/ci.yml) records the current build, test and deployment result. The workflow runs 185 browser cases across Chromium, Firefox, WebKit and mobile Chrome/Safari emulations, including 155 functional/accessibility/layout checks and 30 theme screenshot smoke checks. Snapshot comparisons remain disabled until visual baselines receive human review. Deployment requires the quality job to succeed.

The first remote run exposed undersized sidebar controls, inaccessible scrolling code samples and imprecise control labels; these were corrected. Subsequent testing identified an intrinsic grid-width issue in mobile Safari, addressed by explicitly constraining the page shell column. Refer to the linked workflow for the current result rather than treating an earlier local run as cross-browser evidence.

Physical-device, VoiceOver/NVDA, 200%/400% zoom and manual forced-colors reviews remain open. Browser automation and targeted Chrome inspection do not replace those checks.

## Distribution and privacy

The source, generated build and distribution archives are checked for unwanted branding and obsolete hosting references. Repository history and third-party development dependencies are outside the shipped-source scan. No external fonts, script services, tracking, runtime API calls, payment processing or email delivery are included. Example accounts, orders and analytics remain local demonstrations.

Start with `npm ci && npm start`; open `http://127.0.0.1:4173/docs/`. The server binds to loopback only. The same source builds the npm archive and static GitHub Pages documentation; the library itself has no runtime service dependency.
