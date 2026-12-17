import { Problem } from '../models/problem';

export const starRating: Problem = {
  slug: 'star-rating',
  title: 'Star rating',
  emoji: '⭐',
  candy: 'butter',
  summary: 'Five clickable stars with hover preview, like a product review widget.',
  difficulty: 'warm-up',
  minutes: 20,
  tags: ['events', 'state', 'a11y'],
  requirements: [
    'Show five stars. Clicking a star sets the rating to that number.',
    'Hovering a star previews the rating up to it; moving the mouse away shows the saved rating again.',
    'Show the current rating as text, e.g. "3 out of 5".',
    'Stars work with the keyboard and each has a label a screen reader can read.',
  ],
  hooks: [
    { selector: '[data-testid="star"]', description: 'Each star (5 of them)' },
    { selector: '.filled', description: 'Class on stars that are filled' },
    { selector: '[data-testid="rating-label"]', description: 'The "3 out of 5" text' },
  ],
  starter: {
    html: '<div class="rating">\n  <!-- your stars here -->\n</div>\n<p data-testid="rating-label"></p>\n',
    css: '.rating {\n  display: flex;\n  gap: 4px;\n}\n',
    js: '// Build the rating here\n',
  },
  checks: [
    {
      name: 'Shows five stars',
      run: (t) => t.expect(t.$$('[data-testid="star"]').length === 5, 'Expected 5 stars'),
    },
    {
      name: 'Stars are buttons, so they work with the keyboard',
      run: (t) => {
        const stars = t.$$('[data-testid="star"]');
        t.expect(stars.length === 5, 'Add the 5 stars first');
        t.expect(
          stars.every((s) => s.tagName === 'BUTTON'),
          'Use <button> for each star',
        );
      },
    },
    {
      name: 'Each star has a label',
      run: (t) => {
        const stars = t.$$('[data-testid="star"]');
        t.expect(stars.length === 5, 'Add the 5 stars first');
        t.expect(
          stars.every((s) => (s.getAttribute('aria-label') || s.textContent || '').trim()),
          'Give each star an aria-label like "Rate 3 out of 5"',
        );
      },
    },
    {
      name: 'Clicking the third star fills three',
      run: async (t) => {
        await t.click(t.$$('[data-testid="star"]')[2]);
        t.expect(t.$$('[data-testid="star"].filled').length === 3, 'Expected 3 filled stars');
      },
    },
    {
      name: 'Hover previews, leaving restores the rating',
      run: async (t) => {
        const stars = t.$$('[data-testid="star"]');
        await t.click(stars[2]);
        await t.hover(stars[4]);
        t.expect(t.$$('[data-testid="star"].filled').length === 5, 'Hovering star 5 should fill 5');
        await t.leave(stars[4]);
        t.expect(t.$$('[data-testid="star"].filled').length === 3, 'Leaving should go back to 3');
      },
    },
    {
      name: 'Shows the rating as text',
      run: async (t) => {
        await t.click(t.$$('[data-testid="star"]')[3]);
        const text = t.$('[data-testid="rating-label"]')?.textContent ?? '';
        t.expect(/4\s*out of\s*5/i.test(text), 'Expected the label to say "4 out of 5"');
      },
    },
  ],
};
