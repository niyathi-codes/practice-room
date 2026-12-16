import { SourceFiles } from '@features/problems/models/problem';

export interface Attempt {
  id: string;
  slug: string;
  title: string;
  finishedAt: string;
  durationMs: number;
  timeLimitMs: number;
  passed: number;
  total: number;
  files: SourceFiles;
}
