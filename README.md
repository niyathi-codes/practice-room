# Practice Room

Timed machine-coding practice for frontend interviews. Pick a problem, start
the clock, build it in plain HTML, CSS and JavaScript with a live preview, and
run automatic checks against your solution.

Built with Angular 22: signals, zoneless, NgRx SignalStore, Angular Aria and
CodeMirror 6, tested with Vitest, Playwright and axe, with components in Storybook.

## Features

- **Problems**: star rating, accordion, tabs, modal, todo list, autocomplete
- **Workspace**: HTML/CSS/JS editor, live preview, console, countdown timer
- **Automatic checks** run against your page in a sandbox, like a reviewer
  clicking through it
- **History** of every round you finish, saved in your browser (IndexedDB)
- Your code is saved as you type, so you can come back to it

## Running locally

```bash
npm install
npm start            # http://localhost:4200
npm test             # unit tests
npm run e2e          # end-to-end and accessibility tests (uses your Chrome)
npm run storybook    # http://localhost:6006
```

## How it's built

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the folder structure,
state management, the sandbox design and the accessibility approach.
