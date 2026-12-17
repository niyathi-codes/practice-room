import { Problem } from '../models/problem';

export const modal: Problem = {
  slug: 'modal',
  title: 'Modal dialog',
  emoji: '💬',
  candy: 'peach',
  summary: 'A dialog built by hand, with proper focus handling.',
  difficulty: 'classic',
  minutes: 30,
  tags: ['focus', 'keyboard', 'a11y'],
  requirements: [
    'A button opens the dialog; build it with a <div>, not the native <dialog>, to practise focus handling.',
    'When it opens, focus moves inside it.',
    'Escape, the close button and clicking the dark backdrop all close it.',
    'When it closes, focus goes back to the button that opened it.',
    'Tab stays inside the dialog while it is open (not checked automatically, test it yourself).',
  ],
  hooks: [
    { selector: '[data-testid="open-modal"]', description: 'The button that opens it' },
    { selector: '[role="dialog"]', description: 'The dialog, with aria-modal="true" and a label' },
    { selector: '[data-testid="close-modal"]', description: 'The close button inside' },
    { selector: '[data-testid="modal-backdrop"]', description: 'The dark area behind it' },
  ],
  starter: {
    html: '<button data-testid="open-modal">Open</button>\n<!-- your dialog here -->\n',
    css: '',
    js: '// Open, close and manage focus\n',
  },
  checks: [
    {
      name: 'Closed at the start',
      run: (t) => {
        const dialog = t.$('[role="dialog"]');
        t.expect(!t.visible(dialog), 'The dialog should not show until the button is clicked');
      },
    },
    {
      name: 'Opens, is labelled and gets focus',
      run: async (t) => {
        await t.click(t.$('[data-testid="open-modal"]'));
        const dialog = t.$('[role="dialog"]');
        t.expect(t.visible(dialog), 'The dialog should show');
        t.expect(dialog?.getAttribute('aria-modal') === 'true', 'Add aria-modal="true"');
        t.expect(
          dialog?.hasAttribute('aria-labelledby') || dialog?.hasAttribute('aria-label'),
          'Label it with aria-labelledby or aria-label',
        );
        t.expect(dialog?.contains(t.focused()), 'Focus should move into the dialog');
      },
    },
    {
      name: 'Escape closes it and focus returns',
      run: async (t) => {
        const opener = t.$('[data-testid="open-modal"]');
        await t.click(opener);
        await t.press(t.focused(), 'Escape');
        t.expect(!t.visible(t.$('[role="dialog"]')), 'Escape should close it');
        t.expect(t.focused() === opener, 'Focus should go back to the open button');
      },
    },
    {
      name: 'Close button and backdrop close it',
      run: async (t) => {
        const isOpen = () => !!t.visible(t.$('[role="dialog"]'));
        await t.click(t.$('[data-testid="open-modal"]'));
        await t.click(t.$('[data-testid="close-modal"]'));
        t.expect(!isOpen(), 'The close button should close it');
        await t.click(t.$('[data-testid="open-modal"]'));
        await t.click(t.$('[data-testid="modal-backdrop"]'));
        t.expect(!isOpen(), 'Clicking the backdrop should close it');
      },
    },
  ],
};
