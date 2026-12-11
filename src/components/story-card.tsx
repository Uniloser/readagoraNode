import Link from 'next/link';
import type { Story } from '@/features/discovery/api';
import { StoryCover } from '@/components/story-cover';

export function StoryCard({ story, index = 0, rank }: { story: Story; index?: number; rank?: number }) {
  const author = story.author?.display_name || story.author?.username || 'ReadAgora creator';
  return <article className="story-card" style={{ animationDelay: `${index * 45}ms` }}><Link href={`/story/${encodeURIComponent(story.id)}`} prefetch={false} aria-label={`Read ${story.title} by ${author}`}><div className="card-art"><StoryCover src={story.cover_url} title={story.title} />{rank!=null&&<span className="mobile-highlight-rank" aria-label={`Rank ${rank}`}>{rank}</span>}{story.content_type === 'comic' && <span className="card-type">COMIC</span>}</div><div className="card-copy"><span className="card-genre">{story.genre || 'Original'}</span><small className="card-reads" aria-label={Number(story.view_count||story.views_count||0).toLocaleString()+" reads"}><svg className="reads-icon" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>{Number(story.view_count||story.views_count||0).toLocaleString('en',{notation:'compact',maximumFractionDigits:1})} <span className="reads-label">reads</span></small><h3>{story.title}</h3><p>by {author}</p></div></Link></article>;
}

export function FeaturedStoryCard({ story }: { story: Story }) {
  const author = story.author?.display_name || story.author?.username || 'ReadAgora creator';
  return <section className="discover-feature" aria-label="Featured story"><Link className="discover-feature-cover" href={`/story/${encodeURIComponent(story.id)}`} prefetch={false} aria-label={`Read ${story.title} by ${author}`}><StoryCover src={story.cover_url} title={story.title} featured /></Link><div className="discover-feature-copy"><span className="eyebrow">{story.content_type === 'comic' ? 'FEATURED VISUAL STORY' : 'A STORY TO DISCOVER'}</span><h2>{story.title}</h2><p className="discover-feature-author">by {author}</p>{story.description && <p className="discover-feature-description">{story.description}</p>}<div className="discover-feature-meta"><span>{story.genre || 'Original'}</span><span>{Number(story.view_count||story.views_count||0).toLocaleString('en',{notation:'compact',maximumFractionDigits:1})} reads</span>{story.content_type === 'comic' && <span>Comic</span>}</div><Link className="discover-feature-action" href={`/story/${encodeURIComponent(story.id)}`} prefetch={false}>Open story <span aria-hidden="true">→</span></Link></div></section>;
}

export function FeaturedCarousel({ stories }: { stories: Story[] }) {
  return <div className="web-featured-rail" aria-label="Stories picked for you">{stories.map((story,index)=>{
    const author=story.author?.display_name||story.author?.username||'ReadAgora creator';
    return <Link className="web-featured-card" href={`/story/${encodeURIComponent(story.id)}`} prefetch={false} key={story.id} aria-label={`Read ${story.title} by ${author}`}>
      <span className="web-featured-cover"><StoryCover src={story.cover_url} title={story.title}/></span>
        <span className="web-featured-copy"><b>{story.title}</b><span className="web-featured-meta"><span className="web-featured-genre">{story.genre||'Original'}</span><span className="web-featured-reads">{Number(story.view_count||story.views_count||0).toLocaleString('en',{notation:'compact',maximumFractionDigits:1})} reads</span></span>{story.description&&<small>{story.description}</small>}</span>
    </Link>;
  })}</div>;
}
