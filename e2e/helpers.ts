import AxeBuilder from '@axe-core/playwright';
import { expect, Page } from '@playwright/test';

/** WCAG 2.2 AA, skipping the preview frame, which shows the user's own code */
export async function expectNoA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('app-preview-frame')
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

/** Puts code in the draft store, so the workspace opens with it */
export async function seedDraft(page: Page, slug: string, files: object) {
  await page.evaluate(
    ({ slug, files }) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('practice-room', 1);
        open.onupgradeneeded = () => {
          open.result.createObjectStore('drafts');
          open.result.createObjectStore('attempts');
        };
        open.onsuccess = () => {
          const tx = open.result.transaction('drafts', 'readwrite');
          tx.objectStore('drafts').put(files, slug);
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
        open.onerror = () => reject(open.error);
      }),
    { slug, files },
  );
}
