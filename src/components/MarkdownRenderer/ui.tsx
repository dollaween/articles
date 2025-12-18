import Prism from 'prismjs';
import MarkdownIt from 'markdown-it';
import markdownItMark from 'markdown-it-mark';
import { MarkdownPrismClient } from './client';

// Языки — на сервере для корректной проверки Prism.languages[lang]
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;',
  );

// нормализуем частые алиасы (md обычно пишет js/ts/sh)
const langAlias: Record<string, string> = {
  js: 'javascript',
  jsx: 'jsx',
  tsx: 'tsx',
  css: 'css',
  bash: 'bash',
  sh: 'bash',
};

const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true,
  typographer: true,

  highlight(code, langRaw) {
    const lang = (langRaw && langAlias[langRaw]) || langRaw;
    const safeLang = lang && Prism.languages[lang] ? lang : 'none';

    const lines = code.split('\n');

    const processed = lines
      .map((line, i) => {
        const n = i + 1;

        const cls = line.startsWith('++')
          ? 'diff-line diff-add'
          : line.startsWith('--')
            ? 'diff-line diff-remove'
            : 'diff-line';

        const text =
          line.startsWith('++') || line.startsWith('--')
            ? line.slice(3) // (у тебя так)
            : line;

        return `<span class="${cls}" data-line-no="${n}">${esc(text)}</span>`;
      })
      .join(''); // важно: без '\n'

    return `<pre class="language-${safeLang}"><code class="language-${safeLang}">${processed}</code></pre>`;
  },
}).use(markdownItMark);

/**
 * Реализация подсветки строк:
 * ```js{2-4,7,15}
 */
const fence = md.renderer.rules.fence!;
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const t = tokens[idx];
  const m = (t.info || '').match(/\{([^}]+)\}\s*$/);

  if (m) t.info = t.info.replace(/\{[^}]+\}\s*$/, '').trim();

  const html = fence(tokens, idx, options, env, self);

  return m
    ? html.replace('<pre', `<pre data-hl="${m[1].replace(/\s+/g, '')}"`)
    : html;
};

export function MarkdownRenderer({ text }: { text: string }) {
  return <MarkdownPrismClient html={md.render(text)} />;
}
