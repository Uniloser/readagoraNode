import { notFound } from 'next/navigation';
import { ApplicationFrame } from '@/components/application/frame';
import { StoryPage as Story } from '@/components/application/stories';
import { isUuid } from '@/lib/routing/identifiers.js';
import type { Metadata } from 'next';
import { getPublicStory, storyDescription } from '@/lib/seo/public-content';

export async function generateMetadata({ params }: { params: Promise<{ storyId: string }> }): Promise<Metadata> {
  const { storyId } = await params;
  if (!isUuid(storyId)) return { title: 'Story not found', robots: { index: false, follow: false } };
  const story = await getPublicStory(storyId);
  if (!story) return { title: 'Story unavailable', robots: { index: false, follow: false } };

  const title = `${story.title} by ${story.author?.display_name || story.author?.username || 'ReadAgora creator'}`;
  const description = storyDescription(story);
  const canonical = `/story/${encodeURIComponent(storyId)}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article', title, description, url: canonical,
      ...(story.cover_url ? { images: [{ url: story.cover_url, alt: `${story.title} cover` }] } : {}),
    },
    twitter: {
      card: story.cover_url ? 'summary_large_image' : 'summary',
      title, description,
      ...(story.cover_url ? { images: [story.cover_url] } : {}),
    },
  };
}

export default async function StoryPage({ params }: { params: Promise<{ storyId: string }> }) {
  const { storyId } = await params;
  if (!isUuid(storyId)) notFound();
  const story = await getPublicStory(storyId);
  if (!story) notFound();

  const canonical = `https://readagora.com/story/${encodeURIComponent(storyId)}`;
  const authorName = story.author?.display_name || story.author?.username || 'ReadAgora creator';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${canonical}#story`,
    url: canonical,
    name: story.title,
    description: storyDescription(story),
    genre: story.genre,
    ...(story.cover_url ? { image: story.cover_url } : {}),
    author: {
      '@type': 'Person',
      name: authorName,
      ...(story.author?.username ? { url: `https://readagora.com/creator/${encodeURIComponent(story.author.username)}` } : {}),
    },
    ...(story.published_at ? { datePublished: story.published_at } : {}),
    ...(story.updated_at ? { dateModified: story.updated_at } : {}),
  };

  return <ApplicationFrame>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <Story id={storyId} initialStory={story} />
  </ApplicationFrame>;
}
