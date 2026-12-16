import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
} from '@angular/core';

import { indentWithTab } from '@codemirror/commands';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { basicSetup } from 'codemirror';

import { editorTheme } from './editor-theme';

export type EditorLanguage = 'html' | 'css' | 'js';

const LANGUAGES = { html: () => html(), css: () => css(), js: () => javascript() };

@Component({
  selector: 'app-code-editor',
  template: '',
  host: { class: 'block h-full overflow-hidden' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditor implements OnDestroy {
  readonly value = input.required<string>();
  readonly language = input.required<EditorLanguage>();
  readonly label = input.required<string>();
  readonly valueChange = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly languageSlot = new Compartment();
  private readonly labelSlot = new Compartment();
  private view?: EditorView;

  constructor() {
    afterNextRender(() => {
      this.view = new EditorView({
        parent: this.host.nativeElement,
        state: EditorState.create({
          doc: this.value(),
          extensions: [
            basicSetup,
            // Tab indents; Esc then Tab moves focus out, so keyboard users aren't trapped
            keymap.of([indentWithTab]),
            editorTheme,
            this.languageSlot.of(LANGUAGES[this.language()]()),
            this.labelSlot.of(EditorView.contentAttributes.of({ 'aria-label': this.label() })),
            EditorView.updateListener.of((update) => {
              if (update.docChanged) this.valueChange.emit(update.state.doc.toString());
            }),
          ],
        }),
      });
    });

    // Outside changes (reset, switching files) replace the document
    effect(() => {
      const value = this.value();
      const view = this.view;
      if (view && view.state.doc.toString() !== value) {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
      }
    });

    effect(() => {
      const language = this.language();
      const label = this.label();
      this.view?.dispatch({
        effects: [
          this.languageSlot.reconfigure(LANGUAGES[language]()),
          this.labelSlot.reconfigure(EditorView.contentAttributes.of({ 'aria-label': label })),
        ],
      });
    });
  }

  ngOnDestroy(): void {
    this.view?.destroy();
  }
}
