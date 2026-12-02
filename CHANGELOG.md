# Changelog

## Unreleased

- Preserve readonly OTP digits during paste, autofill and Backspace navigation.
- Update the locked development dependency `cross-spawn` to 7.1.2 to address GHSA-ghv9-86vm-4v8m.

## 0.1.0 — Release preparation, 2 December 2026

- Prepared the package for npm distribution and static documentation for GitHub Pages.
- Added one-command local startup, production preview and a root URL redirect to documentation.
- Fixed focus visibility for pressed controls, progress contrast and select arrows in nested themes.
- Improved menu Tab traversal, shadow-root handling, combobox disabled/IME behavior, dialog boundaries and cleanup.
- Preserved cart focus after removal and corrected mobile documentation navigation overflow.
- Hardened malformed/encoded routes, skip links, demo state controls, JSX form serialization and custom-theme color schemes.
- Expanded regression coverage and recorded direct local Chrome checks in QUALITY.md.

The initial framework includes namespaced layered CSS, three token levels, six themes, native controls, responsive layouts, optional TypeScript interactions, 70 component references, a theme playground, eight templates and a dependency-free CLI. Registry and local archive installation share the same package exports.
