import { TestBed } from '@angular/core/testing';

import { ProblemCatalog } from './problem-catalog';

describe('ProblemCatalog', () => {
  const catalog = () => TestBed.inject(ProblemCatalog);

  it('finds a problem by slug', () => {
    expect(catalog().bySlug('modal')?.title).toBe('Modal dialog');
    expect(catalog().bySlug('nope')).toBeUndefined();
  });

  it('has unique slugs, a time limit and at least one check per problem', () => {
    const slugs = catalog().all.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const problem of catalog().all) {
      expect(problem.minutes).toBeGreaterThan(0);
      expect(problem.checks.length).toBeGreaterThan(0);
    }
  });

  it('keeps every check self-contained, since it runs inside the sandbox', () => {
    for (const problem of catalog().all) {
      for (const check of problem.checks) {
        // A check that reaches for imports would fail inside the preview frame
        expect(check.run.toString()).not.toMatch(/\bimport\b|\brequire\(/);
        // Build helpers like __spreadValues don't exist inside the iframe
        expect(check.run.toString()).not.toMatch(/\.\.\.|__\w+\(/);
      }
    }
  });
});
