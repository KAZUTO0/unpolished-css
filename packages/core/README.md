# Core package architecture

The locally installable package is assembled from the repository root. `src/foundation.css` contains the scoped reset, token scales, typography, layout primitives, themes and accessibility defaults. `src/index.css` adds all component families, animation classes and utilities.

Import `unpolished-css` for the full bundle, or `unpolished-css/core` plus selected component exports such as `unpolished-css/components/buttons`. Standalone component bundles include foundation rules intentionally: a button import works without a separate reset or theme import. Consumers importing several standalone bundles should let their CSS bundler deduplicate common declarations, or choose the complete stylesheet.

All classes use `up-`. Apply `.up-root` to an application boundary to opt into the scoped reset, typography and reading colors. Theme scopes use `data-up-theme="classic|pastel|mono|contrast|dark|terminal"`. Customize `--up-*` variables at the root or a `.up-root` / theme scope. Derived spacing and shadow tokens are recomputed at these boundaries.

Layers: `reset, tokens, base, layouts, components, utilities, overrides`. Utilities override component styles; consumer rules in `@layer overrides` take final precedence. Class selectors are wrapped in `:where()` to keep specificity low.

Responsive naming is `up-md-grid-2`, `up-lg-flex`, `up-sm-gap-4` at 40rem, 48rem, 64rem and 80rem respectively. Base `up-grid-2` deliberately always creates two columns; use `up-grid up-md-grid-2` for one mobile column and two desktop columns.

Container queries progressively improve card padding and `.up-container-split`. Native form elements, details/summary and progress work without JavaScript. Optional interaction modules supply keyboard-aware composite widgets; CSS alone does not implement their behavior.
