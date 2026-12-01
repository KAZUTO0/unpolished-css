# Contributing

Start with a focused problem: a reproducible accessibility issue, a missing documented state, an RTL layout bug or a documentation correction. Search existing issues before opening one. No public issue URL is claimed until a repository is created.

1. Use Node 22.12+ and run `npm ci`.
2. Run `npm run build` and `npm run dev`; docs are at `/docs/`.
3. Change the smallest relevant module. Preserve `up-` naming and cascade order.
4. Add meaningful regression coverage for behavior; do not mirror implementation internals.
5. Run `npm run check` and relevant browser projects. Inspect visual changes before updating baselines.
6. Include the problem, resulting behavior, validation and remaining risks in your pull request.

New components need semantics, keyboard behavior where applicable, labels, states, themes, RTL, forced colors, reduced motion and narrow-container behavior. A CSS-only component should not acquire a runtime dependency. Every public import must resolve from a packed and installed archive.

Good first contributions are scoped in [ROADMAP.md](ROADMAP.md). Maintainers should open one issue per item with acceptance criteria and reproduction steps. Contributions use the project's MIT license. Follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

Use Conventional Commit-style summaries (`fix:`, `feat:`, `docs:`) where useful. Before 1.0, additive features use minor releases; bug fixes use patches; breaking changes require a minor bump with migration notes. Stable 1.x follows semantic versioning.
