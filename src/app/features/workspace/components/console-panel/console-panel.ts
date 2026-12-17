import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ConsoleEntry } from '../../store/workspace-store';

@Component({
  selector: 'app-console-panel',
  templateUrl: './console-panel.html',
  host: { class: 'flex h-full flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsolePanel {
  readonly logs = input.required<ConsoleEntry[]>();
  readonly clear = output();

  protected readonly levelClass: Record<ConsoleEntry['level'], string> = {
    log: 'text-code-ink',
    info: 'text-code-ink',
    warn: 'text-code-warn',
    error: 'text-code-error',
  };
}
