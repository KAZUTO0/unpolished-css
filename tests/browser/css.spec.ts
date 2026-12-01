import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/tests/browser/fixtures.html');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
});
test('themes change computed surfaces at root and nested theme boundaries', async ({ page }) => {
  await page.locator('html').evaluate((el) => el.setAttribute('data-up-theme', 'dark'));
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(25, 25, 25)');
  await page.locator('body').evaluate((el) => {
    el.insertAdjacentHTML(
      'beforeend',
      '<section class="up-root" data-up-theme="pastel" id="nested"><button class="up-btn">Nested button</button></section>',
    );
  });
  await expect(page.locator('#nested')).toHaveCSS('background-color', 'rgb(255, 245, 248)');
});
test('nested spacing and shadows recalculate and utilities win over component padding', async ({
  page,
}) => {
  await page
    .locator('body')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<section class="up-root" id="custom" style="--up-space-unit:8px;--up-shadow-offset:9px"><button class="up-btn up-p-4">Custom scale</button></section>',
      ),
    );
  await expect(page.locator('#custom button')).toHaveCSS('padding-top', '32px');
  expect(
    await page.locator('#custom button').evaluate((el) => getComputedStyle(el).boxShadow),
  ).toContain('9px 9px');
});
test('hidden contract survives component display rules', async ({ page }) => {
  await page
    .locator('body')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<button class="up-btn" id="hidden-button" hidden>Hidden</button>',
      ),
    );
  await expect(page.locator('#hidden-button')).toBeHidden();
});
test('focus remains visible and motion responds to user preference', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Edit settings', exact: true });
  await button.focus();
  expect(await button.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await button.evaluate((el) =>
    parseFloat(getComputedStyle(el).transitionDuration),
  );
  expect(duration).toBeLessThan(0.001);
});
test('RTL and narrow layouts do not overflow the fixture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.locator('html').evaluate((el) => el.setAttribute('dir', 'rtl'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
