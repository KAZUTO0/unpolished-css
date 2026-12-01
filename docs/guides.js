export const guidePages = [
  [
    'getting-started',
    'Getting started',
    'Start building with a small, predictable CSS foundation.',
  ],
  ['installation', 'Installation', 'Install the package in your app, or build it from source.'],
  ['design-philosophy', 'Design philosophy', 'Expressive by choice. Useful by default.'],
  ['design-tokens', 'Design tokens', 'One vocabulary, from raw values to component decisions.'],
  ['theming', 'Theming', 'Six starting points. Unlimited room to make them yours.'],
  ['typography', 'Typography', 'Big ideas deserve a clear hierarchy.'],
  ['layouts', 'Layouts', 'Compose pages with a handful of flexible primitives.'],
  ['utilities', 'Utilities', 'Small adjustments without inventing another component.'],
  ['animations', 'Animations', 'A little physical feedback goes a long way.'],
  [
    'accessibility',
    'Accessibility',
    'Strong defaults need thoughtful implementation and honest verification.',
  ],
  [
    'browser-compatibility',
    'Browser compatibility',
    'Modern CSS, native controls, and explicit progressive enhancement.',
  ],
  [
    'integrations',
    'Framework integrations',
    'The framework is CSS. Your application stack is your choice.',
  ],
  ['changelog', 'Changelog', 'An accurate record of what changed.'],
  ['contributing', 'Contributing', 'Help make the rough edges intentional.'],
  ['roadmap', 'Roadmap', 'A practical path toward a more dependable toolkit.'],
];
export const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const codeBlock = (code, language = 'HTML') =>
  `<div class="code-block"><div class="code-toolbar"><span>${language}</span><button data-copy-code aria-label="Copy ${language} code">Copy</button></div><pre tabindex="0" aria-label="${language} code example"><code>${escapeHtml(code)}</code></pre></div>`;
const table = (headings, rows) =>
  `<div class="table-scroll"><table class="guide-table"><thead><tr>${headings.map((heading) => `<th scope="col">${heading}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export function guideContent(id) {
  switch (id) {
    case 'getting-started':
      return `<h2>Start with a solid foundation.</h2><p>Unpolished CSS is a CSS-first framework built around visible structure: thick borders, offset shadows and confident typography. Static components have no JavaScript runtime dependencies.</p>${codeBlock('npm install unpolished-css', 'SHELL')}<p>The package supplies CSS and optional JavaScript. It requires no account, external fonts or runtime service.</p>${codeBlock('import "unpolished-css";', 'JAVASCRIPT')}${codeBlock('<main class="up-root up-container up-p-6">\n  <h1 class="up-display">Make something yours.</h1>\n  <button class="up-btn up-btn-primary">Get started</button>\n</main>')}<h2>Three things to know</h2><ol><li><strong>Opt in to base styles.</strong> Add <code>up-root</code> to your page or application root. Components also carry their own styling.</li><li><strong>Use classes to compose.</strong> Components start with <code>up-</code>; variables start with <code>--up-</code>.</li><li><strong>Enhance only when needed.</strong> A card needs CSS. Managed tabs and dialogs also need the optional interaction module.</li></ol><h2>Choose your next step</h2><div class="catalog-grid"><a class="catalog-link" href="#components">Explore components<span>Live examples and their API</span></a><a class="catalog-link" href="#playground">Make a theme<span>Preview, adjust and export</span></a><a class="catalog-link" href="#examples">Start from a template<span>Eight distinct interfaces</span></a></div>`;
    case 'installation':
      return `<div class="up-alert up-alert-info"><strong>v0.1.0 preview.</strong> Start with the package, or run the documentation from source with <code>npm start</code>.</div><h2>Install from npm</h2>${codeBlock('npm install unpolished-css', 'SHELL')}<h2>Build and install from source</h2>${codeBlock('npm ci\nnpm run build\nnpm pack\n\n# In your application:\nnpm install /path/to/unpolished-css-0.1.0.tgz', 'SHELL')}<h2>Full stylesheet</h2>${codeBlock('@import "unpolished-css";', 'CSS')}<p>Or import the same stylesheet through a bundler:</p>${codeBlock('import "unpolished-css";', 'JAVASCRIPT')}<h2>Selective imports</h2>${codeBlock('import "unpolished-css/core";\nimport "unpolished-css/components/buttons";\nimport "unpolished-css/components/forms";\nimport "unpolished-css/themes/dark";', 'JAVASCRIPT')}<p>Independent component bundles include their foundation. For precise bundling, use the source CSS entries and let PostCSS resolve imports.</p><h2>Optional behavior</h2>${codeBlock('import { enhance } from "unpolished-css/js";\n\nconst dispose = enhance(document);\n// Call dispose() before removing an enhanced view.', 'JAVASCRIPT')}<h2>Plain HTML</h2><p>Copy the built CSS from <code>dist/unpolished.min.css</code> into your static assets and use a normal stylesheet link. Serve optional JavaScript as ES modules.</p>${codeBlock('<link rel="stylesheet" href="/assets/unpolished.min.css" />\n<body class="up-root">…</body>')}<h2>CLI</h2>${codeBlock('# After installing the package:\nnpx unpolished-css init\nnpx unpolished-css add buttons\nnpx unpolished-css theme pastel\nnpx unpolished-css doctor', 'SHELL')}<p>Run the CLI from the intended project directory. It refuses to overwrite existing files.</p>`;
    case 'design-philosophy':
      return `<h2>Structure is the ornament.</h2><p>Our visual language combines editorial typography, geometric composition and the directness of old software interfaces. Borders define relationships. Shadows communicate physical feedback. Color earns its place by expressing purpose.</p><h2>Useful before loud</h2><p>A page can be expressive without making every element compete for attention. Use the primary color for the most important action, quiet surfaces for reading, and strong headings to guide the eye.</p><h2>Principles</h2><ul><li><strong>Visible structure:</strong> a readable grid, clear boundaries and generous spacing.</li><li><strong>Physical feedback:</strong> controls respond as if they have weight.</li><li><strong>Honest materials:</strong> solid colors, square edges and hard shadows.</li><li><strong>Human scale:</strong> readable text, usable targets and enough room to breathe.</li><li><strong>Room to adapt:</strong> semantic tokens let the personality change without rewriting components.</li></ul><h2>Not everything needs a shadow.</h2><p>In dense applications, use flat tables and understated form fields. Reserve elevation for actions and meaningful groups. Neo-brutalism should clarify the task, not become the task.</p>`;
    case 'design-tokens':
      return `<h2>Three layers of decisions</h2>${table(
        ['Layer', 'Example', 'Purpose'],
        [
          [
            'Primitive',
            '<code>--up-yellow: #ffde59</code>',
            'A raw value without contextual meaning.',
          ],
          [
            'Semantic',
            '<code>--up-primary: var(--up-yellow)</code>',
            'A role that can change across themes.',
          ],
          [
            'Component',
            '<code>--up-btn-bg: var(--up-primary)</code>',
            'A targeted override for one component.',
          ],
        ],
      )}<h2>Frequently used tokens</h2>${table(
        ['Family', 'Properties'],
        [
          [
            'Color',
            '<code>--up-bg</code>, <code>--up-surface</code>, <code>--up-text</code>, <code>--up-muted</code>, <code>--up-border</code>',
          ],
          [
            'Intent',
            '<code>--up-primary</code>, <code>--up-secondary</code>, <code>--up-success</code>, <code>--up-warning</code>, <code>--up-danger</code>, <code>--up-info</code>',
          ],
          [
            'Space',
            '<code>--up-space-unit</code>, <code>--up-space-1</code> through <code>--up-space-24</code>',
          ],
          [
            'Structure',
            '<code>--up-border-width</code>, <code>--up-radius</code>, <code>--up-shadow-offset</code>',
          ],
          [
            'Type',
            '<code>--up-font</code>, <code>--up-font-display</code>, <code>--up-font-mono</code>, <code>--up-font-size</code>',
          ],
          ['Motion', '<code>--up-motion-speed</code>, <code>--up-duration-normal</code>'],
        ],
      )}<h2>Override in a local scope</h2>${codeBlock('.campaign {\n  --up-primary: #b8f5a2;\n  --up-border-width: 2px;\n  --up-shadow-offset: 6px;\n}', 'CSS')}<p>Variables inherit. Set them on a theme root, a section, or a single component. Component variables offer precise escape hatches; semantic variables keep the whole interface consistent.</p><h2>Breakpoint values</h2><p>The responsive utility breakpoints are compiled media queries. CSS custom properties cannot be substituted into media-query conditions. Use the published source values when adding your own responsive rules.</p>`;
    case 'theming':
      return `<h2>Change the attribute. Keep the markup.</h2>${codeBlock('<html data-up-theme="pastel">\n  <body class="up-root">…</body>\n</html>')}<p>Choose <code>classic</code>, <code>pastel</code>, <code>mono</code>, <code>contrast</code>, <code>dark</code> or <code>terminal</code>. Theme rules change semantic tokens; component classes stay the same.</p><h2>Scope a theme to a section</h2>${codeBlock('<section class="up-root up-p-6" data-up-theme="dark">\n  <h2>A different mood.</h2>\n  <button class="up-btn up-btn-primary">Keep building</button>\n</section>')}<h2>Create your own</h2>${codeBlock('[data-up-theme="studio"] {\n  --up-bg: #f9f7ff;\n  --up-surface: #ffffff;\n  --up-text: #171717;\n  --up-border: #171717;\n  --up-primary: #c4a1ff;\n  --up-secondary: #b8f5a2;\n}', 'CSS')}<p>Always check contrast after changing colors. Theme generation cannot ensure every foreground/background pairing is accessible.</p><a class="up-btn up-btn-primary" href="#playground">Open the theme playground</a>`;
    case 'typography':
      return `<h2>System fonts. Zero external requests.</h2><p>The default stacks use system sans-serif and monospace fonts. You can supply Space Grotesk, Inter, Space Mono or Archivo Black yourself, while retaining sensible fallbacks.</p>${codeBlock(':root {\n  --up-font: "Inter", system-ui, sans-serif;\n  --up-font-display: "Space Grotesk", system-ui, sans-serif;\n  --up-font-mono: "Space Mono", ui-monospace, monospace;\n}', 'CSS')}<h2>Fluid display, stable reading</h2><div class="up-card"><div class="up-card-body"><p class="up-display">Make your mark.</p><p class="up-lead">A confident headline. A clear supporting thought.</p><p>Body text stays readable, with comfortable line height and a sensible line length.</p><code>const personality = "yours";</code></div></div><h2>Semantic headings</h2><p>Use heading levels for the document hierarchy. Add typography classes when the visual size should differ. Respect browser font settings and verify text reflow at 200% zoom.</p>`;
    case 'layouts':
      return `<h2>Compose, then adapt.</h2>${table(
        ['Primitive', 'Use'],
        [
          ['<code>up-container</code>', 'Centered content with a maximum readable width.'],
          ['<code>up-stack</code>', 'A vertical flow with consistent gaps.'],
          ['<code>up-cluster</code>', 'Wrapping horizontal groups, such as actions or tags.'],
          ['<code>up-grid up-grid-3</code>', 'A responsive three-column grid.'],
          ['<code>up-sidebar-layout</code>', 'A sidebar with a flexible main region.'],
          ['<code>up-split</code>', 'Two balanced sections.'],
          ['<code>up-bento</code>', 'A responsive collection of differently sized regions.'],
          ['<code>up-shell</code>', 'A page shell that keeps the footer below content.'],
        ],
      )}<div class="up-grid up-grid-3"><div class="up-card up-p-4">A clear start.</div><div class="up-card up-p-4">A useful middle.</div><div class="up-card up-p-4">Room to grow.</div></div>${codeBlock('<div class="up-grid up-grid-3 up-gap-6">\n  <article class="up-card up-p-4">First</article>\n  <article class="up-card up-p-4">Second</article>\n  <article class="up-card up-p-4">Third</article>\n</div>')}<h2>Container-aware composition</h2><p>The layout source includes container-query helpers for components that need to adapt to their available space. Keep the DOM reading order meaningful; visual rearrangement should not create a different keyboard order.</p><h2>Responsive columns</h2><p>Start with a one-column mobile layout and add columns only when content has room. Long words, wide tables and unbroken code need explicit overflow handling.</p>`;
    case 'utilities':
      return `<h2>A small vocabulary goes a long way.</h2>${codeBlock('<div class="up-flex up-gap-4 up-p-6 up-border-3 up-shadow-md up-bg-yellow">\n  Content with a little presence.\n</div>')}${table(
        ['Need', 'Examples'],
        [
          [
            'Spacing',
            '<code>up-p-4</code>, <code>up-px-6</code>, <code>up-my-4</code>, <code>up-gap-6</code>',
          ],
          [
            'Layout',
            '<code>up-flex</code>, <code>up-grid</code>, <code>up-items-center</code>, <code>up-justify-between</code>',
          ],
          [
            'Text',
            '<code>up-text-center</code>, <code>up-font-bold</code>, <code>up-text-sm</code>',
          ],
          [
            'Color',
            '<code>up-bg-yellow</code>, <code>up-bg-surface</code>, <code>up-text-muted</code>',
          ],
          [
            'Structure',
            '<code>up-border-3</code>, <code>up-rounded-none</code>, <code>up-shadow-lg</code>',
          ],
          [
            'Sizing',
            '<code>up-w-full</code>, <code>up-h-full</code>, <code>up-aspect-square</code>',
          ],
          [
            'Visibility',
            '<code>up-hidden</code>, <code>up-sr-only</code>, <code>up-overflow-auto</code>',
          ],
        ],
      )}<h2>Responsive naming</h2><p>Responsive classes use a plain hyphen prefix: <code>up-md-grid-2</code>. The pattern is <code>up-{breakpoint}-{utility}</code>. Available responsive helpers are intentionally limited to common layout and visibility changes.</p><h2>Predictable precedence</h2><p>Utilities are in the <code>utilities</code> cascade layer, after components. Your own unlayered rules or <code>overrides</code> layer can take precedence without escalating selector specificity.</p>`;
    case 'animations':
      return `<h2>Motion with a reason</h2><p>Buttons translate slightly on hover and reduce their hard shadow when pressed. Feedback is based on transform and opacity, keeping the layout stable.</p><div class="up-cluster"><button class="up-btn up-btn-primary">Press me</button><button class="up-btn up-btn-secondary" data-demo-motion>Replay pop-in</button><span class="up-badge" id="motion-target">Hello again.</span></div><h2>Available motion helpers</h2><p>Use the animation source for press, lift, bounce, shake, slide, fade, pop-in, toast entrance, loading and disclosure transitions. Apply motion selectively; reading and data entry should feel calm.</p>${codeBlock(':root {\n  --up-motion-speed: 1;\n  --up-duration-normal: 160ms;\n}\n\n/* Prefer the framework’s reduced-motion rules to overriding them. */', 'CSS')}<h2>Reduced motion</h2><p>The framework responds to <code>prefers-reduced-motion: reduce</code>. Avoid adding application animations that bypass that preference. A spinner also needs a visible text label, because motion alone should never communicate status.</p>`;
    case 'accessibility':
      return `<div class="up-alert up-alert-info"><strong>Target: WCAG 2.2 AA.</strong> This is a design and engineering target, not a blanket compliance claim. Read the repository’s audit report for actual checks and remaining manual work.</div><h2>What the framework provides</h2><ul><li>Visible keyboard focus, native input semantics and reduced-motion rules.</li><li>Default palettes designed for readable foreground/background pairings.</li><li>Native dialog focus isolation and Escape dismissal.</li><li>Tab navigation with roving focus, directional keys and RTL support.</li><li>Logical properties and forced-colors handling.</li><li>Screen-reader-only text and skip-link helpers.</li></ul><h2>What your application must provide</h2><ul><li>Meaningful labels, heading structure and sensible reading order.</li><li>Actionable error text and relevant status announcements.</li><li>Correct semantics for the actual interaction.</li><li>Contrast checks for every custom theme and real content combination.</li><li>Keyboard, zoom, screen-reader and real-device verification.</li></ul><h2>Quick manual review</h2><ol><li>Put the mouse aside and complete the main task with a keyboard.</li><li>Zoom to 200% and verify reflow, labels and controls.</li><li>Enable reduced motion and operating-system high contrast.</li><li>Check the primary flow with VoiceOver or another screen reader.</li><li>Try a narrow viewport and touch input.</li></ol><h2>Automated checks have limits</h2><p>Automated scans catch many structural and contrast issues, but they cannot determine whether instructions make sense, focus order matches the task, or a screen-reader experience is usable.</p>`;
    case 'browser-compatibility':
      return `<h2>Modern browser baseline</h2><p>Unpolished CSS relies on custom properties, Grid, Flexbox, cascade layers, logical properties and <code>:focus-visible</code>. Container queries enhance responsive composition. Native dialogs and popovers are used where their behavior fits the task.</p>${table(
        ['Feature', 'Fallback approach'],
        [
          ['Container queries', 'Keep a usable base layout before the query applies.'],
          ['Popover API', 'Use details/summary or an enhanced dialog for older browser targets.'],
          [
            'Optional JavaScript',
            'Static components remain styled; native details and form inputs keep working.',
          ],
          ['Custom fonts', 'System fallbacks are always present.'],
        ],
      )}<h2>Test matrix</h2><p>The repository configures Playwright projects for Chromium, Firefox and WebKit, with mobile viewport coverage. Engine automation does not replace testing actual Safari, Edge or physical mobile devices. Consult the checked-in verification report for which runs completed.</p><h2>RTL</h2>${codeBlock('<section class="up-root" dir="rtl">\n  <button class="up-btn">متابعة</button>\n</section>')}<p>Components use logical spacing and inline alignment. Review icons and any application-specific directional content independently.</p>`;
    case 'integrations':
      return `<h2>Vanilla HTML</h2>${codeBlock('<link rel="stylesheet" href="/assets/unpolished.min.css" />\n<main class="up-root">…</main>')}<h2>React / Next.js</h2>${codeBlock('import "unpolished-css";\nimport { useEffect, useRef } from "react";\nimport { enhance } from "unpolished-css/js";\n\nexport function View() {\n  const root = useRef(null);\n  useEffect(() => enhance(root.current), []);\n  return <div ref={root} className="up-root">\n    <button className="up-btn up-btn-primary">Create</button>\n  </div>;\n}', 'JSX')}<p>In Next.js, put global CSS in the appropriate application entry. Components using effects must be client components. Keep DOM enhancement away from elements whose state React also manages.</p><h2>Vue / Nuxt</h2>${codeBlock('<script setup>\nimport "unpolished-css";\nimport { ref, onMounted, onBeforeUnmount } from "vue";\nimport { enhance } from "unpolished-css/js";\nconst root = ref(null);\nlet dispose = () => {};\nonMounted(() => { dispose = enhance(root.value); });\nonBeforeUnmount(() => dispose());\n</script>\n\n<template>\n  <main ref="root" class="up-root">\n    <button class="up-btn up-btn-primary">Create</button>\n  </main>\n</template>', 'VUE')}<h2>Svelte / SvelteKit</h2><p>Import the stylesheet in your layout, then use an action or <code>onMount</code> to call <code>enhance</code>. Return its disposal function when the view unmounts.</p><h2>Angular</h2><p>Add the stylesheet to the global styles entry. Enhance a scoped element after the view initializes and dispose it during destruction. Prefer Angular state for components that Angular owns.</p><h2>Astro</h2><p>Import the CSS in the shared layout. Static components need no client island; add a script only for enhanced controls. Reinitialize and dispose appropriately if using client-side navigation.</p><h2>Server rendering</h2><p>The optional JavaScript module can be imported in an SSR environment; call browser enhancement only after the relevant DOM exists.</p>`;
    case 'changelog':
      return `<h2>0.1.0 · Preview</h2><p>The initial framework, documentation and examples.</p><ul><li>Layered CSS architecture and three-tier design tokens.</li><li>Six built-in themes and a visual theme exporter.</li><li>Static component families, layout primitives and focused utilities.</li><li>Optional TypeScript interaction enhancements.</li><li>Component documentation, eight example interfaces and a local CLI.</li><li>Build, lint, unit, browser and package-validation tooling.</li></ul><p>See the repository changelog for changes and verification reports for measured results. Source, package installation and local build instructions are maintained together.</p>`;
    case 'contributing':
      return `<h2>Start small. Make it solid.</h2><p>Good first contributions include a clearer component example, a reproducible accessibility issue, an RTL fixture, or a narrowly scoped test for a real regression.</p><h2>Local workflow</h2>${codeBlock('npm install\nnpm run dev\nnpm run check\nnpm test\nnpm run build', 'SHELL')}<h2>Before opening a change</h2><ul><li>Explain the user-visible problem and include a minimal reproduction.</li><li>Preserve the <code>up-</code> namespace and existing layer order.</li><li>Use native HTML before adding behavior.</li><li>Update the example and API reference when changing a public contract.</li><li>Run the checks relevant to the change and report actual results.</li></ul><h2>Report responsibly</h2><p>Read <code>SECURITY.md</code> for security reporting and <code>CODE_OF_CONDUCT.md</code> for community expectations. Avoid posting sensitive information in a public issue.</p>`;
    case 'roadmap':
      return `<h2>A dependable toolkit</h2><ol><li><strong>Validate real applications.</strong> Exercise the framework in content-heavy and data-heavy interfaces.</li><li><strong>Broaden manual accessibility evidence.</strong> Screen-reader, high-zoom, forced-colors and touch testing on real devices.</li><li><strong>Stabilize the public API.</strong> Use feedback to resolve gaps before a 1.0 compatibility promise.</li><li><strong>Keep installation reproducible.</strong> Validate registry and archive installation, and document browser behavior.</li><li><strong>Expand integration examples.</strong> Add maintained reference applications for popular frameworks.</li><li><strong>Grow the ecosystem carefully.</strong> Community themes and templates should meet the same usability standard.</li></ol><h2>Deliberately out of scope</h2><p>The core does not provide authentication, payment processing, server validation, analytics services, or a data-grid engine. The examples demonstrate frontend composition; connect your own application services.</p>`;
    default:
      return '<p>This guide could not be found.</p><a class="up-link" href="#getting-started">Return to getting started</a>';
  }
}
