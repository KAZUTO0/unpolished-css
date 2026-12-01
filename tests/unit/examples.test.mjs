import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
const examples = [
  'saas',
  'portfolio',
  'dashboard',
  'storefront',
  'auth',
  'editorial',
  'developer-docs',
  'startup',
];
let dispose = () => {};
async function mount(example) {
  dispose();
  document.documentElement.innerHTML = readFileSync('examples/' + example + '/index.html', 'utf8');
  document.documentElement.lang = 'en';
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  vi.resetModules();
  const module = await import('../../examples/examples.js');
  dispose = module.dispose;
}
afterEach(() => dispose());
describe('example templates', () => {
  for (const example of examples)
    it(example + ' has complete markup and passes structural axe checks', async () => {
      await mount(example);
      expect(document.querySelectorAll('h1')).toHaveLength(1);
      const results = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(
        results.violations.map(({ id, nodes }) => ({
          id,
          nodes: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  it('cart validates persisted data and adds/removes actual products', async () => {
    localStorage.setItem('unpolished-cart', '{"notebook":-1,"unknown":5}');
    await mount('storefront');
    expect(document.querySelector('#cart-count').textContent).toBe('0');
    document.querySelector('[data-add-product="notebook"]').click();
    expect(document.querySelector('#cart-total').textContent).toBe('$18');
    document.querySelector('#cart-items button').click();
    expect(document.querySelector('#cart-total').textContent).toBe('$0');
  });
  it('cart removal keeps keyboard focus on the next, previous, then close control', async () => {
    localStorage.setItem('unpolished-cart', '{"notebook":1,"lamp":1,"mug":1}');
    await mount('storefront');
    document.querySelector('[data-up-open="cart-dialog"]').click();
    const removeLamp = document.querySelector('[aria-label="Remove Block desk lamp"]');
    removeLamp.focus();
    removeLamp.click();
    expect(document.activeElement.getAttribute('aria-label')).toBe('Remove Everyday mug');
    document.activeElement.click();
    expect(document.activeElement.getAttribute('aria-label')).toBe('Remove Grid notebook');
    document.activeElement.click();
    expect(document.activeElement).toBe(document.querySelector('#cart-dialog [data-up-close]'));
    expect(document.querySelector('[data-export-order]').disabled).toBe(true);
    expect(document.querySelector('#cart-items').textContent).toBe('Your cart is empty.');
  });
  it('analytics period and sorting operate on actual sample data', async () => {
    await mount('dashboard');
    const period = document.querySelector('#period');
    period.value = 'month';
    period.dispatchEvent(new Event('change'));
    expect(document.querySelector('#metric-visitors').textContent).toBe('48,210');
    document.querySelector('[data-sort-views]').click();
    expect(document.querySelector('#analytics-table tbody tr').textContent).toContain('/journal');
  });
  it('editorial filters and saves a selected article', async () => {
    await mount('editorial');
    const search = document.querySelector('[data-filter-items]');
    search.value = 'rough edges';
    search.dispatchEvent(new Event('input'));
    expect(document.querySelectorAll('[data-filter-item]:not([hidden])')).toHaveLength(1);
    document.querySelector('[data-save-article="edges"]').click();
    expect(localStorage.getItem('unpolished-article-edges')).toBe('saved');
  });
  it('startup calculator computes shared hours', async () => {
    await mount('startup');
    const members = document.querySelector('#member-count');
    members.value = '20';
    members.dispatchEvent(new Event('input'));
    expect(document.querySelector('#hours-value').textContent).toBe('60');
  });
  it('auth form clearly reports a local validation result', async () => {
    await mount('auth');
    document.querySelector('#auth-email').value = 'sample@example.com';
    document.querySelector('#auth-password').value = 'sample-only-password';
    const form = document.querySelector('[data-local-form]');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(form.querySelector('[role="status"]').textContent).toContain('did not sign you in');
  });
});
