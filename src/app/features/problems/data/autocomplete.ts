import { Problem } from '../models/problem';

export const autocomplete: Problem = {
  slug: 'autocomplete',
  title: 'Autocomplete search',
  emoji: '🔎',
  candy: 'lavender',
  summary: 'Search-as-you-type with debouncing, keyboard selection and empty states.',
  difficulty: 'classic',
  minutes: 45,
  tags: ['async', 'debounce', 'keyboard'],
  requirements: [
    'As you type, show matching fruits from `searchFruits(query)`. It returns a Promise and is already on `window`.',
    'Debounce the calls: typing a word quickly should call the API once or twice, not once per letter.',
    'Show "No results" when nothing matches, and nothing when the input is empty.',
    'Arrow Down / Up move through suggestions, Enter picks one: it fills the input and closes the list.',
    'Ignore responses that arrive after a newer search (not checked automatically).',
  ],
  hooks: [
    { selector: '[data-testid="search"]', description: 'The text input' },
    { selector: '[data-testid="suggestion"]', description: 'Each suggestion' },
    { selector: '[data-testid="no-results"]', description: 'The "No results" message' },
  ],
  setup: `
    (() => {
      const fruits = ['Apple', 'Apricot', 'Avocado', 'Banana', 'Blackberry', 'Blueberry', 'Cherry',
        'Coconut', 'Date', 'Dragon fruit', 'Fig', 'Grape', 'Grapefruit', 'Guava', 'Kiwi', 'Lemon',
        'Lime', 'Lychee', 'Mango', 'Melon', 'Orange', 'Papaya', 'Peach', 'Pear', 'Pineapple',
        'Plum', 'Pomegranate', 'Raspberry', 'Strawberry', 'Watermelon'];
      window.searchCalls = 0;
      window.searchFruits = (query) => {
        window.searchCalls++;
        const q = String(query).trim().toLowerCase();
        const results = fruits.filter((f) => f.toLowerCase().includes(q)).slice(0, 8);
        return new Promise((resolve) => setTimeout(() => resolve(results), 120 + Math.random() * 120));
      };
    })();
  `,
  starter: {
    html: '<label for="search">Search fruits</label>\n<input id="search" data-testid="search" autocomplete="off" />\n',
    css: '',
    js: '// searchFruits(query) returns Promise<string[]>\n',
  },
  checks: [
    {
      name: 'Typing shows matching suggestions',
      run: async (t) => {
        await t.type(t.$('[data-testid="search"]'), 'ap');
        await t.waitFor(() => t.$$('[data-testid="suggestion"]').length > 0, 2000);
        const texts = t.$$('[data-testid="suggestion"]').map((s) => s.textContent ?? '');
        t.expect(
          texts.some((x) => x.includes('Apple')),
          'Expected "Apple" for "ap"',
        );
      },
    },
    {
      name: 'Calls are debounced',
      run: async (t) => {
        t.globals['searchCalls'] = 0;
        await t.type(t.$('[data-testid="search"]'), 'banana');
        await t.wait(900);
        const calls = Number(t.globals['searchCalls']);
        t.expect(
          calls >= 1 && calls <= 2,
          `Expected 1–2 calls while typing "banana", got ${calls}`,
        );
      },
    },
    {
      name: 'Shows "No results" when nothing matches',
      run: async (t) => {
        await t.type(t.$('[data-testid="search"]'), 'zzz');
        await t.waitFor(() => !!t.$('[data-testid="no-results"]'), 2000);
        t.expect(t.$$('[data-testid="suggestion"]').length === 0, 'No suggestions should show');
      },
    },
    {
      name: 'Arrow Down and Enter pick a suggestion',
      run: async (t) => {
        const input = t.$('[data-testid="search"]') as HTMLInputElement;
        await t.type(input, 'berr');
        await t.waitFor(() => t.$$('[data-testid="suggestion"]').length > 0, 2000);
        const first = (t.$$('[data-testid="suggestion"]')[0].textContent ?? '').trim();
        await t.press(input, 'ArrowDown');
        await t.press(input, 'Enter');
        t.expect(input.value.trim() === first, `Expected the input to say "${first}"`);
        await t.wait(400);
        t.expect(t.$$('[data-testid="suggestion"]').length === 0, 'The list should close');
      },
    },
  ],
};
