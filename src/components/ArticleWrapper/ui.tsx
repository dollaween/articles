import type { ReactNode } from 'react';
import styles from './styles.module.css';

type TProps = {
  children: ReactNode;
};

export function ArticleWrapper({ children }: TProps) {
  return <div className={styles.ArticleWrapper}>{children}</div>;
}
