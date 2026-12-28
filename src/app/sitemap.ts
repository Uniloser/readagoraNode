import type { MetadataRoute } from 'next';
import { getPublicStories } from '@/lib/seo/public-content';

const siteUrl = 'https://readagora.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: Array<[string, MetadataRoute.Sitemap[number]['changeFrequency'], number]> = [
    ['/', 'daily', 1],
    ['/discovery/all', 'daily', 0.8],
    ['/discovery/for_you', 'daily', 0.7],
    ['/discovery/trending', 'daily', 0.8],
    ['/discovery/rising', 'daily', 0.7],
    ['/discovery/recently_updated', 'daily', 0.8],
    ['/discovery/hidden_gems', 'weekly', 0.6],
    ['/discovery/ai_generated', 'weekly', 0.5],
    ['/community', 'daily', 0.7],
    ['/events', 'weekly', 0.6],
    ['/creator', 'monthly', 0.5],
    ['/download', 'monthly', 0.6],
    ['/download/about', 'yearly', 0.3],
    ['/terms', 'yearly', 0.3],
    ['/privacy', 'yearly', 0.3],
    ['/account-deletion', 'yearly', 0.2],
  ];

  const staticEntries: MetadataRoute.Sitemap = pages.map(([path, changeFrequency, priority]) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency,
    priority,
  }));

  const stories = await getPublicStories();
  const storyEntries: MetadataRoute.Sitemap = stories.map((story) => ({
    url: new URL(`/story/${encodeURIComponent(story.id)}`, siteUrl).toString(),
    ...(story.updated_at || story.published_at ? { lastModified: story.updated_at || story.published_at } : {}),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const creators = new Map<string, string | undefined>();
  for (const story of stories) {
    const username = story.author?.username?.trim();
    if (!username) continue;
    const current = creators.get(username);
    const modified = story.updated_at || story.published_at;
    if (!current || (modified && modified > current)) creators.set(username, modified);
  }
  const creatorEntries: MetadataRoute.Sitemap = [...creators].map(([username, lastModified]) => ({
    url: new URL(`/creator/${encodeURIComponent(username)}`, siteUrl).toString(),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...staticEntries, ...creatorEntries, ...storyEntries];
}
