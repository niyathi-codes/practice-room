import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './helpers';

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('practice-room:theme', value),
        theme,
      );
    });

    for (const path of ['/', '/history', '/problems/star-rating']) {
      test(`${path} passes axe (WCAG 2.2 AA)`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expectNoA11yViolations(page);
      });
    }

    test('check results and the theme menu pass axe', async ({ page }) => {
      await page.goto('/problems/star-rating');
      await page.getByRole('button', { name: 'Run checks' }).click();
      await expect(page.getByText(/checks pass/)).toBeVisible({ timeout: 30_000 });
      await page.getByRole('button', { name: /^Theme:/ }).click();
      await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible();
      await expectNoA11yViolations(page);
    });
  });
}

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('the theme menu works with the keyboard and returns focus', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: /^Theme:/ });
  await button.focus();
  await page.keyboard.press('Enter');
  // Arrow keys, like a keyboard user: System → Dark
  await page.getByRole('radio', { name: 'System' }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName('Theme: Dark');
});
