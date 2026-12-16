import { computed, inject } from '@angular/core';

import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

import { AttemptsStore } from '@features/history/store/attempts-store';
import { CheckRunner } from '../services/check-runner';
import { DraftStorage } from '../services/draft-storage';

import { Problem, SourceFiles } from '@features/problems/models/problem';
import { CheckResult } from '../models/check-result';
import { ConsoleLevel } from '../sandbox/messages';

export type FileName = keyof SourceFiles;
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface ConsoleEntry {
  id: number;
  level: ConsoleLevel;
  text: string;
}

interface WorkspaceState {
  problem: Problem | null;
  files: SourceFiles;
  restoredDraft: boolean;
  timerStatus: TimerStatus;
  /** Time banked before the current running stretch */
  elapsedMs: number;
  runningSince: number | null;
  now: number;
  checking: boolean;
  results: CheckResult[] | null;
  logs: ConsoleEntry[];
  /** Bumped to force a fresh preview */
  previewVersion: number;
}

const EMPTY_FILES: SourceFiles = { html: '', css: '', js: '' };
const SAVE_DELAY_MS = 500;
const MAX_LOGS = 200;

const initialState: WorkspaceState = {
  problem: null,
  files: EMPTY_FILES,
  restoredDraft: false,
  timerStatus: 'idle',
  elapsedMs: 0,
  runningSince: null,
  now: Date.now(),
  checking: false,
  results: null,
  logs: [],
  previewVersion: 0,
};

export const WorkspaceStore = signalStore(
  withState(initialState),
  withComputed(({ problem, timerStatus, elapsedMs, runningSince, now, results }) => {
    const totalMs = computed(() =>
      timerStatus() === 'running' && runningSince() !== null
        ? elapsedMs() + now() - runningSince()!
        : elapsedMs(),
    );
    const limitMs = computed(() => (problem()?.minutes ?? 0) * 60_000);

    return {
      totalMs,
      limitMs,
      remainingMs: computed(() => limitMs() - totalMs()),
      passedCount: computed(() => results()?.filter((r) => r.passed).length ?? 0),
    };
  }),
  withMethods((store) => {
    const drafts = inject(DraftStorage);
    const checks = inject(CheckRunner);
    const attempts = inject(AttemptsStore);
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    let logId = 0;

    const bankTime = () =>
      patchState(store, {
        elapsedMs: store.totalMs(),
        runningSince: null,
      });

    const start = () =>
      patchState(store, { timerStatus: 'running', runningSince: Date.now(), now: Date.now() });

    const runChecks = async () => {
      const problem = store.problem();
      if (!problem || store.checking()) return;
      patchState(store, { checking: true });
      const results = await checks.run(problem, store.files());
      patchState(store, { checking: false, results });
    };

    return {
      async open(problem: Problem): Promise<void> {
        const draft = await drafts.load(problem.slug);
        patchState(store, {
          ...initialState,
          now: Date.now(),
          problem,
          files: draft ?? problem.starter,
          restoredDraft: !!draft,
        });
      },

      edit(file: FileName, value: string): void {
        const problem = store.problem();
        if (!problem || store.files()[file] === value) return;

        patchState(store, { files: { ...store.files(), [file]: value } });
        // Typing starts the clock, like sitting down in the interview
        if (store.timerStatus() === 'idle') start();

        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => drafts.save(problem.slug, store.files()), SAVE_DELAY_MS);
      },

      start,

      pause(): void {
        if (store.timerStatus() !== 'running') return;
        bankTime();
        patchState(store, { timerStatus: 'paused' });
      },

      resume(): void {
        if (store.timerStatus() === 'paused') start();
      },

      tick(): void {
        if (store.timerStatus() === 'running') patchState(store, { now: Date.now() });
      },

      runChecks,

      async finish(): Promise<void> {
        const problem = store.problem();
        if (!problem || store.timerStatus() === 'finished') return;

        bankTime();
        patchState(store, { timerStatus: 'finished' });
        await runChecks();

        const results = store.results() ?? [];
        await attempts.record({
          id: crypto.randomUUID(),
          slug: problem.slug,
          title: problem.title,
          finishedAt: new Date().toISOString(),
          durationMs: store.elapsedMs(),
          timeLimitMs: store.limitMs(),
          passed: results.filter((r) => r.passed).length,
          total: results.length,
          files: store.files(),
        });
      },

      /** Same code, fresh clock */
      tryAgain(): void {
        patchState(store, {
          timerStatus: 'idle',
          elapsedMs: 0,
          runningSince: null,
          results: null,
          logs: [],
        });
      },

      async resetCode(): Promise<void> {
        const problem = store.problem();
        if (!problem) return;
        clearTimeout(saveTimer);
        await drafts.clear(problem.slug);
        patchState(store, {
          files: problem.starter,
          restoredDraft: false,
          results: null,
          logs: [],
          previewVersion: store.previewVersion() + 1,
        });
      },

      log(level: ConsoleLevel, text: string): void {
        const logs = [...store.logs(), { id: logId++, level, text }];
        patchState(store, { logs: logs.slice(-MAX_LOGS) });
      },

      clearLogs(): void {
        patchState(store, { logs: [] });
      },

      refreshPreview(): void {
        patchState(store, { logs: [], previewVersion: store.previewVersion() + 1 });
      },
    };
  }),
  withHooks((store) => {
    let interval: ReturnType<typeof setInterval> | undefined;
    return {
      onInit: () => (interval = setInterval(() => store.tick(), 1000)),
      onDestroy: () => clearInterval(interval),
    };
  }),
);
