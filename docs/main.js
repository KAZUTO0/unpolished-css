import '../src/index.css';
import './site.css';
import { htmlToJsx } from './jsx.js';
import { enhance, toast } from '../src/javascript/index.ts';
import { components, componentGroups } from './catalog.js';
import { guidePages, guideContent, escapeHtml, codeBlock } from './guides.js';
import { mountPlayground, playgroundMarkup } from '../playground/playground.js';

const app = document.querySelector('#app');
const themes = ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal'];
const variants = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'];
const downloads = import.meta.env.DEV ? '../build/downloads/' : '../downloads/';
const examples = [
  ['saas', 'Margin', 'A calmer way to move work forward.', '#c4a1ff', 'SaaS landing page'],
  ['portfolio', 'Alex / Studio', 'Independent by design.', '#ffde59', 'Developer portfolio'],
  ['dashboard', 'Signal', 'See the work behind the numbers.', '#b8f5a2', 'Analytics dashboard'],
  [
    'storefront',
    'Odd Objects',
    'Everyday things. Extra personality.',
    '#ff90b3',
    'E-commerce storefront',
  ],
  ['auth', 'Fieldnotes', 'A space to start something.', '#82b7ff', 'Authentication interface'],
  ['editorial', 'The Offset', 'Ideas worth spending time with.', '#fffdf5', 'Editorial blog'],
  ['developer-docs', 'Relay', 'Build a better connection.', '#d9d9d9', 'Developer documentation'],
  [
    'startup',
    'Common Ground',
    'Good ideas need a place to grow.',
    '#ff914d',
    'Startup product website',
  ],
];
const themeColors = [
  ['#fffdf5', '#171717', '#ffde59'],
  ['#fff5f8', '#261c31', '#e7dc94'],
  ['#f5f5f5', '#111', '#d6d6d6'],
  ['#fff', '#000', '#ffea00'],
  ['#191919', '#faf8f0', '#ffde59'],
  ['#07130b', '#b8f5a2', '#b8f5a2'],
];
let dispose = () => {};
let disposePlayground = () => {};
let statusTimer;
let currentRoute = 'home';
let demoBaseline;

function resolveRoute(hash) {
  try {
    return decodeURIComponent(hash.slice(1) || 'home');
  } catch {
    return 'not-found';
  }
}
function announce(message) {
  const status = document.querySelector('#site-status');
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    status.textContent = '';
  }, 5000);
}
function setTheme(theme) {
  if (!themes.includes(theme)) return;
  document.documentElement.dataset.upTheme = theme;
  document.querySelector('#global-theme').value = theme;
  try {
    localStorage.setItem('unpolished-theme', theme);
  } catch {
    /* Theme works without storage. */
  }
}
try {
  setTheme(localStorage.getItem('unpolished-theme') || 'classic');
} catch {
  setTheme('classic');
}
document
  .querySelector('#global-theme')
  .addEventListener('change', (event) => setTheme(event.target.value));
const link = (id, title, route) =>
  `<a href="#${id}" ${id === route ? 'aria-current="page"' : ''}>${title}</a>`;
function sidebar(route) {
  return `<aside class="docs-sidebar" aria-label="Documentation navigation"><details ${matchMedia('(min-width: 801px)').matches ? 'open' : ''}><summary>Browse documentation</summary><div class="sidebar-content"><div class="sidebar-group"><span>Start here</span>${guidePages
    .slice(0, 7)
    .map(([id, title]) => link(id, title, route))
    .join(
      '',
    )}</div><div class="sidebar-group"><span>Build your interface</span>${link('components', 'All components', route)}${link('playground', 'Theme playground', route)}${link('examples', 'Examples & templates', route)}${guidePages
    .slice(7)
    .map(([id, title]) => link(id, title, route))
    .join('')}</div>${componentGroups
    .map(
      (group) =>
        `<details class="sidebar-group" ${components.some((c) => c.group === group && route === 'components/' + c.id) ? 'open' : ''}><summary>${group}</summary>${components
          .filter((c) => c.group === group)
          .map((c) => link('components/' + c.id, c.name, route))
          .join('')}</details>`,
    )
    .join('')}</div></details></aside>`;
}
function docsPage(route, title, description, content) {
  return `<div class="docs-layout">${sidebar(route)}<main class="docs-main" id="main" tabindex="-1"><span class="breadcrumb">The documentation / ${escapeHtml(title)}</span><h1>${escapeHtml(title)}<span aria-hidden="true">.</span></h1>${description ? `<p class="lead">${description}</p>` : ''}${content}</main></div>`;
}
function templatesMarkup() {
  return `<div class="template-grid">${examples.map(([slug, name, tagline, color, type]) => `<a class="template-link" href="../examples/${slug}/index.html"><div class="template-image" style="background:${color}"><small>${type}</small><b>${name}</b><span>${tagline}</span></div><div class="template-caption"><h3>${type}</h3><p>Open the complete interactive example.</p></div></a>`).join('')}</div>`;
}
function home() {
  return `<main class="home-shell" id="main" tabindex="-1"><div class="release-strip"><span class="release-tag">v0.1.0 preview</span><span>CSS-first. Open source. A little opinionated.</span></div><section class="hero"><div><h1>Interfaces with<br> a <em>backbone.</em></h1><p class="hero-description">Sharp corners. Loud colors. Clear intentions. A CSS framework for people who want to make something unmistakably theirs.</p><div class="hero-actions"><a class="up-btn up-btn-primary up-btn-lg" href="#getting-started">Start building</a><a class="up-btn up-btn-outline up-btn-lg" href="#components">Explore components</a></div><div class="install-command"><code>npm install unpolished-css</code></div><p><small>MIT license · No mandatory JavaScript</small></p></div><div class="hero-art" aria-label="Example of the Unpolished CSS visual language"><p class="art-label">A little less ordinary</p><div class="art-board"><div class="art-board-top"><span>UNPOLISHED / DESIGN SYSTEM</span><span>CSS + CHARACTER</span></div><h2>Good bones.<br>Big personality.</h2><div class="art-bottom"><p>All the structure.<br>None of the sameness.</p><span class="star" aria-hidden="true">✳</span></div></div><div class="art-sticker">BUILT TO<br>STAND OUT.</div><div class="art-code">&lt;button class=<span>"up-btn up-btn-primary"</span>&gt;<br>&nbsp; Make something useful.<br>&lt;/button&gt;</div></div></section><div class="principles-strip"><span>Hard shadows</span><span>Native foundations</span><span>Six personalities</span><span>Your rules</span></div><section class="home-section"><div class="section-heading"><div><span class="eyebrow">The building blocks</span><h2>Useful. Then unusual.</h2></div><p>Familiar patterns with a point of view. Compose the interface your idea deserves.</p></div><div class="demo-grid"><div class="demo-tile"><h3>Actions with intention</h3><div class="up-cluster"><button class="up-btn up-btn-primary" data-home-toast>Make it happen</button><a class="up-btn up-btn-outline" href="#components/buttons">The details</a></div><small>TACTILE BY DEFAULT</small></div><div class="demo-tile"><h3>Make room for input</h3><label class="up-label" for="home-name">Your next project</label><input class="up-input" id="home-name" placeholder="Something worth making" /><small>CLARITY COMES FIRST</small></div><div class="demo-tile"><h3>Say it clearly</h3><div class="up-alert up-alert-success"><span><strong>Looking good.</strong><br>Your idea has a solid foundation.</span></div><small>MEANING BEYOND COLOR</small></div></div></section><section class="home-section philosophy-section"><div><span class="eyebrow">Our point of view</span><h2 class="big-title">A strong opinion.<br>A light footprint.</h2></div><div>${[
    [
      '+',
      'CSS does the heavy lifting.',
      'No mandatory runtime, no external font requests, no framework lock-in.',
    ],
    [
      '□',
      'Make it your kind of bold.',
      'Change a few variables. Switch a theme. Keep your own point of view.',
    ],
    [
      '✳',
      'People before pixels.',
      'Native controls, visible focus and motion that respects preferences.',
    ],
  ]
    .map(
      ([symbol, title, body]) =>
        `<div class="principle"><span aria-hidden="true">${symbol}</span><div><h3>${title}</h3><p>${body}</p></div></div>`,
    )
    .join(
      '',
    )}</div></section><section class="home-section"><div class="section-heading"><div><span class="eyebrow">Same foundation. Different energy.</span><h2>Find your personality.</h2></div><a class="up-link" href="#playground">Make your own theme</a></div><div class="theme-row">${themes.map((theme, index) => `<button class="theme-swatch" data-theme="${theme}" style="--swatch-bg:${themeColors[index][0]};--swatch-fg:${themeColors[index][1]};--swatch-accent:${themeColors[index][2]}"><span class="swatch-block" aria-hidden="true"></span><strong>${theme[0].toUpperCase() + theme.slice(1)}</strong></button>`).join('')}</div></section><section class="home-section"><div class="section-heading"><div><span class="eyebrow">From idea to interface</span><h2>See what it can do.</h2></div><a class="up-link" href="#examples">All eight templates</a></div>${templatesMarkup().replace(/<div class="template-grid">/, '<div class="template-grid home-templates">')}</section></main>`;
}
function componentPage(component) {
  const variantControl = component.variants
    ? `<label><span id="demo-variant-label">Variant</span> <select id="demo-variant" aria-labelledby="demo-variant-label">${variants.map((variant) => `<option>${variant}</option>`).join('')}</select></label>`
    : '';
  const sizeControl = component.sizes
    ? `<label><span id="demo-size-label">Size</span> <select id="demo-size" aria-labelledby="demo-size-label">${sizes.map((size) => `<option ${size === 'md' ? 'selected' : ''}>${size}</option>`).join('')}</select></label>`
    : '';
  const stateControl =
    component.file === 'buttons' && component.sizes
      ? '<label><span id="demo-state-label">State</span> <select id="demo-state" aria-labelledby="demo-state-label"><option value="default">Default</option><option value="disabled">Disabled</option><option value="loading">Loading</option><option value="selected">Selected</option></select></label>'
      : '';
  return docsPage(
    'components/' + component.id,
    component.name,
    component.description,
    `<h2>Live demonstration</h2><div class="preview-box"><div class="preview-toolbar"><span class="preview-label">Real HTML. Real CSS.</span><label><span id="preview-width-label">Preview width</span> <select id="preview-width" aria-labelledby="preview-width-label"><option value="100%">Fluid</option><option value="320px">320px</option><option value="640px">640px</option></select></label>${variantControl}${sizeControl}${stateControl}</div><div class="preview-stage"><div class="preview-canvas" id="component-preview">${component.html}</div></div></div><h2>Installation</h2>${codeBlock(`import "unpolished-css"; // All groups used by this composition\n// Individual group: unpolished-css/components/${component.file}`, 'JS')}<p>Use the full <code>unpolished-css</code> stylesheet when combining multiple component groups. Interactive examples also use <code>enhance(root)</code> from <code>unpolished-css/js</code>.</p><h2>Basic usage</h2><p>Attributes beginning with <code>data-up-</code> belong to the optional library controllers. <code>data-demo-</code> hooks belong to this documentation; connect your own application actions when reusing those examples.</p><label class="up-label" for="code-language">Example format</label><select class="up-select" id="code-language"><option>HTML</option><option>React</option><option>Vue</option></select><div id="component-code">${codeBlock(component.html)}</div><h2>Variants</h2><p>${component.variants ? `Choose ${variants.join(', ')} with the selector above. Meaningful status text is still required.` : 'This pattern keeps its native or structural role. Compose it with semantic colors or supporting components when needed; arbitrary action variants are not applicable to every pattern.'}</p><h2>Sizes</h2><p>${component.sizes ? 'Use up-xs, up-sm, up-md, up-lg or up-xl. Main button touch targets retain a 44px minimum height.' : 'This pattern grows with its content and container. Use spacing tokens and layout utilities instead of shrinking text or touch targets.'}</p><h2>Interactive states</h2><p>Try the preview with a pointer and keyboard. Focus-visible styles remain distinct. Native disabled controls block actions; <code>aria-disabled</code> alone requires application handling. Use <code>aria-busy</code> with visible loading text, <code>aria-pressed</code> for toggles and <code>aria-invalid</code> with an associated error where the pattern calls for them.</p><h2>Customization & API</h2><div class="table-scroll"><table class="guide-table"><thead><tr><th scope="col">API</th><th scope="col">Purpose</th></tr></thead><tbody><tr><td><code>${escapeHtml((component.html.match(/class="([^"]+)"/) || ['', 'up-root'])[1])}</code></td><td>The first composition used by this example. The full markup above is the executable contract.</td></tr><tr><td><code>${component.token || '--up-border-width'}</code></td><td>${component.token ? 'Component-specific override.' : 'Shared border geometry.'}</td></tr><tr><td><code>--up-radius</code> / <code>--up-shadow-offset</code></td><td>Shape and hard-shadow geometry.</td></tr><tr><td><code>data-up-theme</code></td><td>Inherit any built-in theme or a custom theme.</td></tr></tbody></table></div><h2>Accessibility guidelines</h2><p>${component.a11y}</p><h2>Common mistakes</h2><p>${component.mistake}</p>`,
  );
}
function render() {
  const existingMain = document.querySelector('#main');
  if (location.hash === '#main' && existingMain) {
    existingMain.focus();
    return;
  }
  dispose();
  disposePlayground();
  disposePlayground = () => {};
  const route = location.hash === '#main' ? 'home' : resolveRoute(location.hash);
  currentRoute = route;
  demoBaseline = undefined;
  const component = components.find((item) => route === 'components/' + item.id);
  const guide = guidePages.find(([id]) => id === route);
  if (route === 'home') app.innerHTML = home();
  else if (component) app.innerHTML = componentPage(component);
  else if (guide)
    app.innerHTML = docsPage(
      route,
      guide[1],
      guide[2],
      guideContent(route) +
        (route === 'installation'
          ? `<p><a class="up-btn up-btn-primary" href="${downloads}unpolished-css-0.1.0.tgz" download>Download the package archive</a></p>`
          : route === 'accessibility'
            ? `<p><a class="up-link" href="${downloads}QUALITY.md" download>Download the verification report</a></p>`
            : ''),
    );
  else if (route === 'playground')
    app.innerHTML = docsPage(route, 'Make it yours', '', playgroundMarkup());
  else if (route === 'examples' || route === 'templates')
    app.innerHTML = docsPage(
      route,
      'Eight ways to build',
      'Complete front-end examples. Different purposes, one shared foundation. Demo data and local actions are labeled inside each interface.',
      templatesMarkup(),
    );
  else if (route === 'components')
    app.innerHTML = docsPage(
      route,
      'The building blocks',
      `${components.length} documented patterns. Native where possible. Expressive where it counts.`,
      componentGroups
        .map(
          (group) =>
            `<h2>${group}</h2><div class="catalog-grid">${components
              .filter((c) => c.group === group)
              .map(
                (c) =>
                  `<a class="catalog-link" href="#components/${c.id}"><strong>${c.name}</strong><span>${c.description}</span></a>`,
              )
              .join('')}</div>`,
        )
        .join(''),
    );
  else
    app.innerHTML = docsPage(
      'not-found',
      'Page not found',
      'That route does not exist.',
      '<a class="up-btn" href="#getting-started">Read the documentation</a>',
    );
  dispose = enhance(app);
  if (component) {
    const target = app.querySelector(
      '#component-preview .up-btn, #component-preview .up-badge, #component-preview .up-input, #component-preview .up-alert',
    );
    if (target) {
      const prefix = ['btn', 'badge', 'input', 'alert'].find((name) =>
        target.classList.contains('up-' + name),
      );
      const variant = variants.find((name) => target.classList.contains(`up-${prefix}-${name}`));
      const size = sizes.find(
        (name) =>
          target.classList.contains(`up-${name}`) ||
          target.classList.contains(`up-${prefix}-${name}`),
      );
      if (component.variants) document.querySelector('#demo-variant').value = variant || 'primary';
      if (component.sizes) document.querySelector('#demo-size').value = size || 'md';
      demoBaseline = {
        disabled: target.disabled,
        busy: target.getAttribute('aria-busy'),
        pressed: target.getAttribute('aria-pressed'),
        label: target.getAttribute('aria-label'),
        html: target.innerHTML,
      };
    }
  }
  if (route === 'playground') disposePlayground = mountPlayground(app, announce);
  document.title = `${component?.name || guide?.[1] || (route === 'home' ? 'Interfaces with a backbone' : route === 'playground' ? 'Theme playground' : route === 'components' ? 'Components' : ['examples', 'templates'].includes(route) ? 'Examples' : 'Page not found')} · Unpolished CSS`;
  document.querySelectorAll('.top-nav a').forEach((anchor) => {
    if (anchor.hash.slice(1) === route || (anchor.hash === '#components' && component))
      anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  });
  if (location.hash) document.querySelector('#main')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function updateDemo(controlId) {
  const component = components.find((c) => currentRoute === 'components/' + c.id);
  const preview = document.querySelector('#component-preview');
  if (!component || !preview) return;
  const target = preview.querySelector('.up-btn,.up-badge,.up-input,.up-alert');
  if (target) {
    const prefix = ['btn', 'badge', 'input', 'alert'].find((name) =>
      target.classList.contains('up-' + name),
    );
    if (component.variants && controlId === 'demo-variant') {
      variants.forEach((name) => target.classList.remove(`up-${prefix}-${name}`));
      target.classList.add(`up-${prefix}-${document.querySelector('#demo-variant').value}`);
    }
    if (component.sizes && controlId === 'demo-size') {
      sizes.forEach((size) => target.classList.remove('up-' + size, `up-${prefix}-${size}`));
      target.classList.add('up-' + document.querySelector('#demo-size').value);
    }
    const state = document.querySelector('#demo-state')?.value;
    if (state && controlId === 'demo-state') {
      target.disabled = demoBaseline.disabled;
      target.innerHTML = demoBaseline.html;
      for (const [attribute, value] of [
        ['aria-busy', demoBaseline.busy],
        ['aria-pressed', demoBaseline.pressed],
        ['aria-label', demoBaseline.label],
      ]) {
        if (value === null) target.removeAttribute(attribute);
        else target.setAttribute(attribute, value);
      }
      if (state === 'disabled' || state === 'loading') target.disabled = true;
      if (state === 'loading') {
        target.setAttribute('aria-busy', 'true');
        if (target.classList.contains('up-icon-btn')) {
          target.innerHTML = '<span class="up-spinner" aria-hidden="true"></span>';
          target.setAttribute('aria-label', 'Loading');
        } else target.textContent = 'Loading…';
      }
      if (state === 'selected') target.setAttribute('aria-pressed', 'true');
    }
  }
  const language = document.querySelector('#code-language')?.value || 'HTML';
  const html = preview.innerHTML;
  const snippet =
    language === 'React'
      ? `import "unpolished-css";
import { useEffect, useRef } from "react";
import { enhance } from "unpolished-css/js";

export function Example() {
  const root = useRef(null);
  useEffect(() => enhance(root.current), []);
  return <div ref={root} className="up-root">${htmlToJsx(html)}</div>;
}`
      : language === 'Vue'
        ? `<script setup>
import "unpolished-css";
import { ref, onMounted, onBeforeUnmount } from "vue";
import { enhance } from "unpolished-css/js";
const root = ref(null);
let dispose = () => {};
onMounted(() => { dispose = enhance(root.value); });
onBeforeUnmount(() => dispose());
</script>
<template>
<div ref="root" class="up-root">${html}</div>
</template>`
        : html;
  document.querySelector('#component-code').innerHTML = codeBlock(snippet, language);
}
app.addEventListener('change', (event) => {
  if (event.target.id === 'preview-width')
    document.querySelector('#component-preview').style.width = event.target.value;
  if (['demo-variant', 'demo-size', 'demo-state', 'code-language'].includes(event.target.id))
    updateDemo(event.target.id);
});
app.addEventListener('input', (event) => {
  const target = event.target;
  if (target.matches('[data-demo-range]'))
    document.querySelector('#range-value').textContent = target.value;
  const selector = target.matches('[data-demo-filter]')
    ? '#filter-list li'
    : target.matches('[data-demo-menu-search]')
      ? '#demo-search-menu button'
      : '';
  if (selector) {
    let count = 0;
    app.querySelectorAll(selector).forEach((item) => {
      item.hidden = !item.textContent.toLowerCase().includes(target.value.toLowerCase());
      if (!item.hidden) count++;
    });
    document.querySelector(
      selector.startsWith('#filter') ? '#filter-status' : '#menu-search-status',
    ).textContent = `${count} results`;
  }
});
app.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.theme) {
    setTheme(button.dataset.theme);
    announce(`${button.dataset.theme} theme applied.`);
  }
  if (button.matches('[data-home-toast]')) toast('Your first building block is ready.');
  if (button.matches('[data-demo-favorite],[data-demo-chip],[data-demo-follow]')) {
    const selected = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(selected));
    if (button.hasAttribute('data-demo-favorite')) button.textContent = selected ? '♥' : '♡';
    if (button.hasAttribute('data-demo-follow'))
      button.textContent = selected ? 'Following Avery' : 'Follow Avery';
  }
  if (button.hasAttribute('data-demo-align')) {
    app
      .querySelectorAll('[data-demo-align]')
      .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#align-preview').style.textAlign = button.dataset.demoAlign;
  }
  if (button.dataset.demoPage) {
    app.querySelectorAll('[data-demo-page]').forEach((item) => {
      if (item === button) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    document.querySelector('#page-preview').textContent = [
      'Page 1: tokens, typography, and foundations.',
      'Page 2: components, layouts, and interaction.',
      'Page 3: testing, release, and contribution.',
    ][Number(button.dataset.demoPage) - 1];
  }
  if (button.hasAttribute('data-demo-toast')) {
    try {
      localStorage.setItem('unpolished-demo-saved', 'true');
      toast('Preferences saved in this browser.');
    } catch {
      toast('Storage is unavailable in this browser.', { tone: 'warning' });
    }
  }
  if (button.dataset.demoAction) {
    announce(button.dataset.demoAction);
    button.closest('dialog')?.close();
  }
  if (button.hasAttribute('data-demo-retry')) {
    button.closest('.up-alert').classList.replace('up-alert-danger', 'up-alert-success');
    button.closest('.up-alert').innerHTML =
      '<strong>Preview recovered.</strong><p>The local recovery example is complete.</p>';
  }
  if (button.hasAttribute('data-demo-sort')) {
    const heading = button.closest('th');
    const descending = heading.getAttribute('aria-sort') !== 'descending';
    heading.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
    const body = document.querySelector('#sortable-table tbody');
    [...body.rows]
      .sort(
        (a, b) =>
          (Number(a.cells[1].textContent) - Number(b.cells[1].textContent)) * (descending ? -1 : 1),
      )
      .forEach((row) => body.append(row));
  }
  if (button.dataset.demoDate) {
    app
      .querySelectorAll('[data-demo-date]')
      .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#calendar-status').textContent =
      `Selected December ${button.dataset.demoDate}, 2026.`;
  }
  if (button.hasAttribute('data-demo-read')) {
    button.textContent = 'Read';
    button.disabled = true;
    announce('Notification marked as read.');
  }
  if (button.hasAttribute('data-demo-motion')) {
    const target = document.querySelector('#motion-target');
    target.getAnimations().forEach((animation) => animation.cancel());
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      target.animate(
        [
          { transform: 'scale(.8)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 300 },
      );
  }
});
document.addEventListener('click', async (event) => {
  const copy = event.target.closest('[data-copy-code]');
  if (!copy) return;
  const code = copy.closest('.code-block').querySelector('code').textContent;
  try {
    await navigator.clipboard.writeText(code);
    announce('Code copied.');
  } catch {
    announce('Clipboard is unavailable. Select and copy the code below.');
  }
});
const searchDialog = document.querySelector('#search-dialog');
const searchInput = document.querySelector('#docs-search');
const searchEntries = [
  ...guidePages.map(([id, name]) => ({ id, name, group: 'Guide' })),
  ...components.map((c) => ({ id: 'components/' + c.id, name: c.name, group: c.group })),
  { id: 'playground', name: 'Theme playground', group: 'Tools' },
  { id: 'examples', name: 'Example templates', group: 'Resources' },
];
function search() {
  const query = searchInput.value.toLowerCase().trim();
  const found = searchEntries.filter((item) =>
    (item.name + ' ' + item.group).toLowerCase().includes(query),
  );
  document.querySelector('#search-results').innerHTML = found
    .map(
      (item) =>
        `<li><a href="#${item.id}"><span>${item.name}</span><small>${item.group}</small></a></li>`,
    )
    .join('');
  document.querySelector('#search-count').textContent = `${found.length} results`;
}
function openSearch() {
  if (!searchDialog.open) searchDialog.showModal();
  searchInput.focus();
  search();
}
document.querySelector('[data-search-open]').addEventListener('click', openSearch);
document.querySelector('[data-search-close]').addEventListener('click', () => searchDialog.close());
searchInput.addEventListener('input', search);
document.querySelector('#search-results').addEventListener('click', (event) => {
  if (event.target.closest('a')) searchDialog.close();
});
searchDialog.addEventListener('keydown', (event) => {
  const links = [...searchDialog.querySelectorAll('#search-results a')];
  if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const first = searchDialog.querySelector('[data-search-close]');
    const last = links.at(-1) || searchInput;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
    return;
  }
  const index = links.indexOf(document.activeElement);
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    links[(index + 1) % links.length]?.focus();
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (index <= 0) searchInput.focus();
    else links[index - 1].focus();
  }
});
document.addEventListener('keydown', (event) => {
  if (
    event.defaultPrevented ||
    event.target.closest('input,textarea,select,[contenteditable="true"]')
  )
    return;
  if (
    event.key === '/' ||
    ((event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === 'k' &&
      !app.querySelector('[data-up-command]'))
  ) {
    event.preventDefault();
    openSearch();
  }
});
window.addEventListener('hashchange', render);
render();
