# Architecture

## Cascade and scope

Layer order is `reset, tokens, base, layouts, components, utilities, overrides`. The order statement is repeated in public entry bundles so import order between bundles remains predictable. Utilities intentionally outrank component rules. Consumer overrides should use the last layer, or normal unlayered declarations if their app owns that cascade.

Reset and reading styles opt in through `.up-root`; component selectors use `up-`. Global token declarations establish a shared vocabulary without changing unrelated layout. A page may include the framework alongside an existing stylesheet. Prefer low-specificity composition; do not use IDs to beat a component selector.

## Token dependencies

Primitive palette, typography, spacing and geometry feed semantic roles, which feed component properties. Themes replace semantic roles at `[data-up-theme]`. Components resolve values at use time, allowing inherited theme scopes. Token JSON is a representation of default declarations, not a resolver for every cascade combination. Breakpoints are documented values: CSS custom properties cannot be used inside media query conditions. Generated responsive selectors use literal breakpoints.

## Build boundaries

PostCSS bundles imports and cssnano generates production assets. Each component group bundles foundation for a predictable standalone result. This duplicates the foundation if many groups are imported separately; the full entry is the preferred choice for broad use. The library has no runtime npm dependencies. TypeScript is compiled to ESM and declarations independently of Vite. Vite only bundles docs and examples; documentation JavaScript never enters the CSS-only package entry.

## Interaction ownership

Enhancement uses one controller per opted-in subtree, event listeners with explicit disposal, and ARIA state updates tied to visible state. Native HTML handles as much as possible: form inputs, details/summary, dialog modal isolation and popovers. There is no custom select replacement when a native multiple select suffices. Disposing prevents future behavior; applications remain responsible for removing their markup.

Avoid two controllers for the same element, including framework state plus enhancement. Mount after HTML insertion; dispose before replacement. No module touches `document` at import time, permitting server-rendered applications.

## Example boundaries

Examples demonstrate local front-end behavior. Shopping carts, saved articles and preferences use browser memory or localStorage where indicated. Authentication and subscription forms validate and give local feedback; they do not claim to create accounts, charge money or send email. Production services must supply those boundaries.

## Distribution and local development

The source builds both an npm package and static documentation. `npm start` builds the CSS package and documentation, then serves the documentation and examples on loopback. `npm run dev` starts the source development server, and `npm run preview` serves the production build. No hosted service is required.

The package exposes built CSS, optional ESM interactions, declarations and token metadata. `npm pack` produces the same installable archive used for package validation. GitHub Pages serves the static `build` output; the deployed site requires no application server. CI validates changes before deployment. CSS and optional interactions have no runtime network dependency.
