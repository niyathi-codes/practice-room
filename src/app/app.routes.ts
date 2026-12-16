import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Routes } from '@angular/router';

import { ProblemCatalog } from '@features/problems/services/problem-catalog';

const problemTitle = (route: ActivatedRouteSnapshot) =>
  inject(ProblemCatalog).bySlug(route.paramMap.get('slug') ?? '')?.title ?? 'Problem';

export const routes: Routes = [
  {
    path: '',
    title: 'Problems',
    loadComponent: () =>
      import('@features/problems/pages/problem-list/problem-list').then((m) => m.ProblemList),
  },
  {
    path: 'problems/:slug',
    title: problemTitle,
    loadComponent: () =>
      import('@features/workspace/pages/workspace/workspace').then((m) => m.Workspace),
  },
  {
    path: 'history',
    title: 'History',
    loadComponent: () => import('@features/history/pages/history/history').then((m) => m.History),
  },
  { path: '**', redirectTo: '' },
];
