import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

// Plum background with pink-forward highlighting; every colour passes AA on the background
const colors = {
  background: '#2a1a2e',
  gutter: '#24162a',
  text: '#f6e9f0',
  muted: '#a88fa0',
  selection: '#5a3550',
  cursor: '#ff8fb8',
  keyword: '#ff8fb8',
  string: '#9be3c4',
  number: '#ffc58f',
  attribute: '#f9d27b',
  function: '#c7b3ff',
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
    '.cm-matchingBracket': { backgroundColor: '#ff8fb833', outline: 'none' },
    '&.cm-focused': { outline: 'none' },
    '.cm-tooltip': { backgroundColor: '#3a2640', border: 'none', borderRadius: '10px' },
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
  { tag: tags.invalid, color: '#ff9a8f' },
]);

export const editorTheme = [view, syntaxHighlighting(highlight)];
