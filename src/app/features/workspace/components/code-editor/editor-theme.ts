import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

// Reads the theme's CSS variables, so the editor follows Kawaii or Focus
const v = (name: string) => `var(--color-code-${name})`;
const colors = {
  background: v('bg'),
  gutter: v('bg'),
  text: v('ink'),
  muted: v('muted'),
  selection: v('selection'),
  cursor: v('keyword'),
  keyword: v('keyword'),
  string: v('string'),
  number: v('number'),
  attribute: v('attribute'),
  function: v('function'),
};

const view = EditorView.theme(
  {
    '&': { color: colors.text, backgroundColor: colors.background, height: '100%' },
    '.cm-scroller': { fontFamily: 'var(--font-mono)', fontSize: '14px', lineHeight: '1.65' },
    '.cm-content': { caretColor: colors.cursor, padding: '12px 0' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: colors.cursor, borderLeftWidth: '2px' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
      backgroundColor: colors.selection,
    },
    '.cm-gutters': { backgroundColor: colors.gutter, color: colors.muted, border: 'none' },
    '.cm-activeLine': { backgroundColor: '#ffffff0a' },
    '.cm-activeLineGutter': { backgroundColor: '#ffffff0f', color: colors.text },
    '.cm-matchingBracket': { backgroundColor: colors.selection, outline: 'none' },
    '&.cm-focused': { outline: 'none' },
    '.cm-tooltip': { backgroundColor: v('bg-soft'), border: 'none', borderRadius: '10px' },
    '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: colors.selection },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.tagName, tags.operatorKeyword, tags.modifier], color: colors.keyword },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: colors.string },
  { tag: [tags.number, tags.bool, tags.null, tags.atom, tags.unit], color: colors.number },
  { tag: [tags.attributeName, tags.propertyName], color: colors.attribute },
  { tag: [tags.function(tags.variableName), tags.className], color: colors.function },
  { tag: [tags.comment, tags.meta], color: colors.muted, fontStyle: 'italic' },
  { tag: tags.invalid, color: v('error') },
]);

export const editorTheme = [view, syntaxHighlighting(highlight)];
