import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AttemptsStore } from '@features/history/store/attempts-store';
import { ProblemCatalog } from '../../services/problem-catalog';

import { CANDY_CLASSES } from '@shared/ui/candy/candy-classes';
import { DifficultyBadge } from '@shared/ui/difficulty-badge/difficulty-badge';
import { formatSpoken } from '@shared/utils/format-duration';

@Component({
  selector: 'app-problem-list',
  imports: [RouterLink, DifficultyBadge],
  templateUrl: './problem-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProblemList {
  protected readonly problems = inject(ProblemCatalog).all;
  protected readonly best = inject(AttemptsStore).bestBySlug;
  protected readonly candy = CANDY_CLASSES;
  protected readonly spoken = formatSpoken;
}
