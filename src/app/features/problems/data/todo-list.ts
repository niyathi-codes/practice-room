import { Problem } from '../models/problem';

export const todoList: Problem = {
  slug: 'todo-list',
  title: 'Todo list with filters',
  emoji: '✅',
  candy: 'mint',
  summary: 'Add, complete, delete and filter tasks, with a live count.',
  difficulty: 'classic',
  minutes: 40,
  tags: ['state', 'forms', 'rendering'],
  requirements: [
    'Type a task and press Enter to add it. Empty input adds nothing.',
    'Each task has a checkbox to complete it and a delete button.',
    'Filters: All, Active, Completed.',
    'Show how many tasks are left, e.g. "2 items left".',
  ],
  hooks: [
    { selector: '[data-testid="new-todo"]', description: 'The input, inside a <form>' },
    { selector: '[data-testid="todo-item"]', description: 'Each task, with a checkbox inside' },
    { selector: '[data-testid="delete-todo"]', description: 'Delete button inside each task' },
    { selector: '[data-testid="filter-all"], -active, -completed', description: 'Filter buttons' },
    { selector: '[data-testid="items-left"]', description: 'The count text' },
  ],
  starter: {
    html: '<form>\n  <label for="new-todo">New task</label>\n  <input id="new-todo" data-testid="new-todo" />\n</form>\n<ul></ul>\n',
    css: '',
    js: '// Your todo app\n',
  },
  checks: [
    {
      name: 'Enter adds tasks, empty input is ignored',
      run: async (t) => {
        const input = t.$('[data-testid="new-todo"]');
        for (const task of ['Read', 'Code', 'Sleep']) {
          await t.type(input, task);
          await t.press(input, 'Enter');
        }
        await t.press(input, 'Enter');
        t.expect(t.$$('[data-testid="todo-item"]').length === 3, 'Expected 3 tasks');
      },
    },
    {
      name: 'Completing a task updates the count',
      run: async (t) => {
        const input = t.$('[data-testid="new-todo"]');
        for (const task of ['A', 'B', 'C']) {
          await t.type(input, task);
          await t.press(input, 'Enter');
        }
        await t.click(t.$$('[data-testid="todo-item"] input[type="checkbox"]')[0]);
        const text = t.$('[data-testid="items-left"]')?.textContent ?? '';
        t.expect(/\b2\b/.test(text), `Expected "2 items left", got "${text.trim()}"`);
      },
    },
    {
      name: 'Filters show the right tasks',
      run: async (t) => {
        const input = t.$('[data-testid="new-todo"]');
        for (const task of ['A', 'B', 'C']) {
          await t.type(input, task);
          await t.press(input, 'Enter');
        }
        await t.click(t.$$('[data-testid="todo-item"] input[type="checkbox"]')[1]);
        await t.click(t.$('[data-testid="filter-active"]'));
        t.expect(t.$$('[data-testid="todo-item"]').length === 2, 'Active should show 2');
        await t.click(t.$('[data-testid="filter-completed"]'));
        t.expect(t.$$('[data-testid="todo-item"]').length === 1, 'Completed should show 1');
        await t.click(t.$('[data-testid="filter-all"]'));
        t.expect(t.$$('[data-testid="todo-item"]').length === 3, 'All should show 3');
      },
    },
    {
      name: 'Delete removes a task',
      run: async (t) => {
        const input = t.$('[data-testid="new-todo"]');
        await t.type(input, 'Temp');
        await t.press(input, 'Enter');
        await t.click(t.$('[data-testid="delete-todo"]'));
        t.expect(t.$$('[data-testid="todo-item"]').length === 0, 'The task should be gone');
      },
    },
  ],
};
