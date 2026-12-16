import { Injectable } from '@angular/core';

export type StoreName = 'drafts' | 'attempts';

const DB_NAME = 'practice-room';
const STORES: StoreName[] = ['drafts', 'attempts'];

/**
 * A tiny promise wrapper around IndexedDB. Falls back to memory where IndexedDB
 * isn't available (unit tests, some private modes), so the app keeps working.
 */
@Injectable({ providedIn: 'root' })
export class KeyValueStore {
  private readonly db = this.open();
  private readonly memory = new Map<StoreName, Map<string, unknown>>(
    STORES.map((name) => [name, new Map()]),
  );

  async get<T>(store: StoreName, key: string): Promise<T | undefined> {
    const db = await this.db;
    if (!db) return this.memory.get(store)?.get(key) as T | undefined;
    return request<T>(db.transaction(store).objectStore(store).get(key));
  }

  async getAll<T>(store: StoreName): Promise<T[]> {
    const db = await this.db;
    if (!db) return [...(this.memory.get(store)?.values() ?? [])] as T[];
    return request<T[]>(db.transaction(store).objectStore(store).getAll());
  }

  async set(store: StoreName, key: string, value: unknown): Promise<void> {
    const db = await this.db;
    if (!db) {
      this.memory.get(store)?.set(key, value);
      return;
    }
    await request(db.transaction(store, 'readwrite').objectStore(store).put(value, key));
  }

  async delete(store: StoreName, key: string): Promise<void> {
    const db = await this.db;
    if (!db) {
      this.memory.get(store)?.delete(key);
      return;
    }
    await request(db.transaction(store, 'readwrite').objectStore(store).delete(key));
  }

  private open(): Promise<IDBDatabase | null> {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);

    return new Promise((resolve) => {
      const opening = indexedDB.open(DB_NAME, 1);
      opening.onupgradeneeded = () =>
        STORES.forEach((name) => opening.result.createObjectStore(name));
      opening.onsuccess = () => resolve(opening.result);
      opening.onerror = () => resolve(null);
    });
  }
}

function request<T>(req: IDBRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}
