import { Injectable } from '@angular/core';

import { PROBLEMS } from '../data';
import { Problem } from '../models/problem';

@Injectable({ providedIn: 'root' })
export class ProblemCatalog {
  readonly all = PROBLEMS;

  bySlug(slug: string): Problem | undefined {
    return this.all.find((problem) => problem.slug === slug);
  }
}
