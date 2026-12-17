import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ChecksPanel } from '../../components/checks-panel/checks-panel';
import { CodeEditor, EditorLanguage } from '../../components/code-editor/code-editor';
import { ConsolePanel } from '../../components/console-panel/console-panel';
import { PreviewFrame } from '../../components/preview-frame/preview-frame';
import { ProblemBrief } from '../../components/problem-brief/problem-brief';

import { ProblemCatalog } from '@features/problems/services/problem-catalog';
import { FileName, WorkspaceStore } from '../../store/workspace-store';

import { Confetti } from '@shared/ui/confetti/confetti';
import { DifficultyBadge } from '@shared/ui/difficulty-badge/difficulty-badge';
import { TimerRing } from '@shared/ui/timer-ring/timer-ring';
import { formatSpoken } from '@shared/utils/format-duration';

const FILES: { name: FileName; label: string; language: EditorLanguage }[] = [
  { name: 'html', label: 'HTML', language: 'html' },
  { name: 'css', label: 'CSS', language: 'css' },
  { name: 'js', label: 'JS', language: 'js' },
];

@Component({
  selector: 'app-workspace',
  imports: [
    RouterLink,
    Tabs,
    TabList,
    Tab,
    TabPanel,
    TabContent,
    ChecksPanel,
    CodeEditor,
    Confetti,
    ConsolePanel,
    DifficultyBadge,
    PreviewFrame,
    ProblemBrief,
    TimerRing,
  ],
  templateUrl: './workspace.html',
  providers: [WorkspaceStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Workspace {
  /** From the route, via component input binding */
  readonly slug = input.required<string>();

  protected readonly store = inject(WorkspaceStore);
  protected readonly files = FILES;
  protected readonly activeFile = signal<FileName>('html');
  protected readonly activePanel = signal<'console' | 'checks'>('checks');

  private readonly catalog = inject(ProblemCatalog);
  protected readonly problem = computed(() => this.catalog.bySlug(this.slug()));

  protected readonly finishedSummary = computed(() => {
    const time = formatSpoken(this.store.totalMs());
    const results = this.store.results();
    const checks = results ? `${this.store.passedCount()} of ${results.length} checks passed` : '';
    return [`Finished in ${time}`, checks].filter(Boolean).join(', ');
  });

  /** Goes up each time every check passes, which fires the confetti */
  protected readonly celebrations = signal(0);

  constructor() {
    effect(() => {
      const problem = this.problem();
      if (problem) void this.store.open(problem);
    });

    effect(() => {
      const results = this.store.results();
      if (results?.length && results.every((r) => r.passed)) {
        this.celebrations.update((n) => n + 1);
      }
    });
  }

  protected async runChecks(): Promise<void> {
    this.activePanel.set('checks');
    await this.store.runChecks();
  }

  protected async finish(): Promise<void> {
    this.activePanel.set('checks');
    await this.store.finish();
  }

  protected async resetCode(): Promise<void> {
    if (confirm('Start over from the starter code? Your current code will be replaced.')) {
      await this.store.resetCode();
    }
  }
}
