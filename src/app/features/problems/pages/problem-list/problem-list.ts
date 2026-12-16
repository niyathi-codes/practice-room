import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ProblemCatalog } from '../../services/problem-catalog';

import { DifficultyBadge } from '@shared/ui/difficulty-badge/difficulty-badge';

@Component({
  selector: 'app-problem-list',
  imports: [RouterLink, DifficultyBadge],
  templateUrl: './problem-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProblemList {
  protected readonly problems = inject(ProblemCatalog).all;
}
