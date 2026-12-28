export type PublicStory = {
  id: string;
  title?: string;
  description?: string;
  summary?: string;
  cover_url?: string;
  genre?: string;
  content_type?: string;
  is_mature?: boolean;
  status?: string;
  published_at?: string;
  updated_at?: string;
  author?: { username?: string; display_name?: string };
  [key: string]: unknown;
};

export type PublicCreator = {
  id: string;
  username: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  publishedStories?: PublicStory[];
  [key: string]: unknown;
};

function apiUrl(path: string): string | null {
  const configured = process.env.READAGORA_API_URL || process.env.NEXT_PUBLIC_READAGORA_API_URL;
  if (!configured) return null;
  try {
    const base = new URL(configured);
    if (!['https:', 'http:'].includes(base.protocol)) return null;
    return new URL(path.replace(/^\//, ''), `${base.href.replace(/\/$/, '')}/`).toString();
  } catch {
    return null;
  }
}

export async function getPublicStory(id: string): Promise<PublicStory | null> {
  const url = apiUrl(`/stories/${encodeURIComponent(id)}`);
  if (!url) return null;
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, next: { revalidate: 300 } });
    if (!response.ok) return null;
    const payload = await response.json();
    const story = payload?.story || payload?.data || payload;
    if (!story || story.id !== id || typeof story.title !== 'string') return null;
    if (story.is_mature || String(story.status || '').toLowerCase() !== 'published'
      || ['private', 'unlisted'].includes(String(story.visibility || '').toLowerCase())) return null;
    return story as PublicStory;
  } catch {
    return null;
  }
}

export async function getPublicCreator(username: string): Promise<PublicCreator | null> {
  const url = apiUrl(`/users/${encodeURIComponent(username)}`);
  if (!url) return null;
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, next: { revalidate: 900 } });
    if (!response.ok) return null;
    const payload = await response.json();
    const creator = payload?.user || payload?.data || payload;
    if (!creator?.id || typeof creator.username !== 'string' || creator.username.toLowerCase() !== username.toLowerCase()) return null;
    return creator as PublicCreator;
  } catch {
    return null;
  }
}

export async function getPublicStories(): Promise<PublicStory[]> {
  // The backend intentionally has no public GET /stories collection route.
  // Public story lists are exposed through /discover, in pages of up to 100.
  const baseUrl = apiUrl('/discover');
  if (!baseUrl) return [];
  try {
    const pageSize = 100;
    const stories = new Map<string, PublicStory>();
    // The backend caps offsets, so keep requests bounded and stop at its limit.
    for (let offset = 0; offset <= 10_000; offset += pageSize) {
      const url = new URL(baseUrl);
      url.searchParams.set('limit', String(pageSize));
      url.searchParams.set('offset', String(offset));
      const response = await fetch(url, { headers: { Accept: 'application/json' }, next: { revalidate: 3600 } });
      if (!response.ok) return [];
      const payload = await response.json();
      const items = Array.isArray(payload) ? payload : payload?.stories || payload?.items || payload?.data || payload?.results || [];
      if (!Array.isArray(items)) return [];
      for (const story of items as PublicStory[]) {
        if (story?.id && story?.title && !story.is_mature
          && String(story.status || '').toLowerCase() === 'published'
          && !['private', 'unlisted'].includes(String(story.visibility || '').toLowerCase())) {
          stories.set(story.id, story);
        }
      }
      if (items.length < pageSize) break;
    }
    return [...stories.values()];
  } catch {
    return [];
  }
}

export function storyDescription(story: PublicStory): string {
  const description = String(story.description || story.summary || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!description) return `${story.title} by ${story.author?.display_name || story.author?.username || 'a ReadAgora creator'}. Discover this ${story.content_type === 'comic' ? 'comic' : 'story'} on ReadAgora.`;
  return description.length > 155 ? `${description.slice(0, 152).trimEnd()}…` : description;
}
