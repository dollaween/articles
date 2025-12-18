// lib/md.ts
import fs from 'fs';
import path from 'path';

const contentDir = path.join(process.cwd(), 'content');

export function getMarkdown(slug: string) {
  const filePath = path.join(contentDir, `${slug}.md`);
  return fs.readFileSync(filePath, 'utf-8');
}
