import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

import { SourceFiles } from '@features/problems/models/problem';
import { buildDocument } from '../../sandbox/build-document';
import { ConsoleLevel, isSandboxMessage } from '../../sandbox/messages';

const REBUILD_DELAY_MS = 400;

@Component({
  selector: 'app-preview-frame',
  template: `
    <iframe
      #frame
      title="Live preview of your solution"
      sandbox="allow-scripts allow-forms allow-modals"
      class="h-full w-full bg-white"
    ></iframe>
  `,
  host: { class: 'block h-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreviewFrame {
  readonly files = input.required<SourceFiles>();
  readonly setup = input<string>('');
  /** Change it to reload the preview with the same code */
  readonly version = input(0);
  readonly consoleMessage = output<{ level: ConsoleLevel; text: string }>();

  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private channel = '';

  constructor() {
    // Rebuild shortly after typing stops, so the preview doesn't flicker on every key
    effect((onCleanup) => {
      const files = this.files();
      const setup = this.setup();
      this.version();
      const timer = setTimeout(() => {
        this.channel = `preview-${crypto.randomUUID()}`;
        // Set directly: Angular's [srcdoc] binding sanitises the HTML and strips the scripts.
        // Safe here because the frame is sandboxed without same-origin access.
        this.frame().nativeElement.srcdoc = buildDocument(files, this.channel, setup);
      }, REBUILD_DELAY_MS);
      onCleanup(() => clearTimeout(timer));
    });

    const onMessage = (event: MessageEvent) => {
      if (event.source !== this.frame().nativeElement.contentWindow) return;
      if (!isSandboxMessage(event.data, this.channel) || event.data.type !== 'console') return;
      this.consoleMessage.emit({ level: event.data.level, text: event.data.text });
    };
    window.addEventListener('message', onMessage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('message', onMessage));
  }
}
