import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CheckResult } from '../../models/check-result';

@Component({
  selector: 'app-checks-panel',
  templateUrl: './checks-panel.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecksPanel {
  readonly results = input<CheckResult[] | null>(null);
  readonly checking = input(false);
  readonly total = input.required<number>();

  protected readonly passed = computed(() => this.results()?.filter((r) => r.passed).length ?? 0);
  protected readonly summary = computed(() => {
    if (this.checking()) return 'Running checks…';
    if (!this.results()) return `${this.total()} checks ready. Run them whenever you like.`;
    if (this.passed() === this.total()) return `All ${this.total()} checks pass. Lovely!`;
    return `${this.passed()} of ${this.total()} checks pass.`;
  });
}
