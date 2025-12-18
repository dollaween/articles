'use client';

import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import styles from './styles.module.css';

import 'prismjs/themes/prism.css';
import 'prismjs/plugins/keep-markup/prism-keep-markup';
import 'prismjs/plugins/line-highlight/prism-line-highlight';
import 'prismjs/plugins/line-highlight/prism-line-highlight.css';

// Языки — на клиенте (иначе Prism не подсветит)
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';

export function MarkdownPrismClient({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ref.current) Prism.highlightAllUnder(ref.current);
  }, [html]);

  return (
    <div
      ref={ref}
      className={styles.MarkdownRenderer}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
