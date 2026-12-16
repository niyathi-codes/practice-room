import { DOCUMENT, inject, Injectable } from '@angular/core';

import { Problem, SourceFiles } from '@features/problems/models/problem';
import { CheckResult } from '../models/check-result';
import { buildDocument } from '../sandbox/build-document';
import { isSandboxMessage, SandboxMessage } from '../sandbox/messages';

const LOAD_TIMEOUT_MS = 5000;
const CHECK_TIMEOUT_MS = 7000;

/** Runs each check in its own hidden sandbox, so one check can't leak state into the next. */
@Injectable({ providedIn: 'root' })
export class CheckRunner {
  private readonly document = inject(DOCUMENT);

  async run(problem: Problem, files: SourceFiles): Promise<CheckResult[]> {
    const results: CheckResult[] = [];
    for (const [id, check] of problem.checks.entries()) {
      try {
        const outcome = await this.runOne(problem, files, id, check.run.toString());
        results.push({ name: check.name, ...outcome });
      } catch (error) {
        results.push({ name: check.name, passed: false, message: (error as Error).message });
      }
    }
    return results;
  }

  private runOne(problem: Problem, files: SourceFiles, id: number, source: string) {
    const channel = `check-${crypto.randomUUID()}`;
    const frame = this.document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0;';
    frame.srcdoc = buildDocument(files, channel, problem.setup);

    return new Promise<{ passed: boolean; message?: string }>((resolve, reject) => {
      const view = this.document.defaultView!;
      let timer = setTimeout(
        () => finish(new Error("Your page didn't finish loading")),
        LOAD_TIMEOUT_MS,
      );

      const finish = (outcome: Error | { passed: boolean; message?: string }) => {
        clearTimeout(timer);
        view.removeEventListener('message', onMessage);
        frame.remove();
        if (outcome instanceof Error) reject(outcome);
        else resolve(outcome);
      };

      const onMessage = (event: MessageEvent) => {
        if (event.source !== frame.contentWindow || !isSandboxMessage(event.data, channel)) return;
        const message: SandboxMessage = event.data;

        if (message.type === 'ready') {
          clearTimeout(timer);
          timer = setTimeout(() => finish(new Error('The check timed out')), CHECK_TIMEOUT_MS);
          frame.contentWindow?.postMessage({ channel, type: 'run-check', id, source }, '*');
        }
        if (message.type === 'check-result' && message.id === id) {
          finish({ passed: message.passed, message: message.message });
        }
      };

      view.addEventListener('message', onMessage);
      this.document.body.appendChild(frame);
    });
  }
}
