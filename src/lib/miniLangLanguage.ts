import type * as Monaco from 'monaco-editor'

export const MINILANG_ID = 'minilang'
export const MINILANG_THEME = 'minilang-theme'

// Placeholder grammar; align keywords with the real Mini grammar when the compiler spec is final.
const KEYWORDS = [
  'if', 'else', 'while', 'for', 'func', 'return', 'alloc', 'free', 'print', 'true', 'false', 'null',
  'new', 'delete', 'using', 'namespace',
]
const TYPES = ['int', 'float', 'bool', 'string', 'void']
const BUILTINS = ['cout', 'cin', 'endl', 'std']

export function registerMiniLang(monaco: typeof Monaco) {
  monaco.languages.register({ id: MINILANG_ID, extensions: ['.mini'], aliases: ['MiniLang'] })

  monaco.languages.setMonarchTokensProvider(MINILANG_ID, {
    keywords: KEYWORDS,
    typeKeywords: TYPES,
    builtins: BUILTINS,
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/(#\s*include)(\s*)(<[^>\n]*>)/, ['keyword', '', 'string']],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/\d+\.\d+/, 'number.float'],
        [/\d+/, 'number'],
        [
          /[a-zA-Z_]\w*(?=\s*\()/,
          { cases: { '@keywords': 'keyword', '@typeKeywords': 'type', '@builtins': 'function', '@default': 'function' } },
        ],
        [
          /[a-zA-Z_]\w*/,
          { cases: { '@keywords': 'keyword', '@typeKeywords': 'type', '@builtins': 'function', '@default': 'identifier' } },
        ],
        [/[+\-*/%=<>!&|]+/, 'operator'],
        [/[{}()[\];,]/, 'delimiter'],
      ],
    },
  } as Monaco.languages.IMonarchLanguage)

  monaco.languages.setLanguageConfiguration(MINILANG_ID, {
    comments: { lineComment: '//' },
    brackets: [['{', '}'], ['(', ')'], ['[', ']']],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string'] },
    ],
  })
}

const cssVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#', '')

/** Builds the Monaco theme from the CSS variables of the active app theme. */
export function applyMiniLangTheme(monaco: typeof Monaco, mode: 'dark' | 'light') {
  const hex = (name: string) => `#${cssVar(name)}`
  monaco.editor.defineTheme(MINILANG_THEME, {
    base: mode === 'dark' ? 'vs-dark' : 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: cssVar('--syn-keyword') },
      { token: 'type', foreground: cssVar('--syn-type') },
      { token: 'function', foreground: cssVar('--syn-function') },
      { token: 'string', foreground: cssVar('--syn-string') },
      { token: 'number', foreground: cssVar('--syn-number') },
      { token: 'number.float', foreground: cssVar('--syn-number') },
      { token: 'comment', foreground: cssVar('--syn-comment'), fontStyle: 'italic' },
      { token: 'operator', foreground: cssVar('--syn-operator') },
      { token: 'delimiter', foreground: cssVar('--syn-operator') },
      { token: 'identifier', foreground: cssVar('--fg') },
    ],
    colors: {
      'editor.background': hex('--surface'),
      'editor.foreground': hex('--fg'),
      'editorLineNumber.foreground': hex('--fg-faint'),
      'editorLineNumber.activeForeground': hex('--fg-muted'),
      'editor.lineHighlightBackground': '#00000000',
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': `${hex('--accent')}33`,
      'editorCursor.foreground': hex('--accent'),
      'editorGutter.background': hex('--surface'),
      'editorIndentGuide.background1': hex('--border'),
      'editorError.foreground': hex('--error'),
      'scrollbarSlider.background': `${hex('--border-strong')}88`,
    },
  })
  monaco.editor.setTheme(MINILANG_THEME)
}
