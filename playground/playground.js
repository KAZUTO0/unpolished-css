import themeValues from './theme-values.json';
import { escapeHtml, codeBlock } from '../docs/guides.js';
const defaults = {
  theme: 'classic',
  primary: '#ffde59',
  secondary: '#ff90b3',
  background: '#fffdf5',
  text: '#171717',
  border: 3,
  radius: 0,
  shadow: 4,
  font: 'system-ui, sans-serif',
  size: 16,
  spacing: 4,
  speed: 1,
};
const primitiveColors = {
  '--up-paper': '#fffdf5',
  '--up-white': '#ffffff',
  '--up-ink': '#171717',
  '--up-yellow': '#ffde59',
  '--up-pink': '#ff90b3',
};
const expandColor = (value) => {
  let color = value.startsWith('var(') ? primitiveColors[value.slice(4, -1)] : value;
  if (color.length === 4)
    color =
      '#' +
      color
        .slice(1)
        .split('')
        .map((digit) => digit + digit)
        .join('');
  return color;
};
const presets = Object.fromEntries(
  Object.entries(themeValues).map(([name, values]) => [
    name,
    {
      primary: expandColor(values['--up-primary']),
      secondary: expandColor(values['--up-secondary']),
      background: expandColor(values['--up-bg']),
      text: expandColor(values['--up-text']),
    },
  ]),
);
const previewHtml = `<nav class="up-navbar" aria-label="Theme preview"><strong>Studio / workspace</strong><span class="up-badge">Your theme</span></nav>
<div class="up-stack up-mt-6">
  <article class="up-card"><div class="up-card-body"><span class="up-badge up-badge-success">Ready to build</span><h3>Your next big thing.</h3><p>A few variables. A lot of personality.</p><div class="up-cluster"><button class="up-btn up-btn-primary" type="button" data-preview-save>Save changes</button><button class="up-btn up-btn-secondary" type="button" data-preview-reset>Start again</button></div></div></article>
  <div class="up-field"><label class="up-label" for="theme-project-name">Project name</label><input class="up-input" id="theme-project-name" value="Something worth making" /></div>
  <div class="up-alert up-alert-info"><strong>All yours.</strong> Changes are previewed locally.</div>
  <div class="up-table-wrap"><table class="up-table"><caption>Project overview</caption><thead><tr><th scope="col">Task</th><th scope="col">Status</th></tr></thead><tbody><tr><th scope="row">Design foundation</th><td>Complete</td></tr><tr><th scope="row">Make it yours</th><td>In progress</td></tr></tbody></table></div>
</div>`;
const range = (name, label, min, max, step, unit) =>
  `<label for="pg-${name}">${label} <span><output id="pg-${name}-value"></output>${unit}</span><input type="range" class="up-range" id="pg-${name}" name="${name}" min="${min}" max="${max}" step="${step}" /></label>`;
export function playgroundMarkup() {
  return `<p class="lead">Turn the dials. Find your point of view. Export a real theme you can use in any project.</p><div class="playground-layout"><form class="playground-controls" id="playground-controls"><label for="pg-theme">Starting theme<select class="up-select" id="pg-theme" name="theme">${Object.keys(
    presets,
  )
    .map((theme) => `<option value="${theme}">${theme[0].toUpperCase() + theme.slice(1)}</option>`)
    .join('')}</select></label>${[
    ['primary', 'Primary color'],
    ['secondary', 'Secondary color'],
    ['background', 'Background color'],
    ['text', 'Text color'],
  ]
    .map(
      ([name, label]) =>
        `<label class="color-field" for="pg-${name}">${label}<input id="pg-${name}" name="${name}" type="color" aria-label="${label}" /></label>`,
    )
    .join(
      '',
    )}${range('border', 'Border width', 1, 6, 1, 'px')}${range('radius', 'Corner radius', 0, 24, 1, 'px')}${range('shadow', 'Shadow offset', 0, 12, 1, 'px')}<label for="pg-font">Font family<select class="up-select" id="pg-font" name="font"><option value="system-ui, sans-serif">System sans</option><option value="ui-monospace, monospace">System mono</option><option value="Georgia, serif">Editorial serif</option></select></label>${range('size', 'Base font size', 14, 22, 1, 'px')}${range('spacing', 'Spacing unit', 2, 8, 0.5, 'px')}${range('speed', 'Motion duration multiplier', 0, 2, 0.1, '×')}<button class="up-btn up-btn-outline" type="reset">Reset theme</button></form><div><div class="playground-preview up-root" id="playground-preview">${previewHtml}</div><p id="theme-contrast" role="status"></p><p><small>Custom themes need their own accessibility review. This quick check covers body text against the selected background only.</small></p></div></div><h2>Take your theme with you.</h2><div class="export-actions"><button class="up-btn up-btn-primary" data-export="css">Theme CSS</button><button class="up-btn" data-export="variables">CSS variables</button><button class="up-btn" data-export="tokens">JSON tokens</button><button class="up-btn" data-export="html">HTML snippet</button><button class="up-btn" data-export="config">Theme config</button></div><div id="theme-code"></div>`;
}
function luminance(hex) {
  const values = hex
    .slice(1)
    .match(/.{2}/g)
    .map((part) => parseInt(part, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}
function variables(config) {
  return {
    ...themeValues[config.theme],
    '--up-primary': config.primary,
    '--up-secondary': config.secondary,
    '--up-bg': config.background,
    '--up-surface': config.background,
    '--up-text': config.text,
    '--up-border': config.text,
    '--up-select-chevron': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='${config.text.replace('#', '%23')}' stroke-width='2'%3E%3Cpath d='m3 6 5 5 5-5'/%3E%3C/svg%3E")`,
    '--up-border-width': `${config.border}px`,
    '--up-radius': `${config.radius}px`,
    '--up-shadow-offset': `${config.shadow}px`,
    '--up-font': config.font,
    '--up-font-size': `${config.size}px`,
    '--up-space-unit': `${config.spacing}px`,
    '--up-motion-speed': String(config.speed),
  };
}
const colorScheme = (config) => (luminance(config.background) < 0.2 ? 'dark' : 'light');
function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem('unpolished-playground') || 'null');
    if (!saved || typeof saved !== 'object') return { ...defaults };
    const config = { ...defaults };
    for (const key of ['primary', 'secondary', 'background', 'text'])
      if (/^#[0-9a-f]{6}$/i.test(saved[key])) config[key] = saved[key];
    if (Object.hasOwn(presets, saved.theme)) config.theme = saved.theme;
    if (['system-ui, sans-serif', 'ui-monospace, monospace', 'Georgia, serif'].includes(saved.font))
      config.font = saved.font;
    for (const [key, min, max] of [
      ['border', 1, 6],
      ['radius', 0, 24],
      ['shadow', 0, 12],
      ['size', 14, 22],
      ['spacing', 2, 8],
      ['speed', 0, 2],
    ])
      if (typeof saved[key] === 'number' && saved[key] >= min && saved[key] <= max)
        config[key] = saved[key];
    return config;
  } catch {
    return { ...defaults };
  }
}
export function mountPlayground(root, announce) {
  const form = root.querySelector('#playground-controls');
  const preview = root.querySelector('#playground-preview');
  let config = readStored();
  const css = (selector = '[data-up-theme="custom"]') =>
    `${selector} {\n${Object.entries(variables(config))
      .map(([key, value]) => `  ${key}: ${value};`)
      .join('\n')}\n  color-scheme: ${colorScheme(config)};\n}`;
  function sync() {
    for (const [key, value] of Object.entries(config)) {
      const control = form.elements.namedItem(key);
      if (control) control.value = String(value);
      const output = root.querySelector(`#pg-${key}-value`);
      if (output) output.textContent = String(value);
    }
    preview.dataset.upTheme = config.theme;
    for (const [key, value] of Object.entries(variables(config)))
      preview.style.setProperty(key, value);
    preview.style.fontFamily = config.font;
    preview.style.fontSize = `${config.size}px`;
    preview.style.colorScheme = colorScheme(config);
    const values = [luminance(config.background), luminance(config.text)].sort((a, b) => b - a);
    const ratio = (values[0] + 0.05) / (values[1] + 0.05);
    root.querySelector('#theme-contrast').textContent =
      `Body text contrast: ${ratio.toFixed(2)}:1. ${ratio >= 4.5 ? 'Meets the 4.5:1 normal-text threshold.' : 'Below the 4.5:1 normal-text threshold. Adjust text or background.'}`;
    root.querySelector('#theme-code').innerHTML = codeBlock(css(), 'CSS');
    try {
      localStorage.setItem('unpolished-playground', JSON.stringify(config));
    } catch {
      /* Storage may be disabled. Editing and export still work. */
    }
  }
  const controller = new AbortController();
  form.addEventListener(
    'input',
    (event) => {
      const control = event.target;
      if (!control.name) return;
      config[control.name] = control.type === 'range' ? Number(control.value) : control.value;
      if (control.name === 'theme')
        config = {
          ...config,
          ...presets[control.value],
          font: control.value === 'terminal' ? 'ui-monospace, monospace' : 'system-ui, sans-serif',
        };
      sync();
    },
    { signal: controller.signal },
  );
  form.addEventListener('submit', (event) => event.preventDefault(), { signal: controller.signal });
  form.addEventListener(
    'reset',
    (event) => {
      event.preventDefault();
      config = { ...defaults };
      sync();
      announce('Theme reset.');
    },
    { signal: controller.signal },
  );
  root.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest('[data-export]');
      if (button) {
        const type = button.dataset.export;
        const payloads = {
          css: ['unpolished-theme.css', css(), 'text/css'],
          variables: ['unpolished-variables.css', css(':root'), 'text/css'],
          tokens: [
            'unpolished-tokens.json',
            JSON.stringify(
              {
                name: 'custom',
                tokens: Object.fromEntries(
                  Object.entries(variables(config)).map(([name, value]) => [name, { value }]),
                ),
              },
              null,
              2,
            ),
            'application/json',
          ],
          html: [
            'unpolished-theme.html',
            `<!doctype html>\n<html lang="en" data-up-theme="custom">\n<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My Unpolished theme</title><link rel="stylesheet" href="unpolished.min.css"><style>${css()}</style></head>\n<body class="up-root up-container up-p-6">${previewHtml.replace(/ data-preview-(save|reset)/g, '')}</body>\n</html>`,
            'text/html',
          ],
          config: [
            'unpolished-theme.config.json',
            JSON.stringify({ version: 1, name: 'custom', ...config }, null, 2),
            'application/json',
          ],
        };
        const [filename, content, mime] = payloads[type];
        const url = URL.createObjectURL(new Blob([content], { type: mime }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        announce(`Exported ${filename}.`);
      }
      if (event.target.closest('[data-preview-save]'))
        announce('Preview saved locally. Export the CSS to use it in your project.');
      if (event.target.closest('[data-preview-reset]')) {
        config = { ...defaults };
        sync();
        announce('Theme reset.');
      }
    },
    { signal: controller.signal },
  );
  sync();
  return () => controller.abort();
}
export const escapedThemeExample = escapeHtml('[data-up-theme="custom"]');
