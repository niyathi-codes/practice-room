import { expect, test } from '@playwright/test';

import { seedDraft } from './helpers';
import { SOLUTIONS } from './solutions';

// Proves every problem's checks can pass with a correct answer
for (const [slug, files] of Object.entries(SOLUTIONS)) {
  test(`${slug}: a correct solution passes every check`, async ({ page }) => {
    await page.goto('/');
    await seedDraft(page, slug, files);
    await page.goto(`/problems/${slug}`);
    await page.getByRole('button', { name: 'Run checks' }).click();
    await expect(page.getByRole('status').filter({ hasText: /checks? pass/ })).toHaveText(
      /All \d+ checks pass/,
      { timeout: 45_000 },
    );
  });
}

test('starter code fails the checks with helpful messages', async ({ page }) => {
  await page.goto('/problems/star-rating');
  await page.getByRole('button', { name: 'Run checks' }).click();
  await expect(page.getByText('0 of 6 checks pass.')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Expected 5 stars')).toBeVisible();
});
