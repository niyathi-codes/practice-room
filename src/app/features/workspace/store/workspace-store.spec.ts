import { TestBed } from '@angular/core/testing';

import { CheckRunner } from '../services/check-runner';
import { DraftStorage } from '../services/draft-storage';

import { starRating } from '@features/problems/data/star-rating';
import { WorkspaceStore } from './workspace-store';

describe('WorkspaceStore', () => {
  let store: InstanceType<typeof WorkspaceStore>;
  const drafts = { load: vi.fn(), save: vi.fn(), clear: vi.fn() };
  const checks = { run: vi.fn() };

  beforeEach(async () => {
    vi.useFakeTimers();
    drafts.load.mockResolvedValue(undefined);
    checks.run.mockResolvedValue([
      { name: 'a', passed: true },
      { name: 'b', passed: false, message: 'nope' },
    ]);
    TestBed.configureTestingModule({
      providers: [
        WorkspaceStore,
        { provide: DraftStorage, useValue: drafts },
        { provide: CheckRunner, useValue: checks },
      ],
    });
    store = TestBed.inject(WorkspaceStore);
    await store.open(starRating);
  });

  afterEach(() => vi.useRealTimers());

  it('opens with the starter code and an idle clock', () => {
    expect(store.files()).toEqual(starRating.starter);
    expect(store.timerStatus()).toBe('idle');
    expect(store.limitMs()).toBe(20 * 60_000);
  });

  it('starts the clock on the first edit and saves a draft shortly after', () => {
    store.edit('js', 'let rating = 0;');
    expect(store.timerStatus()).toBe('running');
    vi.advanceTimersByTime(600);
    expect(drafts.save).toHaveBeenCalledWith(
      'star-rating',
      expect.objectContaining({ js: 'let rating = 0;' }),
    );
  });

  it("doesn't count time while paused", () => {
    store.start();
    vi.advanceTimersByTime(60_000);
    store.tick();
    store.pause();
    vi.advanceTimersByTime(120_000);
    store.tick();
    expect(store.totalMs()).toBe(60_000);
    store.resume();
    vi.advanceTimersByTime(30_000);
    store.tick();
    expect(store.totalMs()).toBe(90_000);
  });

  it('finishing runs the checks and stops the clock', async () => {
    store.start();
    vi.advanceTimersByTime(5_000);
    await store.finish();
    expect(store.timerStatus()).toBe('finished');
    expect(store.passedCount()).toBe(1);
    vi.advanceTimersByTime(60_000);
    store.tick();
    expect(store.totalMs()).toBe(5_000);
  });

  it('reset brings back the starter code', async () => {
    store.edit('html', '<p>changed</p>');
    await store.resetCode();
    expect(store.files()).toEqual(starRating.starter);
    expect(drafts.clear).toHaveBeenCalledWith('star-rating');
  });
});
