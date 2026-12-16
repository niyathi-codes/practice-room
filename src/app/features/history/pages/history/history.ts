import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AttemptsStore } from '../../store/attempts-store';

import { formatSpoken } from '@shared/utils/format-duration';
import { Attempt } from '../../models/attempt';

@Component({
  selector: 'app-history',
  imports: [DatePipe, RouterLink],
  templateUrl: './history.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class History {
  protected readonly store = inject(AttemptsStore);
  protected readonly spoken = formatSpoken;

  protected remove(attempt: Attempt): void {
    if (confirm(`Delete this ${attempt.title} attempt?`)) void this.store.remove(attempt.id);
  }
}
