import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import ts from 'typescript';
import { components } from '../../docs/catalog.js';
import { guidePages } from '../../docs/guides.js';
import { htmlToJsx } from '../../docs/jsx.js';

beforeAll(async () => {
  document.documentElement.innerHTML = readFileSync('docs/index.html', 'utf8');
  document.documentElement.lang = 'en';
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  window.history.replaceState({}, '', '#main');
  await import('../../docs/main.js');
});
function route(hash) {
  window.history.replaceState({}, '', '#' + hash);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
function change(id, value, event = 'change') {
  const control = document.getElementById(id);
  control.value = value;
  control.dispatchEvent(new Event(event, { bubbles: true }));
}
async function structuralAudit() {
  const result = await axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
    rules: { 'color-contrast': { enabled: false } },
  });
  return result.violations.map((violation) => ({
    id: violation.id,
    nodes: violation.nodes.map((node) => node.target),
  }));
}
describe('documentation rendering and structural accessibility (no layout/contrast engine)', () => {
  it('renders the homepage when opened directly at the skip-link fragment', () => {
    expect(document.querySelector('h1').textContent).toContain('backbone.');
    expect(document.activeElement).toBe(document.querySelector('#main'));
  });
  for (const component of components) {
    it(component.name + ' has a working route, full reference and valid JSX', async () => {
      route('components/' + component.id);
      expect(document.querySelector('h1').textContent).toBe(component.name + '.');
      for (const heading of [
        'Live demonstration',
        'Installation',
        'Basic usage',
        'Variants',
        'Sizes',
        'Interactive states',
        'Customization & API',
        'Accessibility guidelines',
        'Common mistakes',
      ])
        expect(
          [...document.querySelectorAll('h2')].some((node) => node.textContent === heading),
        ).toBe(true);
      expect(document.querySelector('#component-preview').children.length).toBeGreaterThan(0);
      const jsx = 'const Example = () => <>' + htmlToJsx(component.html) + '</>;';
      const compiled = ts.transpileModule(jsx, {
        fileName: 'example.tsx',
        compilerOptions: { jsx: ts.JsxEmit.Preserve },
        reportDiagnostics: true,
      });
      expect(compiled.diagnostics).toEqual([]);
      expect(await structuralAudit()).toEqual([]);
    });
  }
  for (const [id, name] of guidePages)
    it(name + ' renders', () => {
      route(id);
      expect(document.querySelector('h1').textContent).toBe(name + '.');
      expect(document.querySelector('main').textContent.length).toBeGreaterThan(300);
    });
  it('search filters actual component links', () => {
    document.querySelector('[data-search-open]').click();
    const input = document.querySelector('#docs-search');
    input.value = 'combobox';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.querySelectorAll('#search-results a')).toHaveLength(1);
    expect(document.querySelector('#search-results a').getAttribute('href')).toBe(
      '#components/comboboxes',
    );
    document.querySelector('[data-search-close]').click();
  });
  it.each(['button', 'no-matching-component'])(
    'keeps Tab navigation inside search for "%s"',
    (query) => {
      document.querySelector('[data-search-open]').click();
      const input = document.querySelector('#docs-search');
      change('docs-search', query, 'input');
      const close = document.querySelector('[data-search-close]');
      const links = [...document.querySelectorAll('#search-results a')];
      const last = links.at(-1) || input;
      last.focus();
      const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      last.dispatchEvent(forward);
      expect(forward.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(close);
      const backward = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      });
      close.dispatchEvent(backward);
      expect(backward.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(last);
      close.click();
    },
  );
  it('preserves ordinary Tab and arrow navigation within search', () => {
    document.querySelector('[data-search-open]').click();
    change('docs-search', 'button', 'input');
    const input = document.querySelector('#docs-search');
    const firstResult = document.querySelector('#search-results a');
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    input.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(firstResult);
    firstResult.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(input);
    document.querySelector('[data-search-close]').click();
  });
  it('theme switching and playground edit persist', async () => {
    route('playground');
    const input = document.querySelector('#pg-primary');
    input.value = '#123456';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(
      document.querySelector('#playground-preview').style.getPropertyValue('--up-primary'),
    ).toBe('#123456');
    expect(JSON.parse(localStorage.getItem('unpolished-playground')).primary).toBe('#123456');
    expect(await structuralAudit()).toEqual([]);
  });
});

describe('documentation route and demonstration regressions', () => {
  it('renders a recoverable not-found page for a malformed fragment', () => {
    route('%E0%A4%A');
    expect(document.querySelector('h1').textContent).toBe('Page not found.');
    expect(document.title).toBe('Page not found · Unpolished CSS');
    route('components/buttons');
    expect(document.querySelector('h1').textContent).toBe('Buttons.');
  });

  it('updates a component reached through an encoded fragment', () => {
    route('components%2Fbuttons');
    change('demo-variant', 'secondary');
    expect(document.querySelector('#component-preview button').classList).toContain(
      'up-btn-secondary',
    );
    expect(document.querySelector('#component-code').textContent).toContain('up-btn-secondary');
  });

  it('keeps the current component interactive after using the skip link', () => {
    route('components/buttons');
    const main = document.querySelector('#main');
    route('main');
    expect(document.querySelector('#main')).toBe(main);
    expect(document.activeElement).toBe(main);
    change('demo-size', 'lg');
    expect(document.querySelector('#component-preview button').classList).toContain('up-lg');
  });

  it.each([
    ['badges', 'success'],
    ['alerts', 'info'],
  ])('initializes the %s variant selector from its displayed example', (id, variant) => {
    route('components/' + id);
    expect(document.querySelector('#demo-variant').value).toBe(variant);
    const original = document.querySelector('#component-preview').innerHTML;
    change('code-language', 'React');
    expect(document.querySelector('#component-preview').innerHTML).toBe(original);
  });

  it('preserves a live icon toggle while adjusting size and snippet format', () => {
    route('components/icon-buttons');
    const button = document.querySelector('#component-preview button');
    button.click();
    change('demo-size', 'lg');
    change('code-language', 'React');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toBe('♥');
    expect(button.classList).toContain('up-lg');
    expect(document.querySelector('#component-code').textContent).toContain(
      'aria-pressed={"true"}',
    );
  });

  it('shows a visible loading state and restores the original button', () => {
    route('components/buttons');
    const button = document.querySelector('#component-preview button');
    change('demo-state', 'loading');
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent).toBe('Loading…');
    change('demo-state', 'default');
    expect(button.disabled).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.hasAttribute('aria-pressed')).toBe(false);
    expect(button.textContent).toBe('Make something');
  });

  it('restores the icon label and toggle semantics after loading', () => {
    route('components/icon-buttons');
    const button = document.querySelector('#component-preview button');
    change('demo-state', 'loading');
    expect(button.getAttribute('aria-label')).toBe('Loading');
    expect(button.querySelector('.up-spinner')).not.toBeNull();
    change('demo-state', 'default');
    expect(button.getAttribute('aria-label')).toBe('Favorite this item');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toBe('♡');
  });
});

describe('JSX control values', () => {
  it('preserves a selected single option as an uncontrolled select default', () => {
    const jsx = htmlToJsx(
      '<select><option value="one">One</option><option value="two" selected>Two</option></select>',
    );
    expect(jsx).toContain('<select defaultValue={"two"}>');
    expect(jsx).not.toContain('selected');
  });

  it('preserves all selected options in a multiple select', () => {
    const jsx = htmlToJsx(
      '<select multiple><option selected>One</option><option>Two</option><option value="three" selected>Three</option></select>',
    );
    expect(jsx).toContain('<select multiple defaultValue={["One","three"]}>');
    expect(jsx).not.toContain('selected');
  });

  it('preserves textarea text and read-only semantics without controlled props', () => {
    const jsx = htmlToJsx('<textarea readonly>First line\nSecond &amp; third</textarea>');
    expect(jsx).toBe('<textarea readOnly defaultValue={"First line\\nSecond & third"} />');
  });

  it('keeps input defaults and React attribute names', () => {
    expect(htmlToJsx('<input readonly value="Draft" checked>')).toBe(
      '<input readOnly defaultValue={"Draft"} defaultChecked />',
    );
    const jsx = htmlToJsx('<table><tr><td colspan="2" rowspan="3">Cell</td></tr></table>');
    expect(jsx).toContain('colSpan={"2"} rowSpan={"3"}');
  });
});

describe('custom theme previews and exports', () => {
  it('updates native color scheme and select chevrons with custom colors', () => {
    route('playground');
    change('pg-background', '#111111', 'input');
    change('pg-text', '#eeeeee', 'input');
    const preview = document.querySelector('#playground-preview');
    expect(preview.style.colorScheme).toBe('dark');
    expect(preview.style.getPropertyValue('--up-select-chevron')).toContain('%23eeeeee');
    expect(document.querySelector('#theme-code').textContent).toContain('color-scheme: dark;');
    change('pg-background', '#ffffff', 'input');
    expect(preview.style.colorScheme).toBe('light');
  });

  it('exports the same native color scheme in scoped and root CSS', () => {
    route('playground');
    change('pg-background', '#111111', 'input');
    const exports = [];
    vi.useFakeTimers();
    vi.stubGlobal(
      'Blob',
      class {
        constructor(parts, options) {
          this.content = parts.join('');
          this.type = options.type;
        }
      },
    );
    vi.stubGlobal('URL', {
      createObjectURL: (blob) => {
        exports.push(blob);
        return 'blob:local-theme';
      },
      revokeObjectURL: vi.fn(),
    });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      document.querySelector('[data-export="css"]').click();
      document.querySelector('[data-export="variables"]').click();
      expect(exports).toHaveLength(2);
      expect(exports[0].type).toBe('text/css');
      expect(exports[0].content).toContain('color-scheme: dark;');
      expect(exports[1].content).toBe(
        exports[0].content.replace('[data-up-theme="custom"]', ':root'),
      );
      vi.runAllTimers();
    } finally {
      click.mockRestore();
      vi.unstubAllGlobals();
      vi.useRealTimers();
    }
  });
});
