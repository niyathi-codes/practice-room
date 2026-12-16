// Known-good answers, used to prove each problem's checks can pass
export const SOLUTIONS: Record<string, { html: string; css: string; js: string }> = {
  'star-rating': {
    html: `<div class="rating" role="group" aria-label="Rating"></div>
<p data-testid="rating-label">0 out of 5</p>`,
    css: `.star { font-size: 28px; background: none; border: 0; color: #bbb; }
.star.filled { color: #e0558c; }`,
    js: `const box = document.querySelector('.rating');
const label = document.querySelector('[data-testid="rating-label"]');
let rating = 0;
const paint = (n) => stars.forEach((s, i) => s.classList.toggle('filled', i < n));
const stars = [1, 2, 3, 4, 5].map((n) => {
  const star = document.createElement('button');
  star.type = 'button';
  star.className = 'star';
  star.dataset.testid = 'star';
  star.textContent = '★';
  star.setAttribute('aria-label', 'Rate ' + n + ' out of 5');
  star.addEventListener('click', () => { rating = n; paint(n); label.textContent = n + ' out of 5'; });
  star.addEventListener('mouseenter', () => paint(n));
  star.addEventListener('mouseleave', () => paint(rating));
  box.append(star);
  return star;
});`,
  },
  accordion: {
    html: [1, 2, 3]
      .map(
        (
          n,
        ) => `<h3><button id="h${n}" data-testid="accordion-header" aria-expanded="false" aria-controls="p${n}">Question ${n}</button></h3>
<div id="p${n}" data-testid="accordion-panel" role="region" aria-labelledby="h${n}" hidden>Answer ${n}</div>`,
      )
      .join('\n'),
    css: '',
    js: `const headers = [...document.querySelectorAll('[data-testid="accordion-header"]')];
const panelOf = (h) => document.getElementById(h.getAttribute('aria-controls'));
headers.forEach((header) => header.addEventListener('click', () => {
  const wasOpen = header.getAttribute('aria-expanded') === 'true';
  headers.forEach((h) => { h.setAttribute('aria-expanded', 'false'); panelOf(h).hidden = true; });
  if (!wasOpen) { header.setAttribute('aria-expanded', 'true'); panelOf(header).hidden = false; }
}));`,
  },
  tabs: {
    html: `<div role="tablist" aria-label="Fruit">
  <button role="tab" id="t1" aria-controls="p1">Apple</button>
  <button role="tab" id="t2" aria-controls="p2">Banana</button>
  <button role="tab" id="t3" aria-controls="p3">Cherry</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">Crunchy</div>
<div role="tabpanel" id="p2" aria-labelledby="t2">Soft</div>
<div role="tabpanel" id="p3" aria-labelledby="t3">Small</div>`,
    css: '',
    js: `const tabs = [...document.querySelectorAll('[role="tab"]')];
const select = (index, focus) => tabs.forEach((tab, i) => {
  const on = i === index;
  tab.setAttribute('aria-selected', String(on));
  tab.tabIndex = on ? 0 : -1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
  if (on && focus) tab.focus();
});
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(i, true));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
    if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
  });
});
select(0, false);`,
  },
  modal: {
    html: `<button data-testid="open-modal">Open</button>
<div data-testid="modal-backdrop" class="backdrop" hidden>
  <div role="dialog" aria-modal="true" aria-labelledby="title" class="dialog">
    <h2 id="title">Hello</h2>
    <p>Some content.</p>
    <button data-testid="close-modal">Close</button>
  </div>
</div>`,
    css: `.backdrop { position: fixed; inset: 0; background: #0006; display: grid; place-items: center; }
.backdrop[hidden] { display: none; }
.dialog { background: white; padding: 24px; border-radius: 12px; }`,
    js: `const opener = document.querySelector('[data-testid="open-modal"]');
const backdrop = document.querySelector('[data-testid="modal-backdrop"]');
const close = () => { backdrop.hidden = true; opener.focus(); };
opener.addEventListener('click', () => {
  backdrop.hidden = false;
  document.querySelector('[data-testid="close-modal"]').focus();
});
document.querySelector('[data-testid="close-modal"]').addEventListener('click', close);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !backdrop.hidden) close(); });`,
  },
  'todo-list': {
    html: `<form>
  <label for="new-todo">New task</label>
  <input id="new-todo" data-testid="new-todo" />
</form>
<div>
  <button data-testid="filter-all">All</button>
  <button data-testid="filter-active">Active</button>
  <button data-testid="filter-completed">Completed</button>
</div>
<ul id="list"></ul>
<p data-testid="items-left"></p>`,
    css: '',
    js: `let todos = [];
let filter = 'all';
const list = document.getElementById('list');
const input = document.getElementById('new-todo');
const render = () => {
  list.innerHTML = '';
  todos
    .filter((t) => filter === 'all' || (filter === 'active' ? !t.done : t.done))
    .forEach((todo) => {
      const li = document.createElement('li');
      li.dataset.testid = 'todo-item';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = todo.done;
      box.setAttribute('aria-label', 'Done: ' + todo.text);
      box.addEventListener('change', () => { todo.done = box.checked; render(); });
      const del = document.createElement('button');
      del.dataset.testid = 'delete-todo';
      del.textContent = 'Delete';
      del.addEventListener('click', () => { todos = todos.filter((t) => t !== todo); render(); });
      li.append(box, ' ' + todo.text + ' ', del);
      list.append(li);
    });
  const left = todos.filter((t) => !t.done).length;
  document.querySelector('[data-testid="items-left"]').textContent = left + (left === 1 ? ' item' : ' items') + ' left';
};
document.querySelector('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text) todos.push({ text, done: false });
  input.value = '';
  render();
});
['all', 'active', 'completed'].forEach((name) =>
  document.querySelector('[data-testid="filter-' + name + '"]').addEventListener('click', () => { filter = name; render(); }));
render();`,
  },
  autocomplete: {
    html: `<label for="search">Search fruits</label>
<input id="search" data-testid="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="results" />
<ul id="results" role="listbox"></ul>`,
    css: '[aria-selected="true"] { background: #fde2ea; }',
    js: `const input = document.getElementById('search');
const list = document.getElementById('results');
let timer, latest = '', items = [], active = -1;
const close = () => { list.innerHTML = ''; items = []; active = -1; input.setAttribute('aria-expanded', 'false'); };
const show = (results) => {
  list.innerHTML = '';
  items = results;
  active = -1;
  input.setAttribute('aria-expanded', 'true');
  if (!results.length) {
    const li = document.createElement('li');
    li.dataset.testid = 'no-results';
    li.textContent = 'No results';
    list.append(li);
    return;
  }
  results.forEach((text, i) => {
    const li = document.createElement('li');
    li.dataset.testid = 'suggestion';
    li.id = 'option-' + i;
    li.setAttribute('role', 'option');
    li.textContent = text;
    li.addEventListener('click', () => pick(i));
    list.append(li);
  });
};
const pick = (i) => { input.value = items[i]; close(); };
input.addEventListener('input', () => {
  clearTimeout(timer);
  const query = input.value.trim();
  if (!query) return close();
  timer = setTimeout(async () => {
    latest = query;
    const results = await searchFruits(query);
    if (query === latest) show(results);
  }, 300);
});
input.addEventListener('keydown', (e) => {
  if (!items.length) return;
  if (e.key === 'ArrowDown') active = Math.min(active + 1, items.length - 1);
  else if (e.key === 'ArrowUp') active = Math.max(active - 1, 0);
  else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); return pick(active); }
  else return;
  e.preventDefault();
  [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', 'option-' + active);
});`,
  },
};
