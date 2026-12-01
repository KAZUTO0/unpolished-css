import { test, expect } from '@playwright/test';
// First run with --update-snapshots on the intended CI platform and review images.
for (const theme of ['classic', 'pastel', 'mono', 'contrast', 'dark', 'terminal']) {
  test('button reference visual: ' + theme, async ({ page }) => {
    await page.goto('/docs/#components/buttons');
    await page.getByLabel('Site theme', { exact: true }).selectOption(theme);
    await expect(page.locator('.preview-box')).toHaveScreenshot('buttons-' + theme + '.png', {
      animations: 'disabled',
    });
  });
}
