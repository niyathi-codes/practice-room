import { computed, inject } from '@angular/core';

import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

import { KeyValueStore } from '@core/storage/key-value-store';
import { Attempt } from '../models/attempt';

interface AttemptsState {
  attempts: Attempt[];
  loaded: boolean;
}

export const AttemptsStore = signalStore(
  { providedIn: 'root' },
  withState<AttemptsState>({ attempts: [], loaded: false }),
  withComputed(({ attempts }) => ({
    newestFirst: computed(() =>
      [...attempts()].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)),
    ),
    // Fastest attempt that passed every check, per problem
    bestBySlug: computed(() => {
      const best = new Map<string, Attempt>();
      for (const attempt of attempts()) {
        if (attempt.passed < attempt.total) continue;
        const current = best.get(attempt.slug);
        if (!current || attempt.durationMs < current.durationMs) best.set(attempt.slug, attempt);
      }
      return best;
    }),
  })),
  withMethods((store, storage = inject(KeyValueStore)) => ({
    async load(): Promise<void> {
      const attempts = await storage.getAll<Attempt>('attempts');
      patchState(store, { attempts, loaded: true });
    },

    async record(attempt: Attempt): Promise<void> {
      await storage.set('attempts', attempt.id, attempt);
      patchState(store, { attempts: [...store.attempts(), attempt] });
    },

    async remove(id: string): Promise<void> {
      await storage.delete('attempts', id);
      patchState(store, { attempts: store.attempts().filter((a) => a.id !== id) });
    },
  })),
  withHooks({ onInit: (store) => store.load() }),
);
