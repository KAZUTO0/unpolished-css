import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/browser/fixtures.html');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
});

test('native dialog contains keyboard focus, closes with Escape and restores its trigger', async ({
  page,
}) => {
  const dialog = page.getByRole('dialog', { name: 'Settings', exact: true });
  await page.getByRole('button', { name: 'Edit settings', exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Name', { exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).focus();
  await page.keyboard.press('Tab');
  const trapped = await dialog.evaluate((element) => element.contains(document.activeElement));
  expect(trapped).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit settings', exact: true })).toBeFocused();
  await page.locator('#disabled-trigger').dispatchEvent('click');
  await expect(dialog).not.toBeVisible();
});

test('tabs skip disabled tabs, switch panels and reverse arrows for RTL', async ({ page }) => {
  const overview = page.getByRole('tab', { name: 'Overview', exact: true });
  const details = page.getByRole('tab', { name: 'Details', exact: true });
  await overview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(details).toBeFocused();
  await expect(details).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Overview', exact: true })).not.toBeVisible();
  await expect(page.getByRole('tabpanel', { name: 'Details', exact: true })).toBeVisible();
  await page.locator('[data-up-tabs]').evaluate((element) => {
    (element as HTMLElement).style.direction = 'rtl';
  });
  await page.keyboard.press('ArrowLeft');
  await expect(overview).toBeFocused();
  await page.keyboard.press('End');
  await expect(details).toBeFocused();
});

test('menu supports keyboard navigation, activation, Escape and outside dismissal', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'Project actions', exact: true });
  const menu = page.getByRole('menu', { name: 'Project actions', exact: true });
  await trigger.click();
  await expect(page.getByRole('menuitem', { name: 'Archive', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Rename', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#menu-result')).toHaveText('Selected: rename');
  await expect(menu).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator('#outside').click();
  await expect(menu).not.toBeVisible();
});

test('combobox filters options and commits a value while retaining input focus', async ({
  page,
}) => {
  const input = page.getByRole('combobox', { name: 'City', exact: true });
  await input.fill('lis');
  await expect(page.getByRole('option', { name: 'Lisbon', exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: 'London', exact: true })).not.toBeVisible();
  await input.press('ArrowDown');
  await expect(input).toHaveAttribute('aria-activedescendant', /up-option-/);
  await input.press('Enter');
  await expect(input).toHaveValue('Lisbon');
  await expect(input).toBeFocused();
  await expect(page.locator('[data-up-combobox-value]')).toHaveValue('lis');
  await expect(page.getByRole('listbox')).not.toBeVisible();
  await input.fill('nothing');
  await expect(page.locator('[data-up-combobox-empty]')).toBeVisible();
  await input.press('Escape');
  await expect(page.locator('[data-up-combobox-empty]')).not.toBeVisible();
});

test('carousel navigation changes visible content and respects end bounds', async ({ page }) => {
  const previous = page.getByRole('button', { name: 'Previous story', exact: true });
  const next = page.getByRole('button', { name: 'Next story', exact: true });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(page.locator('[data-up-slide]').nth(0)).not.toBeVisible();
  await expect(page.locator('[data-up-slide]').nth(1)).toBeVisible();
  await next.click();
  await expect(page.locator('[data-up-carousel-status]')).toHaveText('3 / 3');
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(page.locator('[data-up-slide]').nth(1)).toBeVisible();
});

test('resizer exposes an accessible bounded keyboard value', async ({ page }) => {
  const separator = page.getByRole('separator', { name: 'Resize first pane', exact: true });
  await separator.focus();
  await page.keyboard.press('End');
  await expect(separator).toHaveAttribute('aria-valuenow', '75');
  await page.keyboard.press('ArrowRight');
  await expect(separator).toHaveAttribute('aria-valuenow', '75');
  await page.keyboard.press('Home');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(separator).toHaveAttribute('aria-valuenow', '35');
});

test('OTP accepts autofill and backspace navigation', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Digit 1', exact: true }).fill('1234');
  await expect(page.locator('input[name="code"]')).toHaveValue('1234');
  await expect(page.getByRole('textbox', { name: 'Digit 4', exact: true })).toBeFocused();
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expect(page.getByRole('textbox', { name: 'Digit 3', exact: true })).toBeFocused();
  await expect(page.locator('input[name="code"]')).toHaveValue('12');
});

test('tooltips and notifications can be dismissed without a pointer', async ({ page }) => {
  await page.getByRole('button', { name: 'Save information', exact: true }).focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).not.toBeVisible();
  await page.getByRole('button', { name: 'Show notification', exact: true }).click();
  await expect(page.locator('.up-toast')).toHaveText('Project saved locally×');
  await page.getByRole('button', { name: 'Dismiss notification', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.up-toast')).toHaveCount(0);
});

test('command palette searches, activates a command and restores focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Search commands', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Commands', exact: true });
  await expect(dialog).toBeVisible();
  const search = dialog.getByRole('textbox', { name: 'Find an action', exact: true });
  await search.fill('account');
  await expect(dialog.getByRole('button', { name: 'New project', exact: true })).not.toBeVisible();
  await search.press('ArrowDown');
  await expect(dialog.getByRole('button', { name: 'Account settings', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('disposal removes click behavior and exposes carousel and tab content', async ({ page }) => {
  await page.getByRole('button', { name: 'Dispose interactions', exact: true }).click();
  await page.getByRole('button', { name: 'Edit settings', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Settings', exact: true })).not.toBeVisible();
  await expect(page.locator('[data-up-slide]:visible')).toHaveCount(3);
  await expect(page.locator('[role="tabpanel"]:visible')).toHaveCount(3);
});
