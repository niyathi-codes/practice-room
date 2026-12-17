import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Problem } from '@features/problems/models/problem';

@Component({
  selector: 'app-problem-brief',
  templateUrl: './problem-brief.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProblemBrief {
  readonly problem = input.required<Problem>();

  /** "Use `foo()` here" → odd pieces are code */
  protected pieces(text: string): string[] {
    return text.split('`');
  }
}
