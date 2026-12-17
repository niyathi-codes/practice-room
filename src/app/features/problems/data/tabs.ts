import { Problem } from '../models/problem';

export const tabs: Problem = {
  slug: 'tabs',
  title: 'Tabs',
  emoji: '🗂️',
  candy: 'sky',
  summary: 'Accessible tabs with arrow-key navigation.',
  difficulty: 'warm-up',
  minutes: 25,
  tags: ['keyboard', 'a11y'],
  requirements: [
    'Three tabs; the first is selected at the start.',
    'Clicking a tab shows its panel and hides the others.',
    'Arrow Left and Right move to the previous or next tab and wrap around.',
    'Use role="tablist", role="tab" with aria-selected, and role="tabpanel".',
  ],
  hooks: [
    { selector: '[role="tab"]', description: 'Each tab (3 of them)' },
    { selector: '[role="tabpanel"]', description: 'Each panel, in the same order' },
  ],
  starter: {
    html: '<div class="tabs">\n  <!-- tablist and panels -->\n</div>\n',
    css: '.tabs {\n  max-width: 32rem;\n}\n',
    js: '// Wire up the tabs\n',
  },
  checks: [
    {
      name: 'First tab is selected at the start',
      run: (t) => {
        const tabs = t.$$('[role="tab"]');
        t.expect(tabs.length === 3, 'Expected 3 tabs');
        t.expect(tabs[0].getAttribute('aria-selected') === 'true', 'Tab 1 should be selected');
      },
    },
    {
      name: 'Clicking a tab shows only its panel',
      run: async (t) => {
        const hidden = (el: HTMLElement) => !t.visible(el);
        await t.click(t.$$('[role="tab"]')[1]);
        const panels = t.$$('[role="tabpanel"]');
        t.expect(!hidden(panels[1]), 'Panel 2 should show');
        t.expect(hidden(panels[0]) && hidden(panels[2]), 'Other panels should be hidden');
        t.expect(
          t.$$('[role="tab"]')[1].getAttribute('aria-selected') === 'true',
          'Tab 2 selected',
        );
      },
    },
    {
      name: 'Arrow keys move between tabs and wrap',
      run: async (t) => {
        const tabs = t.$$('[role="tab"]');
        await t.click(tabs[2]);
        await t.press(tabs[2], 'ArrowRight');
        t.expect(
          tabs[0].getAttribute('aria-selected') === 'true',
          'ArrowRight on the last tab → first',
        );
        await t.press(tabs[0], 'ArrowLeft');
        t.expect(
          tabs[2].getAttribute('aria-selected') === 'true',
          'ArrowLeft on the first tab → last',
        );
      },
    },
  ],
};
