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
  return <ApplicationFrame><Story id={storyId} /></ApplicationFrame>;
}
