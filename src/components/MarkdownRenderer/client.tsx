'use client';

import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import styles from './styles.module.css';

import 'prismjs/themes/prism.css';

// языки
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';

// keep-markup оставляем (у тебя внутри code уже есть span'ы)
import 'prismjs/plugins/keep-markup/prism-keep-markup';

function parseRanges(input: string) {
  // "2,3,6-9,17" -> Set{2,3,6,7,8,9,17}
  const set = new Set<number>();
  input.split(',').map(s => s.trim()).filter(Boolean).forEach(part => {
    const [a, b] = part.split('-').map(x => parseInt(x, 10));
    if (!Number.isFinite(a)) return;
    if (Number.isFinite(b)) {
      for (let i = a; i <= b; i++) set.add(i);
    } else {
      set.add(a);
    }
  });
  return set;
}

export function MarkdownPrismClient({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    // 1) подсветка синтаксиса
    Prism.highlightAllUnder(root);

    // 2) подсветка строк без дрейфа
    root.querySelectorAll('pre[data-hl]').forEach((pre) => {
      const spec = pre.getAttribute('data-hl');
      if (!spec) return;

      const lines = parseRanges(spec);
      pre.querySelectorAll<HTMLElement>('.diff-line[data-line-no]').forEach((el) => {
        const n = Number(el.dataset.lineNo);
        el.classList.toggle('hl-line', lines.has(n));
      });
    });
  }, [html]);

  return (
    <div
      ref={ref}
      className={styles.MarkdownRenderer}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
