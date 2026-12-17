export type Difficulty = 'warm-up' | 'classic' | 'tricky';

export interface SourceFiles {
  html: string;
  css: string;
  js: string;
}

/** Helpers available to checks inside the preview frame. */
export interface CheckKit {
  $(selector: string): HTMLElement | null;
  $$(selector: string): HTMLElement[];
  click(el: Element | null): Promise<void>;
  type(el: Element | null, text: string): Promise<void>;
  press(el: Element | null, key: string): Promise<void>;
  hover(el: Element | null): Promise<void>;
  leave(el: Element | null): Promise<void>;
  /** The focused element (use this instead of document.activeElement) */
  focused(): Element | null;
  /** Rendered and not hidden by itself or a parent */
  visible(el: Element | null | undefined): boolean;
  wait(ms: number): Promise<void>;
  waitFor(condition: () => boolean, timeoutMs?: number): Promise<void>;
  expect(condition: unknown, message: string): void;
  /** Values the problem's setup script exposes, e.g. call counts of a fake API */
  globals: Record<string, unknown>;
}

/**
 * A check runs inside the sandboxed preview, so it is sent there as source text.
 * Keep it self-contained: use only `t`, never variables from this file. Avoid
 * object spread too: the build can rewrite it with a helper the iframe doesn't have.
 */
export interface Check {
  name: string;
  run: (t: CheckKit) => void | Promise<void>;
}

export interface TestHook {
  selector: string;
  description: string;
}

export type Candy = 'mint' | 'lavender' | 'sky' | 'peach' | 'butter';

export interface Problem {
  slug: string;
  title: string;
  /** Decorative, shown on cards */
  emoji: string;
  candy: Candy;
  summary: string;
  difficulty: Difficulty;
  minutes: number;
  tags: string[];
  requirements: string[];
  hooks: TestHook[];
  /** Runs before the user's code, e.g. a fake API */
  setup?: string;
  starter: SourceFiles;
  checks: Check[];
}
