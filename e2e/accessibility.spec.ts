import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './helpers';

for (const path of ['/', '/history', '/problems/star-rating']) {
  test(`${path} passes axe (WCAG 2.2 AA)`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    await expectNoA11yViolations(page);
  });
}

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});
