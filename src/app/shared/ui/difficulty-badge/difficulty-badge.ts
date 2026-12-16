import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Difficulty } from '@features/problems/models/problem';

const STYLES: Record<Difficulty, { label: string; classes: string }> = {
  'warm-up': { label: 'Warm-up', classes: 'bg-butter text-butter-ink' },
  classic: { label: 'Classic', classes: 'bg-blush-100 text-rose' },
  tricky: { label: 'Tricky', classes: 'bg-lilac-50 text-lilac-ink' },
};

@Component({
  selector: 'app-difficulty-badge',
  template: `<span class="rounded-full px-3 py-1 text-sm font-bold" [class]="style().classes">{{
    style().label
  }}</span>`,
  host: { class: 'inline-flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DifficultyBadge {
  readonly difficulty = input.required<Difficulty>();
  protected readonly style = computed(() => STYLES[this.difficulty()]);
}
