import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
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
test('documentation search reaches a live component and selectors change its API', async ({
  page,
}) => {
  await page.goto('/docs/');
  await page.getByRole('button', { name: 'Search documentation', exact: true }).click();
  await page.getByLabel('Search documentation and components', { exact: true }).fill('Buttons');
  await page
    .locator('#search-results')
    .getByRole('link', { name: 'Buttons Basics', exact: true })
    .click();
  await expect(page.locator('h1')).toHaveText('Buttons.');
  await page.getByLabel('Variant', { exact: true }).selectOption('danger');
  await expect(page.locator('#component-preview button')).toHaveClass(/up-btn-danger/);
  await page.getByLabel('State', { exact: true }).selectOption('disabled');
  await expect(page.locator('#component-preview button')).toBeDisabled();
});
test('theme editor changes preview, persists and exports a real file', async ({ page }) => {
  await page.goto('/docs/#playground');
  await page.getByLabel('Starting theme').selectOption('dark');
  await page.locator('#pg-primary').fill('#ff90b3');
  await expect(page.locator('#playground-preview .up-btn-primary')).toHaveCSS(
    'background-color',
    'rgb(255, 144, 179)',
  );
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Theme CSS', exact: true }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('unpolished-theme.css');
  await page.reload();
  await expect(page.locator('#pg-primary')).toHaveValue('#ff90b3');
});
for (const route of [
  'home',
  'components/buttons',
  'components/text-inputs',
  'components/tabs',
  'playground',
])
  test('accessibility and reflow: ' + route, async ({ page }) => {
    await page.goto('/docs/#' + route);
    await expect(page.locator('h1')).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
    await page.setViewportSize({ width: 320, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
for (const example of examples)
  test('template renders with accessible structure: ' + example, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/examples/' + example + '/index.html');
    await expect(page.locator('h1')).toBeVisible();
    expect(errors).toEqual([]);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
    const overflow = await page.evaluate(() => ({
      viewport: innerWidth,
      page: document.documentElement.scrollWidth,
      elements: Array.from(document.querySelectorAll('body *'))
        .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
        .map((element) => ({ tag: element.tagName, id: element.id, className: element.className })),
    }));
    expect(overflow.page, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport + 1);
  });
test('shopping cart adds, totals and removes an item', async ({ page }) => {
  await page.goto('/examples/storefront/index.html');
  await page.getByRole('button', { name: 'Add grid notebook', exact: true }).click();
  await page.getByRole('button', { name: /^Cart\s*\(\s*1\s*\)$/ }).click();
  await expect(page.locator('#cart-total')).toHaveText('$18');
  await page.getByRole('button', { name: 'Remove Grid notebook', exact: true }).click();
  await expect(page.locator('#cart-total')).toHaveText('$0');
});
