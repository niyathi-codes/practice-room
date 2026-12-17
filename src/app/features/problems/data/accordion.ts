import { Problem } from '../models/problem';

export const accordion: Problem = {
  slug: 'accordion',
  title: 'Accordion',
  emoji: '🪗',
  candy: 'lavender',
  summary: 'FAQ-style sections where only one is open at a time.',
  difficulty: 'warm-up',
  minutes: 20,
  tags: ['dom', 'a11y'],
  requirements: [
    'Three sections, all closed at first.',
    'Clicking a header opens its panel and closes any other open one.',
    'Clicking an open header closes it.',
    'Headers are buttons with aria-expanded; closed panels are hidden from screen readers too.',
  ],
  hooks: [
    { selector: '[data-testid="accordion-header"]', description: 'Each header (3 of them)' },
    { selector: '[data-testid="accordion-panel"]', description: 'Each panel, in the same order' },
  ],
  starter: {
    html: '<div class="accordion">\n  <!-- three sections -->\n</div>\n',
    css: '.accordion {\n  max-width: 32rem;\n}\n',
    js: '// Make the sections open and close\n',
  },
  checks: [
    {
      name: 'Three headers, all buttons',
      run: (t) => {
        const headers = t.$$('[data-testid="accordion-header"]');
        t.expect(headers.length === 3, 'Expected 3 headers');
        t.expect(
          headers.every((h) => h.tagName === 'BUTTON'),
          'Headers should be <button>s',
        );
      },
    },
    {
      name: 'Everything starts closed',
      run: (t) => {
        const hidden = (el: HTMLElement) => !t.visible(el);
        const panels = t.$$('[data-testid="accordion-panel"]');
        t.expect(panels.length === 3, 'Add the 3 panels first');
        t.expect(panels.every(hidden), 'All panels should be hidden');
      },
    },
    {
      name: 'Opening one closes the other',
      run: async (t) => {
        const hidden = (el: HTMLElement) => !t.visible(el);
        const headers = t.$$('[data-testid="accordion-header"]');
        const panels = t.$$('[data-testid="accordion-panel"]');
        await t.click(headers[0]);
        t.expect(!hidden(panels[0]), 'Panel 1 should open');
        t.expect(headers[0].getAttribute('aria-expanded') === 'true', 'Set aria-expanded="true"');
        await t.click(headers[1]);
        t.expect(!hidden(panels[1]), 'Panel 2 should open');
        t.expect(hidden(panels[0]), 'Panel 1 should close');
        t.expect(headers[0].getAttribute('aria-expanded') === 'false', 'Set aria-expanded="false"');
      },
    },
    {
      name: 'Clicking an open header closes it',
      run: async (t) => {
        const hidden = (el: HTMLElement) => !t.visible(el);
        const header = t.$$('[data-testid="accordion-header"]')[2];
        await t.click(header);
        await t.click(header);
        t.expect(hidden(t.$$('[data-testid="accordion-panel"]')[2]), 'Panel 3 should close again');
      },
    },
  ],
};
