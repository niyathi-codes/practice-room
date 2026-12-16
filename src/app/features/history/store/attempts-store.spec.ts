import { TestBed } from '@angular/core/testing';

import { Attempt } from '../models/attempt';
import { AttemptsStore } from './attempts-store';

const attempt = (overrides: Partial<Attempt>): Attempt => ({
  id: crypto.randomUUID(),
  slug: 'tabs',
  title: 'Tabs',
  finishedAt: '2026-12-16T10:00:00.000Z',
  durationMs: 600_000,
  timeLimitMs: 1_500_000,
  passed: 3,
  total: 3,
  files: { html: '', css: '', js: '' },
  ...overrides,
});

describe('AttemptsStore', () => {
  it('records attempts and lists the newest first', async () => {
    const store = TestBed.inject(AttemptsStore);
    await store.record(attempt({ id: 'old', finishedAt: '2026-12-01T10:00:00.000Z' }));
    await store.record(attempt({ id: 'new', finishedAt: '2026-12-15T10:00:00.000Z' }));
    expect(store.newestFirst().map((a) => a.id)).toEqual(['new', 'old']);
  });

  it('keeps the fastest fully passing attempt as the best', async () => {
    const store = TestBed.inject(AttemptsStore);
    await store.record(attempt({ id: 'slow', durationMs: 900_000 }));
    await store.record(attempt({ id: 'fast-but-failing', durationMs: 300_000, passed: 1 }));
    await store.record(attempt({ id: 'fast', durationMs: 500_000 }));
    expect(store.bestBySlug().get('tabs')?.id).toBe('fast');
  });

  it('removes an attempt', async () => {
    const store = TestBed.inject(AttemptsStore);
    await store.record(attempt({ id: 'gone' }));
    await store.remove('gone');
    expect(store.attempts().some((a) => a.id === 'gone')).toBe(false);
  });
});
