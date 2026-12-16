import { inject, Injectable } from '@angular/core';

import { KeyValueStore } from '@core/storage/key-value-store';
import { SourceFiles } from '@features/problems/models/problem';

@Injectable({ providedIn: 'root' })
export class DraftStorage {
  private readonly storage = inject(KeyValueStore);

  load(slug: string): Promise<SourceFiles | undefined> {
    return this.storage.get<SourceFiles>('drafts', slug);
  }

  save(slug: string, files: SourceFiles): Promise<void> {
    return this.storage.set('drafts', slug, files);
  }

  clear(slug: string): Promise<void> {
    return this.storage.delete('drafts', slug);
  }
}
