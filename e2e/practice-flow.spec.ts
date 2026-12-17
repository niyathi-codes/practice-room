import { expect, test } from '@playwright/test';

test('a full round: open, code, finish, see it in history', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Star rating/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Star rating' })).toBeVisible();

  await page.getByRole('tab', { name: 'JS' }).click();
  await page.getByRole('textbox', { name: 'JS code' }).click();
  await page.keyboard.type('console.log("hello from the test")');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();

  await page.getByRole('tab', { name: /Console/ }).click();
  await expect(page.getByRole('log', { name: 'Console output' })).toContainText(
    'hello from the test',
  );

  await page.getByRole('button', { name: "I'm done" }).click();
  await expect(page.getByText(/Finished in .* Saved to your history/)).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole('link', { name: 'See history' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Star rating' })).toBeVisible();
});
