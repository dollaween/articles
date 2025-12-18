import { ArticleWrapper, MarkdownRenderer } from '@/src/components';

export default async function Home() {
  const res = await fetch(`http://localhost:3000/articles/net-requests.md`);
  const md = await res.text();

  return (
    <ArticleWrapper>
      <MarkdownRenderer text={md} />
    </ArticleWrapper>
  );
}
