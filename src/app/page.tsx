import { ArticleWrapper, MarkdownRenderer } from '@/src/components';
import { getMarkdown } from '@/src/lib/getMarkdown';

export default async function Home() {
  const text = getMarkdown('net-requests');

  return (
    <ArticleWrapper>
      <MarkdownRenderer text={text} />
    </ArticleWrapper>
  );
}
